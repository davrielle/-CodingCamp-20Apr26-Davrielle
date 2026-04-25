/**
 * To-Do List Life Dashboard
 * Main application file with all components
 */

// Storage Manager Module
const StorageManager = {
    /**
     * Get data from Local Storage
     * @param {string} key - The storage key
     * @returns {any|null} - Parsed data or null if missing/error
     */
    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Failed to parse stored data:', e);
            return null;
        }
    },

    /**
     * Set data in Local Storage
     * @param {string} key - The storage key
     * @param {any} value - The value to store (will be JSON stringified)
     * @returns {boolean} - True if successful, false if storage fails
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                console.error('Storage quota exceeded');
                // Could show user notification here
            } else {
                console.error('Failed to save to storage:', e);
            }
            return false;
        }
    },

    /**
     * Remove data from Local Storage
     * @param {string} key - The storage key to remove
     */
    remove(key) {
        localStorage.removeItem(key);
    },

    /**
     * Clear all application data from Local Storage
     */
    clear() {
        localStorage.clear();
    }
};

// Greeting Component
const GreetingComponent = {
    intervalId: null,

    /**
     * Initialize the greeting component
     * @param {HTMLElement} containerElement - The container element for the greeting
     */
    init(containerElement) {
        this.containerElement = containerElement;
        this.timeDisplay = containerElement.querySelector('#time-display');
        this.dateDisplay = containerElement.querySelector('#date-display');
        this.greetingMessage = containerElement.querySelector('#greeting-message');

        // Initial update
        this.updateDisplay();

        // Update every minute (60000ms)
        this.intervalId = setInterval(() => {
            this.updateDisplay();
        }, 60000);
    },

    /**
     * Update the time, date, and greeting display
     */
    updateDisplay() {
        const now = new Date();

        // Update time display using browser locale
        this.timeDisplay.textContent = now.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        // Update date display using browser locale
        this.dateDisplay.textContent = now.toLocaleDateString([], {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Update greeting based on hour
        this.greetingMessage.textContent = this.getGreeting(now);
    },

    /**
     * Get greeting message based on time of day
     * @param {Date} date - The current date/time
     * @returns {string} - The greeting message
     */
    getGreeting(date) {
        const hour = date.getHours();

        if (hour >= 5 && hour < 12) {
            return 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            return 'Good afternoon';
        } else if (hour >= 17 && hour < 21) {
            return 'Good evening';
        } else {
            return 'Good night';
        }
    },

    /**
     * Clean up intervals and resources
     */
    destroy() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
};

// Focus Timer Component
const FocusTimerComponent = {
    // State
    totalSeconds: 1500,        // 25 minutes
    remainingSeconds: 1500,
    isRunning: false,
    intervalId: null,

    /**
     * Initialize the focus timer component
     * @param {HTMLElement} containerElement - The container element for the timer
     */
    init(containerElement) {
        this.containerElement = containerElement;
        this.timerDisplay = containerElement.querySelector('#timer-display');
        this.startButton = containerElement.querySelector('#timer-start');
        this.stopButton = containerElement.querySelector('#timer-stop');
        this.resetButton = containerElement.querySelector('#timer-reset');
        this.completionIndicator = containerElement.querySelector('#timer-completion');

        // Set up event listeners
        this.startButton.addEventListener('click', () => this.start());
        this.stopButton.addEventListener('click', () => this.stop());
        this.resetButton.addEventListener('click', () => this.reset());

        // Initial display update
        this.updateDisplay();
    },

    /**
     * Start the countdown timer
     */
    start() {
        if (this.isRunning) {
            return; // Prevent multiple intervals
        }

        this.isRunning = true;
        this.startButton.disabled = true;

        this.intervalId = setInterval(() => {
            if (this.remainingSeconds > 0) {
                this.remainingSeconds--;
                this.updateDisplay();
            } else {
                // Timer completed
                this.stop();
                this.showCompletion();
            }
        }, 1000);
    },

    /**
     * Stop/pause the countdown timer
     */
    stop() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        this.startButton.disabled = false;
    },

    /**
     * Reset the timer to 25 minutes
     */
    reset() {
        this.stop();
        this.remainingSeconds = this.totalSeconds;
        this.updateDisplay();
        this.hideCompletion();
    },

    /**
     * Update the timer display
     */
    updateDisplay() {
        const minutes = Math.floor(this.remainingSeconds / 60);
        const seconds = this.remainingSeconds % 60;
        this.timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    },

    /**
     * Show completion indicator
     */
    showCompletion() {
        this.completionIndicator.textContent = 'Focus session complete!';
        this.completionIndicator.classList.add('timer-complete');
        
        // Optional: Play audio notification
        this.playCompletionSound();
    },

    /**
     * Play audio notification when timer completes
     */
    playCompletionSound() {
        try {
            // Create a simple beep sound using Web Audio API
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Configure the beep sound
            oscillator.frequency.value = 800; // Frequency in Hz
            oscillator.type = 'sine';
            
            // Fade in and out for a pleasant sound
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
            gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
            
            // Play the sound
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            // Silently fail if audio is not supported
            console.log('Audio notification not available:', e);
        }
    },

    /**
     * Hide completion indicator
     */
    hideCompletion() {
        this.completionIndicator.textContent = '';
        this.completionIndicator.classList.remove('timer-complete');
    },

    /**
     * Clean up intervals and resources
     */
    destroy() {
        this.stop();
    }
};

// Task Manager Component
const TaskManagerComponent = {
    // State
    tasks: [],
    editingTaskId: null,

    /**
     * Initialize the task manager component
     * @param {HTMLElement} containerElement - The container element for the task manager
     */
    init(containerElement) {
        this.containerElement = containerElement;
        this.taskInput = containerElement.querySelector('#task-input');
        this.taskAddButton = containerElement.querySelector('#task-add');
        this.taskList = containerElement.querySelector('#task-list');
        this.taskValidation = containerElement.querySelector('#task-validation');

        // Set up event listeners
        this.taskAddButton.addEventListener('click', () => {
            const text = this.taskInput.value;
            this.addTask(text);
        });

        // Allow Enter key to add task
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const text = this.taskInput.value;
                this.addTask(text);
            }
        });

        // Use event delegation for task list interactions
        this.taskList.addEventListener('click', (e) => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;

            const taskId = taskItem.dataset.taskId;

            // Handle toggle completion
            if (e.target.classList.contains('task-checkbox') || 
                e.target.classList.contains('task-text')) {
                this.toggleTask(taskId);
            }

            // Handle delete button
            if (e.target.classList.contains('task-delete')) {
                this.deleteTask(taskId);
            }

            // Handle edit button
            if (e.target.classList.contains('task-edit')) {
                this.startEdit(taskId);
            }
        });

        // Load tasks from storage
        this.loadTasks();
    },

    /**
     * Add a new task
     * @param {string} text - The task text
     */
    addTask(text) {
        // Validate input: trim and check for non-empty
        const trimmedText = text.trim();
        
        if (trimmedText.length === 0) {
            // Show validation error
            this.taskValidation.textContent = 'Task description cannot be empty';
            this.taskValidation.style.display = 'block';
            return;
        }
        
        // Clear validation message
        this.taskValidation.textContent = '';
        this.taskValidation.style.display = 'none';
        
        // Generate unique ID using Date.now() + Math.random()
        const id = `${Date.now()}-${Math.random()}`;
        
        // Create task object
        const task = {
            id: id,
            text: trimmedText,
            completed: false,
            createdAt: Date.now()
        };
        
        // Add to tasks array
        this.tasks.push(task);
        
        // Update DOM to display new task
        this.renderTask(task);
        
        // Save to Local Storage
        this.saveTasks();
        
        // Clear input field
        this.taskInput.value = '';
    },

    /**
     * Edit an existing task
     * @param {string} id - The task ID
     * @param {string} newText - The new task text
     */
    editTask(id, newText) {
        // Validate input: trim and check for non-empty
        const trimmedText = newText.trim();
        
        if (trimmedText.length === 0) {
            // Reject empty or whitespace-only text - preserve original
            // Exit edit mode without saving
            this.exitEditMode(id);
            return;
        }
        
        // Find the task and update its text
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.text = trimmedText;
            
            // Save to Local Storage
            this.saveTasks();
            
            // Exit edit mode and update DOM
            this.exitEditMode(id);
        }
    },

    /**
     * Start editing a task
     * @param {string} id - The task ID
     */
    startEdit(id) {
        // Set editing state
        this.editingTaskId = id;
        
        // Find the task
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        // Find the task item in the DOM
        const taskItem = this.taskList.querySelector(`[data-task-id="${id}"]`);
        if (!taskItem) return;
        
        // Find the task text span
        const taskTextSpan = taskItem.querySelector('.task-text');
        if (!taskTextSpan) return;
        
        // Replace span with input field
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-edit-input';
        input.value = task.text;
        
        // Save on blur
        input.addEventListener('blur', () => {
            this.editTask(id, input.value);
        });
        
        // Save on Enter key press
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.editTask(id, input.value);
            }
        });
        
        // Replace the span with the input
        taskTextSpan.replaceWith(input);
        
        // Focus the input and select all text
        input.focus();
        input.select();
    },

    /**
     * Exit edit mode and restore normal display
     * @param {string} id - The task ID
     */
    exitEditMode(id) {
        // Clear editing state
        this.editingTaskId = null;
        
        // Find the task
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        // Find the task item in the DOM
        const taskItem = this.taskList.querySelector(`[data-task-id="${id}"]`);
        if (!taskItem) return;
        
        // Find the input field
        const input = taskItem.querySelector('.task-edit-input');
        if (!input) return;
        
        // Replace input with span
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;
        
        // Replace the input with the span
        input.replaceWith(span);
    },

    /**
     * Toggle task completion status
     * @param {string} id - The task ID
     */
    toggleTask(id) {
        // Find the task in the tasks array
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        // Flip the completed status
        task.completed = !task.completed;
        
        // Update the DOM element to add/remove the 'completed' CSS class
        const taskItem = this.taskList.querySelector(`[data-task-id="${id}"]`);
        if (taskItem) {
            if (task.completed) {
                taskItem.classList.add('completed');
            } else {
                taskItem.classList.remove('completed');
            }
            
            // Update the checkbox state
            const checkbox = taskItem.querySelector('.task-checkbox');
            if (checkbox) {
                checkbox.checked = task.completed;
            }
        }
        
        // Save to Local Storage
        this.saveTasks();
    },

    /**
     * Delete a task
     * @param {string} id - The task ID
     */
    deleteTask(id) {
        // Find the index of the task in the tasks array
        const taskIndex = this.tasks.findIndex(t => t.id === id);
        
        // If task not found, exit early
        if (taskIndex === -1) {
            return;
        }
        
        // Remove the task from the tasks array
        this.tasks.splice(taskIndex, 1);
        
        // Update the DOM to remove the task element
        const taskItem = this.taskList.querySelector(`[data-task-id="${id}"]`);
        if (taskItem) {
            taskItem.remove();
        }
        
        // Save to Local Storage to persist changes
        this.saveTasks();
    },

    /**
     * Save tasks to Local Storage
     */
    saveTasks() {
        StorageManager.set('dashboard_tasks', this.tasks);
    },

    /**
     * Load tasks from Local Storage
     */
    loadTasks() {
        const storedTasks = StorageManager.get('dashboard_tasks');
        if (storedTasks && Array.isArray(storedTasks)) {
            this.tasks = storedTasks;
            this.renderTasks();
        } else {
            this.tasks = [];
        }
    },

    /**
     * Render all tasks to the DOM
     */
    renderTasks() {
        // Clear existing tasks
        this.taskList.innerHTML = '';

        // Render each task
        this.tasks.forEach(task => {
            this.renderTask(task);
        });
    },

    /**
     * Render a single task to the DOM
     * @param {Object} task - The task object
     */
    renderTask(task) {
        const taskItem = document.createElement('li');
        taskItem.className = 'task-item';
        if (task.completed) {
            taskItem.classList.add('completed');
        }
        taskItem.dataset.taskId = task.id;

        taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <button class="task-edit btn-small">Edit</button>
            <button class="task-delete btn-small">Delete</button>
        `;

        this.taskList.appendChild(taskItem);
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - The text to escape
     * @returns {string} - The escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Link Manager Component
const LinkManagerComponent = {
    // State
    links: [],

    /**
     * Initialize the link manager component
     * @param {HTMLElement} containerElement - The container element for the link manager
     */
    init(containerElement) {
        this.containerElement = containerElement;
        this.linkLabelInput = containerElement.querySelector('#link-label-input');
        this.linkUrlInput = containerElement.querySelector('#link-url-input');
        this.linkAddButton = containerElement.querySelector('#link-add');
        this.linkList = containerElement.querySelector('#link-list');
        this.linkValidation = containerElement.querySelector('#link-validation');

        // Set up event listeners
        this.linkAddButton.addEventListener('click', () => {
            const label = this.linkLabelInput.value;
            const url = this.linkUrlInput.value;
            this.addLink(label, url);
        });

        // Allow Enter key to add link from either input field
        this.linkLabelInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const label = this.linkLabelInput.value;
                const url = this.linkUrlInput.value;
                this.addLink(label, url);
            }
        });

        this.linkUrlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const label = this.linkLabelInput.value;
                const url = this.linkUrlInput.value;
                this.addLink(label, url);
            }
        });

        // Use event delegation for link button clicks
        this.linkList.addEventListener('click', (e) => {
            const linkButton = e.target.closest('.link-button');
            const deleteButton = e.target.closest('.link-delete');

            // Handle link button click (open URL)
            if (linkButton && !deleteButton) {
                const linkId = linkButton.dataset.linkId;
                const link = this.links.find(l => l.id === linkId);
                if (link) {
                    this.openLink(link.url);
                }
            }

            // Handle delete button click
            if (deleteButton) {
                const linkItem = deleteButton.closest('.link-item');
                if (linkItem) {
                    const linkId = linkItem.dataset.linkId;
                    this.deleteLink(linkId);
                }
            }
        });

        // Load links from storage
        this.loadLinks();
    },

    /**
     * Add a new link
     * @param {string} label - The link label
     * @param {string} url - The link URL
     */
    addLink(label, url) {
        // Validate input: trim and check for non-empty
        const trimmedLabel = label.trim();
        const trimmedUrl = url.trim();
        
        if (trimmedLabel.length === 0 || trimmedUrl.length === 0) {
            // Show validation error
            this.linkValidation.textContent = 'Both label and URL are required';
            this.linkValidation.style.display = 'block';
            return;
        }
        
        // Clear validation message
        this.linkValidation.textContent = '';
        this.linkValidation.style.display = 'none';
        
        // Normalize URL: prepend https:// if no protocol present
        let normalizedUrl = trimmedUrl;
        if (!/^https?:\/\//i.test(trimmedUrl)) {
            normalizedUrl = `https://${trimmedUrl}`;
        }
        
        // Generate unique ID using Date.now() + Math.random()
        const id = `${Date.now()}-${Math.random()}`;
        
        // Create link object
        const link = {
            id: id,
            label: trimmedLabel,
            url: normalizedUrl
        };
        
        // Add to links array
        this.links.push(link);
        
        // Update DOM to display new link
        this.renderLink(link);
        
        // Save to Local Storage
        this.saveLinks();
        
        // Clear input fields
        this.linkLabelInput.value = '';
        this.linkUrlInput.value = '';
    },

    /**
     * Open a link in a new tab
     * @param {string} url - The URL to open
     */
    openLink(url) {
        // Open URL in a new tab with security attributes
        const newWindow = window.open(url, '_blank');
        
        // Set security attributes to prevent security vulnerabilities
        if (newWindow) {
            newWindow.opener = null;
        }
    },

    /**
     * Delete a link
     * @param {string} id - The link ID
     */
    deleteLink(id) {
        // Find the index of the link in the links array
        const linkIndex = this.links.findIndex(l => l.id === id);
        
        // If link not found, exit early
        if (linkIndex === -1) {
            return;
        }
        
        // Remove the link from the links array
        this.links.splice(linkIndex, 1);
        
        // Update the DOM to remove the link element
        const linkItem = this.linkList.querySelector(`[data-link-id="${id}"]`);
        if (linkItem) {
            linkItem.remove();
        }
        
        // Save to Local Storage to persist changes
        this.saveLinks();
    },

    /**
     * Save links to Local Storage
     */
    saveLinks() {
        // Serialize links array to JSON and save to Local Storage
        const success = StorageManager.set('dashboard_links', this.links);
        
        // Handle storage errors gracefully
        if (!success) {
            console.error('Failed to save links to Local Storage');
            // Could show user notification here if needed
        }
    },

    /**
     * Load links from Local Storage
     */
    loadLinks() {
        const storedLinks = StorageManager.get('dashboard_links');
        if (storedLinks && Array.isArray(storedLinks)) {
            this.links = storedLinks;
            this.renderLinks();
        } else {
            this.links = [];
        }
    },

    /**
     * Render all links to the DOM
     */
    renderLinks() {
        // Clear existing links
        this.linkList.innerHTML = '';

        // Render each link
        this.links.forEach(link => {
            this.renderLink(link);
        });
    },

    /**
     * Render a single link to the DOM
     * @param {Object} link - The link object
     */
    renderLink(link) {
        const linkItem = document.createElement('div');
        linkItem.className = 'link-item';
        linkItem.dataset.linkId = link.id;

        linkItem.innerHTML = `
            <button class="link-button btn" data-link-id="${link.id}">
                ${this.escapeHtml(link.label)}
            </button>
            <button class="link-delete btn-small">Delete</button>
        `;

        this.linkList.appendChild(linkItem);
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - The text to escape
     * @returns {string} - The escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Main Application Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Greeting Component
    const greetingContainer = document.getElementById('greeting-container');
    if (greetingContainer) {
        GreetingComponent.init(greetingContainer);
    }

    // Initialize Focus Timer Component
    const timerContainer = document.getElementById('timer-container');
    if (timerContainer) {
        FocusTimerComponent.init(timerContainer);
    }

    // Initialize Task Manager Component
    const taskContainer = document.getElementById('task-container');
    if (taskContainer) {
        TaskManagerComponent.init(taskContainer);
    }

    // Initialize Link Manager Component
    const linkContainer = document.getElementById('link-container');
    if (linkContainer) {
        LinkManagerComponent.init(linkContainer);
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    // Cleanup intervals and resources
    GreetingComponent.destroy();
    FocusTimerComponent.destroy();
    // TaskManagerComponent cleanup will be added later
    // LinkManagerComponent cleanup will be added later
});
