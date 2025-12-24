// API Configuration
const API_BASE_URL = 'http://localhost:3000';
const API_ENDPOINTS = {
    todos: `${API_BASE_URL}/todos`
};

// DOM Elements
const elements = {
    addTaskBtn: document.getElementById('add-task-btn'),
    taskModal: document.getElementById('task-modal'),
    closeModal: document.getElementById('close-modal'),
    taskForm: document.getElementById('task-form'),
    modalTitle: document.getElementById('modal-title'),
    cancelBtn: document.getElementById('cancel-btn'),
    tasksContainer: document.getElementById('tasks-container'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    searchInput: document.getElementById('search-input'),
    clearSearch: document.getElementById('clear-search'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    sortSelect: document.getElementById('sort-select'),
    themeToggle: document.getElementById('theme-toggle'),
    totalTasks: document.getElementById('total-tasks'),
    completedTasks: document.getElementById('completed-tasks')
};

// Form Elements
const formElements = {
    title: document.getElementById('task-title'),
    description: document.getElementById('task-description'),
    category: document.getElementById('task-category'),
    dueDate: document.getElementById('task-due-date')
};

// Application State
let currentTasks = [];
let currentFilter = 'all';
let currentSort = 'dueDate';
let editingTaskId = null;
let searchQuery = '';

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadTheme();
});

function initializeApp() {
    loadTasks();
}

function setupEventListeners() {
    // Modal controls
    elements.addTaskBtn.addEventListener('click', () => openModal());
    elements.closeModal.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.taskForm.addEventListener('submit', handleFormSubmit);
    
    // Click outside modal to close
    elements.taskModal.addEventListener('click', (e) => {
        if (e.target === elements.taskModal) closeModal();
    });
    
    // Search and filters
    elements.searchInput.addEventListener('input', handleSearch);
    elements.clearSearch.addEventListener('click', clearSearch);
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => handleFilter(btn.dataset.category));
    });
    elements.sortSelect.addEventListener('change', handleSort);
    
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !elements.taskModal.classList.contains('hidden')) {
            closeModal();
        }
    });
}

// API Functions
async function apiRequest(url, options = {}) {
    try {
        showLoading(true);
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        hideError();
        return data;
    } catch (error) {
        console.error('API request failed:', error);
        showError(`Failed to ${options.method || 'fetch'} data. Please check if the server is running.`);
        throw error;
    } finally {
        showLoading(false);
    }
}

async function loadTasks() {
    try {
        let url = API_ENDPOINTS.todos;
        const params = new URLSearchParams();
        
        // Add search query
        if (searchQuery.trim()) {
            params.append('q', searchQuery.trim());
        }
        
        // Add category filter
        if (currentFilter !== 'all') {
            params.append('category', currentFilter);
        }
        
        // Add sorting
        params.append('_sort', currentSort);
        params.append('_order', 'asc');
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }
        
        currentTasks = await apiRequest(url);
        renderTasks();
    } catch (error) {
        currentTasks = [];
        renderTasks();
    }
}

async function createTask(taskData) {
    const newTask = await apiRequest(API_ENDPOINTS.todos, {
        method: 'POST',
        body: JSON.stringify(taskData)
    });
    return newTask;
}

async function updateTask(id, updates) {
    const updatedTask = await apiRequest(`${API_ENDPOINTS.todos}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
    });
    return updatedTask;
}

async function deleteTask(id) {
    await apiRequest(`${API_ENDPOINTS.todos}/${id}`, {
        method: 'DELETE'
    });
}

// UI Functions
function showLoading(show) {
    elements.loading.classList.toggle('hidden', !show);
}

function showError(message) {
    elements.error.textContent = message;
    elements.error.classList.remove('hidden');
}

function hideError() {
    elements.error.classList.add('hidden');
}

function openModal(task = null) {
    editingTaskId = task ? task.id : null;
    const modalTitleElement = elements.modalTitle;
    
    if (task) {
        modalTitleElement.innerHTML = `
            <i class="fas fa-edit"></i>
            Edit Task
        `;
        formElements.title.value = task.title;
        formElements.description.value = task.description;
        formElements.category.value = task.category;
        formElements.dueDate.value = task.dueDate;
    } else {
        modalTitleElement.innerHTML = `
            <i class="fas fa-plus-circle"></i>
            Add New Task
        `;
        elements.taskForm.reset();
        // Set default due date to today
        formElements.dueDate.value = new Date().toISOString().split('T')[0];
    }
    
    elements.taskModal.classList.remove('hidden');
    formElements.title.focus();
}

function closeModal() {
    elements.taskModal.classList.add('hidden');
    elements.taskForm.reset();
    editingTaskId = null;
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        title: formElements.title.value.trim(),
        description: formElements.description.value.trim(),
        category: formElements.category.value,
        dueDate: formElements.dueDate.value,
        completed: false
    };
    
    try {
        if (editingTaskId) {
            await updateTask(editingTaskId, taskData);
        } else {
            await createTask(taskData);
        }
        
        closeModal();
        await loadTasks();
    } catch (error) {
        // Error is already handled in apiRequest
    }
}

function renderTasks() {
    updateTaskStats();
    
    if (currentTasks.length === 0) {
        elements.tasksContainer.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>${searchQuery || currentFilter !== 'all' ? 'Try adjusting your search or filters' : 'Add your first task to get started!'}</p>
            </div>
        `;
        return;
    }
    
    elements.tasksContainer.innerHTML = currentTasks.map(task => createTaskCard(task)).join('');
}

function createTaskCard(task) {
    const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
    const dueDateClass = isOverdue ? 'overdue' : '';
    
    return `
        <div class="task-card ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
            <div class="task-header">
                <div>
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    <span class="task-category">${escapeHtml(task.category)}</span>
                </div>
            </div>
            
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            
            <div class="task-due-date ${dueDateClass}">
                Due: ${formatDate(task.dueDate)}
                ${isOverdue ? ' (Overdue)' : ''}
            </div>
            
            <div class="task-actions">
                <label class="task-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="toggleTaskCompletion(${task.id}, this.checked)">
                    <span>${task.completed ? 'Completed' : 'Mark as complete'}</span>
                </label>
                
                <div class="task-buttons">
                    <button class="btn btn-secondary btn-small" onclick="editTask(${task.id})">
                        Edit
                    </button>
                    <button class="btn btn-danger btn-small" onclick="confirmDeleteTask(${task.id})">
                        Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

async function toggleTaskCompletion(id, completed) {
    try {
        await updateTask(id, { completed });
        await loadTasks();
    } catch (error) {
        // Error is already handled in apiRequest
        // Reload tasks to reset the checkbox state
        await loadTasks();
    }
}

function editTask(id) {
    const task = currentTasks.find(t => t.id === id);
    if (task) {
        openModal(task);
    }
}

function confirmDeleteTask(id) {
    const task = currentTasks.find(t => t.id === id);
    if (task && confirm(`Are you sure you want to delete "${task.title}"?`)) {
        handleDeleteTask(id);
    }
}

async function handleDeleteTask(id) {
    try {
        await deleteTask(id);
        await loadTasks();
    } catch (error) {
        // Error is already handled in apiRequest
    }
}

// Search and Filter Functions
function handleSearch(e) {
    searchQuery = e.target.value;
    
    // Show/hide clear button
    elements.clearSearch.classList.toggle('hidden', !searchQuery.trim());
    
    debounce(loadTasks, 300)();
}

function clearSearch() {
    elements.searchInput.value = '';
    searchQuery = '';
    elements.clearSearch.classList.add('hidden');
    loadTasks();
}

function handleFilter(category) {
    currentFilter = category;
    
    // Update active filter button
    elements.filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });
    
    loadTasks();
}

function handleSort(e) {
    currentSort = e.target.value;
    loadTasks();
}

// Stats Functions
function updateTaskStats() {
    // Get all tasks (not filtered) for accurate stats
    getAllTasksForStats();
}

async function getAllTasksForStats() {
    try {
        const allTasks = await apiRequest(API_ENDPOINTS.todos);
        const totalTasks = allTasks.length;
        const completedTasks = allTasks.filter(task => task.completed).length;
        
        elements.totalTasks.textContent = totalTasks;
        elements.completedTasks.textContent = completedTasks;
        
        // Add animation to stats when they change
        animateStatChange(elements.totalTasks);
        animateStatChange(elements.completedTasks);
    } catch (error) {
        // If we can't get all tasks, use current filtered tasks
        const totalTasks = currentTasks.length;
        const completedTasks = currentTasks.filter(task => task.completed).length;
        
        elements.totalTasks.textContent = totalTasks;
        elements.completedTasks.textContent = completedTasks;
    }
}

function animateStatChange(element) {
    element.style.transform = 'scale(1.1)';
    element.style.color = 'var(--primary-color)';
    
    setTimeout(() => {
        element.style.transform = 'scale(1)';
        element.style.color = '';
    }, 200);
}

// Theme Functions
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggle(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle(newTheme);
}

function updateThemeToggle(theme) {
    const icon = elements.themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}