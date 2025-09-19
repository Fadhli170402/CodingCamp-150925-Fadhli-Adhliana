document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const todoForm = document.getElementById('todoForm');
            const todoInput = document.getElementById('todoInput');
            const dateInput = document.getElementById('dateInput');
            const todoItems = document.getElementById('todoItems');
            const filterSelect = document.getElementById('filterSelect');
            const clearCompletedBtn = document.getElementById('clearCompleted');
            const emptyList = document.getElementById('emptyList');
            const todoError = document.getElementById('todoError');
            const dateError = document.getElementById('dateError');
            
            // Load todos from localStorage
            let todos = JSON.parse(localStorage.getItem('todos')) || [];
            
            // Render initial todos
            renderTodos();
            
            // Add Todo
            todoForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                // Validate inputs
                if (validateForm()) {
                    const todoText = todoInput.value.trim();
                    const todoDate = dateInput.value;
                    
                    const newTodo = {
                        id: Date.now(),
                        text: todoText,
                        date: todoDate,
                        completed: false
                    };
                    
                    todos.push(newTodo);
                    saveTodos();
                    renderTodos();
                    
                    // Reset form
                    todoForm.reset();
                }
            });
            
            // Filter Todos
            filterSelect.addEventListener('change', renderTodos);
            
            // Clear Completed Todos
            clearCompletedBtn.addEventListener('click', function() {
                todos = todos.filter(todo => !todo.completed);
                saveTodos();
                renderTodos();
            });
            
            // Validate Form
            function validateForm() {
                let isValid = true;
                
                // Reset error messages
                todoError.textContent = '';
                dateError.textContent = '';
                
                // Validate todo input
                if (todoInput.value.trim() === '') {
                    todoError.textContent = 'Task cannot be empty';
                    isValid = false;
                } else if (todoInput.value.trim().length < 3) {
                    todoError.textContent = 'Task must be at least 3 characters long';
                    isValid = false;
                }
                
                // Validate date input
                if (dateInput.value === '') {
                    dateError.textContent = 'Please select a due date';
                    isValid = false;
                } else {
                    const selectedDate = new Date(dateInput.value);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    
                    if (selectedDate < today) {
                        dateError.textContent = 'Due date cannot be in the past';
                        isValid = false;
                    }
                }
                
                return isValid;
            }
            
            // Toggle Todo Completion
            function toggleTodo(id) {
                todos = todos.map(todo => 
                    todo.id === id ? { ...todo, completed: !todo.completed } : todo
                );
                saveTodos();
                renderTodos();
            }
            
            // Delete Todo
            function deleteTodo(id) {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }
            
            // Save to localStorage
            function saveTodos() {
                localStorage.setItem('todos', JSON.stringify(todos));
            }
            
            // Render Todos
            function renderTodos() {
                const filterValue = filterSelect.value;
                
                let filteredTodos = todos;
                
                if (filterValue === 'pending') {
                    filteredTodos = todos.filter(todo => !todo.completed);
                } else if (filterValue === 'completed') {
                    filteredTodos = todos.filter(todo => todo.completed);
                }
                
                // Sort todos by date (earliest first)
                filteredTodos.sort((a, b) => new Date(a.date) - new Date(b.date));
                
                // Clear current list
                todoItems.innerHTML = '';
                
                // Show or hide empty state
                if (filteredTodos.length === 0) {
                    emptyList.style.display = 'block';
                } else {
                    emptyList.style.display = 'none';
                    
                    // Add todos to the list
                    filteredTodos.forEach(todo => {
                        const li = document.createElement('li');
                        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                        
                        const todoContent = document.createElement('div');
                        todoContent.className = 'todo-content';
                        
                        const todoText = document.createElement('span');
                        todoText.className = 'todo-text';
                        todoText.textContent = todo.text;
                        
                        const todoDate = document.createElement('span');
                        todoDate.className = 'todo-date';
                        todoDate.textContent = formatDate(todo.date);
                        
                        const actions = document.createElement('div');
                        actions.className = 'todo-actions';
                        
                        const toggleBtn = document.createElement('button');
                        toggleBtn.className = `btn-toggle ${todo.completed ? 'btn-undo' : 'btn-complete'}`;
                        toggleBtn.textContent = todo.completed ? 'Undo' : 'Complete';
                        toggleBtn.addEventListener('click', () => toggleTodo(todo.id));
                        
                        const deleteBtn = document.createElement('button');
                        deleteBtn.className = 'btn-delete';
                        deleteBtn.textContent = 'Delete';
                        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
                        
                        // Append elements
                        todoContent.appendChild(todoText);
                        todoContent.appendChild(todoDate);
                        actions.appendChild(toggleBtn);
                        actions.appendChild(deleteBtn);
                        li.appendChild(todoContent);
                        li.appendChild(actions);
                        
                        todoItems.appendChild(li);
                    });
                }
            }
            
            // Format date for display
            function formatDate(dateString) {
                const options = { year: 'numeric', month: 'short', day: 'numeric' };
                return new Date(dateString).toLocaleDateString(undefined, options);
            }
        });