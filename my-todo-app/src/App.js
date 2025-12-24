// ============================================
// ГЛАВНЫЙ КОМПОНЕНТ: TodoApp
// ============================================
// Это классовый компонент - объект с методами
// super(), this, bind, fetch - всё есть!

import React, { Component } from 'react';
import './App.css';

// Компонент-форма для добавления задач
class TodoForm extends Component {
  constructor(props) {
    super(props); // Вызываем конструктор родителя (React.Component)
    
    // Это наш this - текущий объект компонента
    this.state = {
      inputValue: '' // Текущее значение инпута
    };
    
    // BIND: Привязываем this к методу handleInputChange
    // Без этого this будет undefined в методе
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    
    console.log('TodoForm constructor - this:', this);
  }
  
  // Метод 1: обычный метод (нужен bind!)
  handleInputChange(e) {
    console.log('handleInputChange - this:', this); // this = компонент
    this.setState({ inputValue: e.target.value });
  }
  
  // Метод 2: arrow function (автоматически привязан)
  handleSubmit = (e) => {
    e.preventDefault();
    if (this.state.inputValue.trim()) {
      this.props.onAddTodo(this.state.inputValue);
      this.setState({ inputValue: '' });
    }
  }
  
  render() {
    return (
      <form onSubmit={this.handleSubmit} className="todo-form">
        <input
          type="text"
          value={this.state.inputValue}
          onChange={this.handleInputChange}
          placeholder="Введите новую задачу..."
          className="todo-input"
        />
        <button type="submit" className="btn-add">Добавить</button>
      </form>
    );
  }
}

// Компонент для списка задач
class TodoList extends Component {
  // Нет конструктора - React сам создаст
  
  render() {
    const { todos, onToggleTodo, onDeleteTodo } = this.props;
    
    return (
      <ul className="todo-list">
        {todos.map((todo, index) => (
          <TodoItem
            key={index}
            todo={todo}
            index={index}
            onToggle={() => onToggleTodo(index)}
            onDelete={() => onDeleteTodo(index)}
          />
        ))}
      </ul>
    );
  }
}

// Отдельный компонент для одной задачи
class TodoItem extends Component {
  render() {
    const { todo, onToggle, onDelete } = this.props;
    
    return (
      <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={onToggle}
          className="todo-checkbox"
        />
        <span className="todo-text">{todo.text}</span>
        <button onClick={onDelete} className="btn-delete">✕</button>
      </li>
    );
  }
}

// ============================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================
class TodoApp extends Component {
  constructor(props) {
    super(props);
    
    this.state = {
      todos: [],
      loading: false,
      error: null
    };
    
    this.handleAddTodo = this.handleAddTodo.bind(this);
    this.handleToggleTodo = this.handleToggleTodo.bind(this);
    this.handleDeleteTodo = this.handleDeleteTodo.bind(this);
    this.fetchTodos = this.fetchTodos.bind(this);
  }
  
  // Вызывается при загрузке компонента
  componentDidMount() {
    console.log('componentDidMount - this:', this);
    // Загружаем задачи с сервера
    this.fetchTodos();
  }
  
  // ============================================
  // FETCH (AJAX) - загрузка данных с сервера
  // ============================================
  fetchTodos() {
    this.setState({ loading: true, error: null });
    
    // Используем публичное API JSONPlaceholder для примера
    fetch('https://jsonplaceholder.typicode.com/todos?userId=1')
      .then(response => response.json())
      .then(data => {
        // Берем первые 5 задач и преобразуем в наш формат
        const todos = data.slice(0, 5).map(item => ({
          text: item.title,
          completed: item.completed
        }));
        
        this.setState({ todos, loading: false });
        console.log('Todos loaded:', todos);
      })
      .catch(error => {
        console.error('Error fetching todos:', error);
        this.setState({ error: error.message, loading: false });
      });
  }
  
  // Добавить новую задачу
  handleAddTodo(text) {
    const newTodo = {
      text,
      completed: false
    };
    
    // this.state.todos - массив всех задач
    // [...this.state.todos] - копируем массив
    const updatedTodos = [...this.state.todos, newTodo];
    
    this.setState({ todos: updatedTodos });
    
    // Можем отправить на сервер (пример с POST)
    // this.saveTodoToServer(newTodo);
  }
  
  // Переключить статус задачи
  handleToggleTodo(index) {
    const todos = [...this.state.todos];
    todos[index].completed = !todos[index].completed;
    this.setState({ todos });
  }
  
  // Удалить задачу
  handleDeleteTodo(index) {
    const todos = this.state.todos.filter((_, i) => i !== index);
    this.setState({ todos });
  }
  
  // ============================================
  // ПРИМЕР: Отправка данных на сервер
  // ============================================
  saveTodoToServer(todo) {
    const requestOptions = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todo)
    };
    
    fetch('https://jsonplaceholder.typicode.com/todos', requestOptions)
      .then(response => response.json())
      .then(data => console.log('Saved:', data))
      .catch(error => console.error('Error:', error));
  }
  
  render() {
    const { todos, loading, error } = this.state;
    
    return (
      <div className="container">
        <h1>📝 Мой TODO лист</h1>
        
        <TodoForm onAddTodo={this.handleAddTodo} />
        
        {loading && <p className="loading">Загрузка...</p>}
        {error && <p className="error">Ошибка: {error}</p>}
        
        {todos.length === 0 && !loading && (
          <p className="empty">Нет задач. Добавьте первую! 🎉</p>
        )}
        
        {todos.length > 0 && (
          <TodoList
            todos={todos}
            onToggleTodo={this.handleToggleTodo}
            onDeleteTodo={this.handleDeleteTodo}
          />
        )}
        
        <p className="count">Всего задач: {todos.length}</p>
      </div>
    );
  }
}

export default TodoApp;