const express = require('express');
const path = require('node:path');
const database = require('./database');
const TodoController = require('./controllers/todoController');
const createTodoRoutes = require('./routes/todos');

const app = express();
const controller = new TodoController(database);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(createTodoRoutes(controller));

module.exports = app;
