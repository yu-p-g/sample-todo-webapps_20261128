# Todo App

A personal Todo list built with Node.js, Express, EJS, and SQLite.

## Run

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set the `PORT` environment
variable to use a different port. Todos are stored in `data/todos.sqlite`, which
is created automatically on startup.

Each Todo has a title, optional details, optional deadline, and a priority
(low, medium, or high). Use the page to add, edit, and delete tasks.
