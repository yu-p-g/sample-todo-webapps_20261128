const priorities = ['low', 'medium', 'high'];

class TodoController {
  constructor(database) {
    this.database = database;
  }

  index = (req, res) => {
    const filter = req.query.priority || 'all';
    let query = `
      SELECT * FROM todos
      WHERE 1=1
    `;

    if (filter !== 'all' && priorities.includes(filter)) {
      query += ` AND priority = ?`;
    }

    query += `
      ORDER BY deadline IS NULL, deadline ASC,
        CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
        id DESC
    `;

    const todos = filter !== 'all' && priorities.includes(filter)
      ? this.database.prepare(query).all(filter)
      : this.database.prepare(query).all();

    res.render('todos/index', {
      todos,
      errors: [],
      form: { title: '', content: '', deadline: '', priority: 'medium' },
      priorities,
      currentFilter: filter
    });
  };

  create = (req, res) => {
    const todo = this.readForm(req.body);
    const errors = this.validate(todo);

    if (errors.length) {
      return this.renderIndex(res, todo, errors, 422);
    }

    this.database.prepare(`
      INSERT INTO todos (title, content, deadline, priority) VALUES (?, ?, ?, ?)
    `).run(todo.title, todo.content, todo.deadline || null, todo.priority);

    res.redirect('/');
  };

  edit = (req, res) => {
    const todo = this.findTodo(req.params.id);
    if (!todo) {
      return res.status(404).send('Todo not found');
    }

    res.render('todos/edit', { todo, errors: [], priorities });
  };

  update = (req, res) => {
    const existingTodo = this.findTodo(req.params.id);
    if (!existingTodo) {
      return res.status(404).send('Todo not found');
    }

    const todo = this.readForm(req.body);
    const errors = this.validate(todo);
    if (errors.length) {
      return res.status(422).render('todos/edit', { todo: { ...todo, id: existingTodo.id }, errors, priorities });
    }

    this.database.prepare(`
      UPDATE todos
      SET title = ?, content = ?, deadline = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(todo.title, todo.content, todo.deadline || null, todo.priority, existingTodo.id);

    res.redirect('/');
  };

  delete = (req, res) => {
    this.database.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
    res.redirect('/');
  };

  readForm(body) {
    return {
      title: typeof body.title === 'string' ? body.title.trim() : '',
      content: typeof body.content === 'string' ? body.content.trim() : '',
      deadline: typeof body.deadline === 'string' ? body.deadline.trim() : '',
      priority: typeof body.priority === 'string' ? body.priority : ''
    };
  }

  validate(todo) {
    const errors = [];
    if (!todo.title) {
      errors.push('Title is required.');
    } else if (todo.title.length > 200) {
      errors.push('Title must be 200 characters or fewer.');
    }
    if (todo.content.length > 5000) {
      errors.push('Content must be 5000 characters or fewer.');
    }
    if (!priorities.includes(todo.priority)) {
      errors.push('Choose a valid priority.');
    }
    if (todo.deadline && !this.isValidDate(todo.deadline)) {
      errors.push('Enter a valid deadline.');
    }
    return errors;
  }

  isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  findTodo(id) {
    if (!/^\d+$/.test(id)) {
      return undefined;
    }
    return this.database.prepare('SELECT * FROM todos WHERE id = ?').get(id);
  }

  renderIndex(res, form, errors, status) {
    const filter = 'all';
    let query = `
      SELECT * FROM todos
      WHERE 1=1
    `;

    query += `
      ORDER BY deadline IS NULL, deadline ASC,
        CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
        id DESC
    `;

    const todos = this.database.prepare(query).all();
    res.status(status).render('todos/index', { todos, form, errors, priorities, currentFilter: filter });
  }
}

module.exports = TodoController;
