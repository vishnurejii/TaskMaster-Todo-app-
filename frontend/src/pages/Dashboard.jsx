import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Search, Plus, Trash2, CheckCircle, Circle } from 'lucide-react';
import classNames from 'classnames';

const Dashboard = () => {
  const [todos, setTodos] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [isLoading, setIsLoading] = useState(true);

  const fetchTodos = async () => {
    setIsLoading(true);
    try {
      let queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (filter !== 'all') queryParams.append('status', filter);
      
      const res = await api.get(`/todos?${queryParams.toString()}`);
      setTodos(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchTodos();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, filter]);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    try {
      const res = await api.post('/todos', { title: newTask });
      setTodos([res.data, ...todos]);
      setNewTask('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (id, currentStatus) => {
    try {
      const res = await api.put(`/todos/${id}`, { completed: !currentStatus });
      setTodos(todos.map(t => t._id === id ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header text-center">
        <h1 className="gradient-text">Your Tasks</h1>
        <p>Manage your daily activities beautifully</p>
      </div>

      <div className="controls glass-panel">
        <form onSubmit={handleAddTodo} className="add-todo-form">
          <input 
            type="text" 
            placeholder="What needs to be done?" 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="add-input"
          />
          <button type="submit" className="btn btn-primary add-btn">
            <Plus size={20} />
            <span>Add</span>
          </button>
        </form>

        <div className="filters-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="filter-tabs">
            {['all', 'active', 'completed'].map(f => (
              <button 
                key={f}
                className={classNames('filter-tab', { active: filter === f })}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="todos-container">
        {isLoading ? (
          <div className="loader-container"><span className="loader large"></span></div>
        ) : todos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon glass-panel">📝</div>
            <h3>No tasks found</h3>
            <p>You're all caught up! Add a new task above.</p>
          </div>
        ) : (
          <ul className="todo-list">
            {todos.map(todo => (
              <li key={todo._id} className={classNames('todo-item glass-panel', { completed: todo.completed })}>
                <button 
                  className="toggle-btn"
                  onClick={() => handleToggle(todo._id, todo.completed)}
                >
                  {todo.completed ? <CheckCircle size={24} className="text-primary" /> : <Circle size={24} className="text-muted" />}
                </button>
                <span className="todo-title">{todo.title}</span>
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(todo._id)}
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
