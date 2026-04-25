/**
 * Unit tests for To-Do List Life Dashboard
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';

// Mock localStorage for testing
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

// Import the StorageManager (we'll need to export it from app.js)
// For now, we'll define it inline for testing
const StorageManager = {
  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error('Failed to parse stored data:', e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded');
      } else {
        console.error('Failed to save to storage:', e);
      }
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  clear() {
    localStorage.clear();
  }
};

describe('StorageManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('get method', () => {
    test('returns null for missing keys', () => {
      expect(StorageManager.get('nonexistent')).toBeNull();
    });

    test('returns parsed JSON data for existing keys', () => {
      const testData = { name: 'Test', value: 123 };
      localStorage.setItem('testKey', JSON.stringify(testData));
      
      expect(StorageManager.get('testKey')).toEqual(testData);
    });

    test('returns null for invalid JSON and logs error', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      localStorage.setItem('invalidJson', '{invalid json}');
      
      expect(StorageManager.get('invalidJson')).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to parse stored data:',
        expect.any(Error)
      );
      
      consoleSpy.mockRestore();
    });

    test('handles arrays correctly', () => {
      const testArray = [1, 2, 3, 4, 5];
      localStorage.setItem('testArray', JSON.stringify(testArray));
      
      expect(StorageManager.get('testArray')).toEqual(testArray);
    });

    test('handles nested objects correctly', () => {
      const testData = {
        user: { name: 'John', age: 30 },
        tasks: [{ id: 1, text: 'Task 1' }]
      };
      localStorage.setItem('testNested', JSON.stringify(testData));
      
      expect(StorageManager.get('testNested')).toEqual(testData);
    });
  });

  describe('set method', () => {
    test('returns true when storage succeeds', () => {
      expect(StorageManager.set('testKey', { value: 'test' })).toBe(true);
    });

    test('stores data as JSON string', () => {
      const testData = { name: 'Test', value: 123 };
      StorageManager.set('testKey', testData);
      
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify(testData));
    });

    test('handles arrays correctly', () => {
      const testArray = [1, 2, 3];
      StorageManager.set('testArray', testArray);
      
      expect(JSON.parse(localStorage.getItem('testArray'))).toEqual(testArray);
    });

    test('handles primitive values correctly', () => {
      StorageManager.set('string', 'hello');
      StorageManager.set('number', 42);
      StorageManager.set('boolean', true);
      
      expect(StorageManager.get('string')).toBe('hello');
      expect(StorageManager.get('number')).toBe(42);
      expect(StorageManager.get('boolean')).toBe(true);
    });

    test('returns false when storage quota is exceeded', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      // Mock setItem to throw QuotaExceededError
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });
      
      expect(StorageManager.set('testKey', 'value')).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Storage quota exceeded');
      
      localStorage.setItem = originalSetItem;
      consoleSpy.mockRestore();
    });

    test('returns false for other storage errors', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      // Mock setItem to throw generic error
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('Generic storage error');
      });
      
      expect(StorageManager.set('testKey', 'value')).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to save to storage:',
        expect.any(Error)
      );
      
      localStorage.setItem = originalSetItem;
      consoleSpy.mockRestore();
    });
  });

  describe('remove method', () => {
    test('removes existing key from storage', () => {
      localStorage.setItem('testKey', 'value');
      expect(localStorage.getItem('testKey')).toBe('value');
      
      StorageManager.remove('testKey');
      expect(localStorage.getItem('testKey')).toBeNull();
    });

    test('does not throw error for non-existent key', () => {
      expect(() => StorageManager.remove('nonexistent')).not.toThrow();
    });
  });

  describe('clear method', () => {
    test('removes all data from storage', () => {
      localStorage.setItem('key1', 'value1');
      localStorage.setItem('key2', 'value2');
      localStorage.setItem('key3', 'value3');
      
      StorageManager.clear();
      
      expect(localStorage.getItem('key1')).toBeNull();
      expect(localStorage.getItem('key2')).toBeNull();
      expect(localStorage.getItem('key3')).toBeNull();
    });

    test('works when storage is already empty', () => {
      expect(() => StorageManager.clear()).not.toThrow();
    });
  });

  describe('integration scenarios', () => {
    test('set and get workflow', () => {
      const testData = { id: 1, text: 'Test task', completed: false };
      
      const setResult = StorageManager.set('task', testData);
      expect(setResult).toBe(true);
      
      const getData = StorageManager.get('task');
      expect(getData).toEqual(testData);
    });

    test('set, remove, and get workflow', () => {
      StorageManager.set('task', { text: 'Test' });
      expect(StorageManager.get('task')).toEqual({ text: 'Test' });
      
      StorageManager.remove('task');
      expect(StorageManager.get('task')).toBeNull();
    });

    test('multiple keys can be stored independently', () => {
      const tasks = [{ id: 1, text: 'Task 1' }];
      const links = [{ id: 1, label: 'Link 1', url: 'https://example.com' }];
      
      StorageManager.set('dashboard_tasks', tasks);
      StorageManager.set('dashboard_links', links);
      
      expect(StorageManager.get('dashboard_tasks')).toEqual(tasks);
      expect(StorageManager.get('dashboard_links')).toEqual(links);
    });
  });
});

describe('GreetingComponent', () => {
  // Mock DOM elements
  let mockContainer;
  let mockTimeDisplay;
  let mockDateDisplay;
  let mockGreetingMessage;

  beforeEach(() => {
    // Clear any existing intervals
    vi.clearAllTimers();
    vi.useFakeTimers();

    // Create mock DOM elements
    mockTimeDisplay = { textContent: '' };
    mockDateDisplay = { textContent: '' };
    mockGreetingMessage = { textContent: '' };
    
    mockContainer = {
      querySelector: vi.fn((selector) => {
        if (selector === '#time-display') return mockTimeDisplay;
        if (selector === '#date-display') return mockDateDisplay;
        if (selector === '#greeting-message') return mockGreetingMessage;
        return null;
      })
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('getGreeting method', () => {
    // We need to import or access GreetingComponent
    // For testing purposes, we'll define the getGreeting logic inline
    const getGreeting = (date) => {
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
    };

    test('returns "Good morning" between 5:00 and 11:59', () => {
      expect(getGreeting(new Date('2024-01-01T05:00:00'))).toBe('Good morning');
      expect(getGreeting(new Date('2024-01-01T08:30:00'))).toBe('Good morning');
      expect(getGreeting(new Date('2024-01-01T11:59:00'))).toBe('Good morning');
    });

    test('returns "Good afternoon" between 12:00 and 16:59', () => {
      expect(getGreeting(new Date('2024-01-01T12:00:00'))).toBe('Good afternoon');
      expect(getGreeting(new Date('2024-01-01T14:30:00'))).toBe('Good afternoon');
      expect(getGreeting(new Date('2024-01-01T16:59:00'))).toBe('Good afternoon');
    });

    test('returns "Good evening" between 17:00 and 20:59', () => {
      expect(getGreeting(new Date('2024-01-01T17:00:00'))).toBe('Good evening');
      expect(getGreeting(new Date('2024-01-01T19:30:00'))).toBe('Good evening');
      expect(getGreeting(new Date('2024-01-01T20:59:00'))).toBe('Good evening');
    });

    test('returns "Good night" between 21:00 and 4:59', () => {
      expect(getGreeting(new Date('2024-01-01T21:00:00'))).toBe('Good night');
      expect(getGreeting(new Date('2024-01-01T23:30:00'))).toBe('Good night');
      expect(getGreeting(new Date('2024-01-01T00:00:00'))).toBe('Good night');
      expect(getGreeting(new Date('2024-01-01T04:59:00'))).toBe('Good night');
    });

    test('handles boundary times correctly', () => {
      // Morning starts at 5:00
      expect(getGreeting(new Date('2024-01-01T04:59:00'))).toBe('Good night');
      expect(getGreeting(new Date('2024-01-01T05:00:00'))).toBe('Good morning');
      
      // Afternoon starts at 12:00
      expect(getGreeting(new Date('2024-01-01T11:59:00'))).toBe('Good morning');
      expect(getGreeting(new Date('2024-01-01T12:00:00'))).toBe('Good afternoon');
      
      // Evening starts at 17:00
      expect(getGreeting(new Date('2024-01-01T16:59:00'))).toBe('Good afternoon');
      expect(getGreeting(new Date('2024-01-01T17:00:00'))).toBe('Good evening');
      
      // Night starts at 21:00
      expect(getGreeting(new Date('2024-01-01T20:59:00'))).toBe('Good evening');
      expect(getGreeting(new Date('2024-01-01T21:00:00'))).toBe('Good night');
    });
  });

  describe('time and date formatting', () => {
    test('toLocaleTimeString formats time correctly', () => {
      const date = new Date('2024-01-01T14:30:00');
      const timeString = date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      // The exact format depends on locale, but it should contain the time
      expect(timeString).toMatch(/14|2/); // Contains hour (14 or 2 PM)
      expect(timeString).toMatch(/30/); // Contains minutes
    });

    test('toLocaleDateString formats date correctly', () => {
      const date = new Date('2024-01-15T14:30:00');
      const dateString = date.toLocaleDateString([], {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      // The exact format depends on locale, but it should contain date components
      expect(dateString).toMatch(/2024/); // Contains year
      expect(dateString).toMatch(/15/); // Contains day
    });
  });
});

describe('TaskManagerComponent', () => {
  let mockContainer;
  let mockTaskInput;
  let mockTaskAddButton;
  let mockTaskList;
  let mockTaskValidation;
  let TaskManagerComponent;

  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();
    
    // Create mock DOM elements
    mockTaskInput = { 
      value: '',
      addEventListener: vi.fn()
    };
    
    mockTaskAddButton = { 
      addEventListener: vi.fn()
    };
    
    mockTaskList = { 
      innerHTML: '',
      appendChild: vi.fn(),
      addEventListener: vi.fn()
    };
    
    mockTaskValidation = { 
      textContent: '',
      style: { display: 'none' }
    };
    
    mockContainer = {
      querySelector: vi.fn((selector) => {
        if (selector === '#task-input') return mockTaskInput;
        if (selector === '#task-add') return mockTaskAddButton;
        if (selector === '#task-list') return mockTaskList;
        if (selector === '#task-validation') return mockTaskValidation;
        return null;
      })
    };

    // Create a fresh TaskManagerComponent instance for each test
    TaskManagerComponent = {
      tasks: [],
      editingTaskId: null,
      
      init(containerElement) {
        this.containerElement = containerElement;
        this.taskInput = containerElement.querySelector('#task-input');
        this.taskAddButton = containerElement.querySelector('#task-add');
        this.taskList = containerElement.querySelector('#task-list');
        this.taskValidation = containerElement.querySelector('#task-validation');
      },
      
      addTask(text) {
        const trimmedText = text.trim();
        
        if (trimmedText.length === 0) {
          this.taskValidation.textContent = 'Task description cannot be empty';
          this.taskValidation.style.display = 'block';
          return;
        }
        
        this.taskValidation.textContent = '';
        this.taskValidation.style.display = 'none';
        
        const id = `${Date.now()}-${Math.random()}`;
        
        const task = {
          id: id,
          text: trimmedText,
          completed: false,
          createdAt: Date.now()
        };
        
        this.tasks.push(task);
        this.renderTask(task);
        this.saveTasks();
        this.taskInput.value = '';
      },
      
      saveTasks() {
        StorageManager.set('dashboard_tasks', this.tasks);
      },
      
      renderTask(task) {
        // Mock implementation for testing
        const taskItem = {
          className: 'task-item',
          dataset: { taskId: task.id },
          innerHTML: `<span class="task-text">${task.text}</span>`
        };
        this.taskList.appendChild(taskItem);
      }
    };

    TaskManagerComponent.init(mockContainer);
  });

  describe('addTask method', () => {
    test('adds a valid task to the tasks array', () => {
      TaskManagerComponent.addTask('Buy groceries');
      
      expect(TaskManagerComponent.tasks).toHaveLength(1);
      expect(TaskManagerComponent.tasks[0].text).toBe('Buy groceries');
      expect(TaskManagerComponent.tasks[0].completed).toBe(false);
      expect(TaskManagerComponent.tasks[0].id).toBeDefined();
      expect(TaskManagerComponent.tasks[0].createdAt).toBeDefined();
    });

    test('trims whitespace from task text', () => {
      TaskManagerComponent.addTask('  Buy groceries  ');
      
      expect(TaskManagerComponent.tasks[0].text).toBe('Buy groceries');
    });

    test('rejects empty task text', () => {
      TaskManagerComponent.addTask('');
      
      expect(TaskManagerComponent.tasks).toHaveLength(0);
      expect(mockTaskValidation.textContent).toBe('Task description cannot be empty');
      expect(mockTaskValidation.style.display).toBe('block');
    });

    test('rejects whitespace-only task text', () => {
      TaskManagerComponent.addTask('   ');
      
      expect(TaskManagerComponent.tasks).toHaveLength(0);
      expect(mockTaskValidation.textContent).toBe('Task description cannot be empty');
      expect(mockTaskValidation.style.display).toBe('block');
    });

    test('clears validation message when adding valid task', () => {
      // First add invalid task to show validation
      TaskManagerComponent.addTask('');
      expect(mockTaskValidation.textContent).toBe('Task description cannot be empty');
      
      // Then add valid task
      TaskManagerComponent.addTask('Valid task');
      expect(mockTaskValidation.textContent).toBe('');
      expect(mockTaskValidation.style.display).toBe('none');
    });

    test('generates unique IDs for each task', () => {
      TaskManagerComponent.addTask('Task 1');
      TaskManagerComponent.addTask('Task 2');
      TaskManagerComponent.addTask('Task 3');
      
      const ids = TaskManagerComponent.tasks.map(task => task.id);
      const uniqueIds = new Set(ids);
      
      expect(uniqueIds.size).toBe(3);
    });

    test('sets completed to false for new tasks', () => {
      TaskManagerComponent.addTask('New task');
      
      expect(TaskManagerComponent.tasks[0].completed).toBe(false);
    });

    test('sets createdAt timestamp for new tasks', () => {
      const beforeTime = Date.now();
      TaskManagerComponent.addTask('New task');
      const afterTime = Date.now();
      
      expect(TaskManagerComponent.tasks[0].createdAt).toBeGreaterThanOrEqual(beforeTime);
      expect(TaskManagerComponent.tasks[0].createdAt).toBeLessThanOrEqual(afterTime);
    });

    test('calls renderTask to update DOM', () => {
      const renderSpy = vi.spyOn(TaskManagerComponent, 'renderTask');
      
      TaskManagerComponent.addTask('New task');
      
      expect(renderSpy).toHaveBeenCalledTimes(1);
      expect(renderSpy).toHaveBeenCalledWith(expect.objectContaining({
        text: 'New task',
        completed: false
      }));
      
      renderSpy.mockRestore();
    });

    test('calls saveTasks to persist to Local Storage', () => {
      const saveSpy = vi.spyOn(TaskManagerComponent, 'saveTasks');
      
      TaskManagerComponent.addTask('New task');
      
      expect(saveSpy).toHaveBeenCalledTimes(1);
      
      saveSpy.mockRestore();
    });

    test('saves task to Local Storage', () => {
      TaskManagerComponent.addTask('Buy groceries');
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(1);
      expect(storedTasks[0].text).toBe('Buy groceries');
      expect(storedTasks[0].completed).toBe(false);
    });

    test('clears input field after adding task', () => {
      mockTaskInput.value = 'Buy groceries';
      TaskManagerComponent.addTask('Buy groceries');
      
      expect(mockTaskInput.value).toBe('');
    });

    test('does not clear input field when task is invalid', () => {
      mockTaskInput.value = '   ';
      TaskManagerComponent.addTask('   ');
      
      expect(mockTaskInput.value).toBe('   ');
    });

    test('handles multiple tasks correctly', () => {
      TaskManagerComponent.addTask('Task 1');
      TaskManagerComponent.addTask('Task 2');
      TaskManagerComponent.addTask('Task 3');
      
      expect(TaskManagerComponent.tasks).toHaveLength(3);
      expect(TaskManagerComponent.tasks[0].text).toBe('Task 1');
      expect(TaskManagerComponent.tasks[1].text).toBe('Task 2');
      expect(TaskManagerComponent.tasks[2].text).toBe('Task 3');
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(3);
    });

    test('task object has all required properties', () => {
      TaskManagerComponent.addTask('Complete task');
      
      const task = TaskManagerComponent.tasks[0];
      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('text');
      expect(task).toHaveProperty('completed');
      expect(task).toHaveProperty('createdAt');
      
      expect(typeof task.id).toBe('string');
      expect(typeof task.text).toBe('string');
      expect(typeof task.completed).toBe('boolean');
      expect(typeof task.createdAt).toBe('number');
    });
  });

  describe('saveTasks method', () => {
    test('saves tasks array to Local Storage', () => {
      TaskManagerComponent.tasks = [
        { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() },
        { id: '2', text: 'Task 2', completed: true, createdAt: Date.now() }
      ];
      
      TaskManagerComponent.saveTasks();
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(2);
      expect(storedTasks[0].text).toBe('Task 1');
      expect(storedTasks[1].text).toBe('Task 2');
    });

    test('saves empty array when no tasks exist', () => {
      TaskManagerComponent.tasks = [];
      TaskManagerComponent.saveTasks();
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toEqual([]);
    });

    test('overwrites previous tasks in storage', () => {
      // Save initial tasks
      TaskManagerComponent.tasks = [
        { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() }
      ];
      TaskManagerComponent.saveTasks();
      
      // Update and save again
      TaskManagerComponent.tasks = [
        { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() },
        { id: '2', text: 'Task 2', completed: false, createdAt: Date.now() }
      ];
      TaskManagerComponent.saveTasks();
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(2);
    });
  });

  describe('editTask method', () => {
    beforeEach(() => {
      // Add some tasks to work with
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Original task text', completed: false, createdAt: Date.now() },
        { id: 'task-2', text: 'Another task', completed: true, createdAt: Date.now() }
      ];
    });

    test('updates task text with valid new text', () => {
      TaskManagerComponent.editTask('task-1', 'Updated task text');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.text).toBe('Updated task text');
    });

    test('trims whitespace from new text', () => {
      TaskManagerComponent.editTask('task-1', '  Updated task text  ');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.text).toBe('Updated task text');
    });

    test('rejects empty text and preserves original', () => {
      const originalText = TaskManagerComponent.tasks[0].text;
      TaskManagerComponent.editTask('task-1', '');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.text).toBe(originalText);
    });

    test('rejects whitespace-only text and preserves original', () => {
      const originalText = TaskManagerComponent.tasks[0].text;
      TaskManagerComponent.editTask('task-1', '   ');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.text).toBe(originalText);
    });

    test('calls saveTasks after successful edit', () => {
      const saveSpy = vi.spyOn(TaskManagerComponent, 'saveTasks');
      
      TaskManagerComponent.editTask('task-1', 'Updated text');
      
      expect(saveSpy).toHaveBeenCalledTimes(1);
      
      saveSpy.mockRestore();
    });

    test('does not call saveTasks when text is invalid', () => {
      const saveSpy = vi.spyOn(TaskManagerComponent, 'saveTasks');
      
      TaskManagerComponent.editTask('task-1', '   ');
      
      expect(saveSpy).not.toHaveBeenCalled();
      
      saveSpy.mockRestore();
    });

    test('calls exitEditMode after edit', () => {
      const exitSpy = vi.spyOn(TaskManagerComponent, 'exitEditMode');
      
      TaskManagerComponent.editTask('task-1', 'Updated text');
      
      expect(exitSpy).toHaveBeenCalledWith('task-1');
      
      exitSpy.mockRestore();
    });

    test('calls exitEditMode even when text is invalid', () => {
      const exitSpy = vi.spyOn(TaskManagerComponent, 'exitEditMode');
      
      TaskManagerComponent.editTask('task-1', '');
      
      expect(exitSpy).toHaveBeenCalledWith('task-1');
      
      exitSpy.mockRestore();
    });

    test('handles non-existent task ID gracefully', () => {
      expect(() => {
        TaskManagerComponent.editTask('non-existent', 'New text');
      }).not.toThrow();
      
      // Original tasks should remain unchanged
      expect(TaskManagerComponent.tasks).toHaveLength(2);
    });

    test('preserves other task properties when editing', () => {
      const originalTask = { ...TaskManagerComponent.tasks[0] };
      
      TaskManagerComponent.editTask('task-1', 'Updated text');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.id).toBe(originalTask.id);
      expect(task.completed).toBe(originalTask.completed);
      expect(task.createdAt).toBe(originalTask.createdAt);
    });

    test('updates storage with edited task', () => {
      TaskManagerComponent.editTask('task-1', 'Updated task text');
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      const storedTask = storedTasks.find(t => t.id === 'task-1');
      expect(storedTask.text).toBe('Updated task text');
    });

    test('can edit completed tasks', () => {
      TaskManagerComponent.editTask('task-2', 'Updated completed task');
      
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-2');
      expect(task.text).toBe('Updated completed task');
      expect(task.completed).toBe(true); // Should preserve completed status
    });
  });

  describe('startEdit method', () => {
    let mockTaskItem;
    let mockTaskTextSpan;

    beforeEach(() => {
      // Add a task to work with
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Original task text', completed: false, createdAt: Date.now() }
      ];

      // Create mock DOM elements for the task item
      mockTaskTextSpan = document.createElement('span');
      mockTaskTextSpan.className = 'task-text';
      mockTaskTextSpan.textContent = 'Original task text';

      mockTaskItem = document.createElement('li');
      mockTaskItem.className = 'task-item';
      mockTaskItem.dataset.taskId = 'task-1';
      mockTaskItem.appendChild(mockTaskTextSpan);

      // Mock querySelector to return our mock elements
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });
    });

    test('sets editingTaskId state', () => {
      TaskManagerComponent.startEdit('task-1');
      
      expect(TaskManagerComponent.editingTaskId).toBe('task-1');
    });

    test('replaces task text span with input field', () => {
      TaskManagerComponent.startEdit('task-1');
      
      const input = mockTaskItem.querySelector('.task-edit-input');
      expect(input).toBeTruthy();
      expect(input.tagName).toBe('INPUT');
    });

    test('input field contains current task text', () => {
      TaskManagerComponent.startEdit('task-1');
      
      const input = mockTaskItem.querySelector('.task-edit-input');
      expect(input.value).toBe('Original task text');
    });

    test('handles non-existent task ID gracefully', () => {
      expect(() => {
        TaskManagerComponent.startEdit('non-existent');
      }).not.toThrow();
      
      expect(TaskManagerComponent.editingTaskId).toBe('non-existent');
    });

    test('handles missing DOM element gracefully', () => {
      mockTaskList.querySelector = vi.fn(() => null);
      
      expect(() => {
        TaskManagerComponent.startEdit('task-1');
      }).not.toThrow();
    });
  });

  describe('exitEditMode method', () => {
    let mockTaskItem;
    let mockInput;

    beforeEach(() => {
      // Add a task to work with
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Updated task text', completed: false, createdAt: Date.now() }
      ];

      // Create mock DOM elements for the task item in edit mode
      mockInput = document.createElement('input');
      mockInput.className = 'task-edit-input';
      mockInput.value = 'Updated task text';

      mockTaskItem = document.createElement('li');
      mockTaskItem.className = 'task-item';
      mockTaskItem.dataset.taskId = 'task-1';
      mockTaskItem.appendChild(mockInput);

      // Mock querySelector to return our mock elements
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });

      TaskManagerComponent.editingTaskId = 'task-1';
    });

    test('clears editingTaskId state', () => {
      TaskManagerComponent.exitEditMode('task-1');
      
      expect(TaskManagerComponent.editingTaskId).toBeNull();
    });

    test('replaces input field with task text span', () => {
      TaskManagerComponent.exitEditMode('task-1');
      
      const span = mockTaskItem.querySelector('.task-text');
      expect(span).toBeTruthy();
      expect(span.tagName).toBe('SPAN');
    });

    test('span contains updated task text', () => {
      TaskManagerComponent.exitEditMode('task-1');
      
      const span = mockTaskItem.querySelector('.task-text');
      expect(span.textContent).toBe('Updated task text');
    });

    test('handles non-existent task ID gracefully', () => {
      expect(() => {
        TaskManagerComponent.exitEditMode('non-existent');
      }).not.toThrow();
    });

    test('handles missing DOM element gracefully', () => {
      mockTaskList.querySelector = vi.fn(() => null);
      
      expect(() => {
        TaskManagerComponent.exitEditMode('task-1');
      }).not.toThrow();
    });
  });

  describe('deleteTask method', () => {
    let mockTaskItem;

    beforeEach(() => {
      // Add some tasks to work with
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Task 1', completed: false, createdAt: Date.now() },
        { id: 'task-2', text: 'Task 2', completed: true, createdAt: Date.now() },
        { id: 'task-3', text: 'Task 3', completed: false, createdAt: Date.now() }
      ];

      // Create mock DOM element for the task item
      mockTaskItem = document.createElement('li');
      mockTaskItem.className = 'task-item';
      mockTaskItem.dataset.taskId = 'task-1';
      mockTaskItem.innerHTML = '<span class="task-text">Task 1</span>';

      // Mock querySelector to return our mock element
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        if (selector === '[data-task-id="task-2"]') {
          const item = document.createElement('li');
          item.dataset.taskId = 'task-2';
          return item;
        }
        if (selector === '[data-task-id="task-3"]') {
          const item = document.createElement('li');
          item.dataset.taskId = 'task-3';
          return item;
        }
        return null;
      });

      // Mock remove method
      mockTaskItem.remove = vi.fn();
    });

    test('removes task from tasks array', () => {
      TaskManagerComponent.deleteTask('task-1');
      
      expect(TaskManagerComponent.tasks).toHaveLength(2);
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-1')).toBeUndefined();
    });

    test('removes correct task from array', () => {
      TaskManagerComponent.deleteTask('task-2');
      
      expect(TaskManagerComponent.tasks).toHaveLength(2);
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-2')).toBeUndefined();
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-1')).toBeDefined();
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-3')).toBeDefined();
    });

    test('removes task element from DOM', () => {
      TaskManagerComponent.deleteTask('task-1');
      
      expect(mockTaskItem.remove).toHaveBeenCalledTimes(1);
    });

    test('calls saveTasks to persist changes', () => {
      const saveSpy = vi.spyOn(TaskManagerComponent, 'saveTasks');
      
      TaskManagerComponent.deleteTask('task-1');
      
      expect(saveSpy).toHaveBeenCalledTimes(1);
      
      saveSpy.mockRestore();
    });

    test('updates Local Storage with remaining tasks', () => {
      TaskManagerComponent.deleteTask('task-1');
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(2);
      expect(storedTasks.find(t => t.id === 'task-1')).toBeUndefined();
      expect(storedTasks.find(t => t.id === 'task-2')).toBeDefined();
      expect(storedTasks.find(t => t.id === 'task-3')).toBeDefined();
    });

    test('handles non-existent task ID gracefully', () => {
      const originalLength = TaskManagerComponent.tasks.length;
      
      expect(() => {
        TaskManagerComponent.deleteTask('non-existent');
      }).not.toThrow();
      
      expect(TaskManagerComponent.tasks).toHaveLength(originalLength);
    });

    test('handles missing DOM element gracefully', () => {
      mockTaskList.querySelector = vi.fn(() => null);
      
      expect(() => {
        TaskManagerComponent.deleteTask('task-1');
      }).not.toThrow();
      
      // Task should still be removed from array
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-1')).toBeUndefined();
    });

    test('can delete all tasks one by one', () => {
      TaskManagerComponent.deleteTask('task-1');
      expect(TaskManagerComponent.tasks).toHaveLength(2);
      
      TaskManagerComponent.deleteTask('task-2');
      expect(TaskManagerComponent.tasks).toHaveLength(1);
      
      TaskManagerComponent.deleteTask('task-3');
      expect(TaskManagerComponent.tasks).toHaveLength(0);
      
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toEqual([]);
    });

    test('can delete completed tasks', () => {
      TaskManagerComponent.deleteTask('task-2');
      
      expect(TaskManagerComponent.tasks).toHaveLength(2);
      expect(TaskManagerComponent.tasks.find(t => t.id === 'task-2')).toBeUndefined();
    });

    test('preserves other tasks when deleting one', () => {
      const task1Before = { ...TaskManagerComponent.tasks[0] };
      const task3Before = { ...TaskManagerComponent.tasks[2] };
      
      TaskManagerComponent.deleteTask('task-2');
      
      const task1After = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      const task3After = TaskManagerComponent.tasks.find(t => t.id === 'task-3');
      
      expect(task1After).toEqual(task1Before);
      expect(task3After).toEqual(task3Before);
    });

    test('deleting from empty array does not throw', () => {
      TaskManagerComponent.tasks = [];
      
      expect(() => {
        TaskManagerComponent.deleteTask('task-1');
      }).not.toThrow();
      
      expect(TaskManagerComponent.tasks).toHaveLength(0);
    });
  });
});
