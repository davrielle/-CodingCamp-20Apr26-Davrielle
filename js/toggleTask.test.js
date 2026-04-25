/**
 * Unit tests for toggleTask functionality
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';

// Mock localStorage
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

// StorageManager implementation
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

describe('TaskManagerComponent - toggleTask', () => {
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
      addEventListener: vi.fn(),
      querySelector: vi.fn()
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

    // Create TaskManagerComponent with toggleTask implementation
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
      
      saveTasks() {
        StorageManager.set('dashboard_tasks', this.tasks);
      }
    };

    TaskManagerComponent.init(mockContainer);
  });

  describe('toggleTask method', () => {
    test('toggles task from incomplete to complete', () => {
      // Add a task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify the task is now completed
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.completed).toBe(true);
    });

    test('toggles task from complete to incomplete', () => {
      // Add a completed task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: true, createdAt: Date.now() }
      ];
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify the task is now incomplete
      const task = TaskManagerComponent.tasks.find(t => t.id === 'task-1');
      expect(task.completed).toBe(false);
    });

    test('adds "completed" CSS class when task is marked complete', () => {
      // Setup task and mock DOM element
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      const mockTaskItem = {
        classList: {
          add: vi.fn(),
          remove: vi.fn()
        },
        querySelector: vi.fn(() => ({ checked: false }))
      };
      
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify CSS class was added
      expect(mockTaskItem.classList.add).toHaveBeenCalledWith('completed');
      expect(mockTaskItem.classList.remove).not.toHaveBeenCalled();
    });

    test('removes "completed" CSS class when task is marked incomplete', () => {
      // Setup completed task and mock DOM element
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: true, createdAt: Date.now() }
      ];
      
      const mockTaskItem = {
        classList: {
          add: vi.fn(),
          remove: vi.fn()
        },
        querySelector: vi.fn(() => ({ checked: true }))
      };
      
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify CSS class was removed
      expect(mockTaskItem.classList.remove).toHaveBeenCalledWith('completed');
      expect(mockTaskItem.classList.add).not.toHaveBeenCalled();
    });

    test('updates checkbox state when toggling to complete', () => {
      // Setup task and mock DOM element
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      const mockCheckbox = { checked: false };
      const mockTaskItem = {
        classList: {
          add: vi.fn(),
          remove: vi.fn()
        },
        querySelector: vi.fn((selector) => {
          if (selector === '.task-checkbox') return mockCheckbox;
          return null;
        })
      };
      
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify checkbox was checked
      expect(mockCheckbox.checked).toBe(true);
    });

    test('updates checkbox state when toggling to incomplete', () => {
      // Setup completed task and mock DOM element
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: true, createdAt: Date.now() }
      ];
      
      const mockCheckbox = { checked: true };
      const mockTaskItem = {
        classList: {
          add: vi.fn(),
          remove: vi.fn()
        },
        querySelector: vi.fn((selector) => {
          if (selector === '.task-checkbox') return mockCheckbox;
          return null;
        })
      };
      
      mockTaskList.querySelector = vi.fn((selector) => {
        if (selector === '[data-task-id="task-1"]') return mockTaskItem;
        return null;
      });
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify checkbox was unchecked
      expect(mockCheckbox.checked).toBe(false);
    });

    test('calls saveTasks after toggling', () => {
      // Setup task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      const saveSpy = vi.spyOn(TaskManagerComponent, 'saveTasks');
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify saveTasks was called
      expect(saveSpy).toHaveBeenCalledTimes(1);
      
      saveSpy.mockRestore();
    });

    test('saves updated task to Local Storage', () => {
      // Setup task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify task was saved to storage
      const storedTasks = StorageManager.get('dashboard_tasks');
      expect(storedTasks).toHaveLength(1);
      expect(storedTasks[0].completed).toBe(true);
    });

    test('handles non-existent task ID gracefully', () => {
      // Setup task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      // Try to toggle non-existent task
      expect(() => {
        TaskManagerComponent.toggleTask('non-existent');
      }).not.toThrow();
      
      // Verify original task is unchanged
      expect(TaskManagerComponent.tasks[0].completed).toBe(false);
    });

    test('handles missing DOM element gracefully', () => {
      // Setup task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      // Mock querySelector to return null
      mockTaskList.querySelector = vi.fn(() => null);
      
      // Toggle should not throw even if DOM element is missing
      expect(() => {
        TaskManagerComponent.toggleTask('task-1');
      }).not.toThrow();
      
      // Task state should still be updated
      expect(TaskManagerComponent.tasks[0].completed).toBe(true);
    });

    test('can toggle task multiple times', () => {
      // Setup task
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Buy groceries', completed: false, createdAt: Date.now() }
      ];
      
      // Toggle multiple times
      TaskManagerComponent.toggleTask('task-1');
      expect(TaskManagerComponent.tasks[0].completed).toBe(true);
      
      TaskManagerComponent.toggleTask('task-1');
      expect(TaskManagerComponent.tasks[0].completed).toBe(false);
      
      TaskManagerComponent.toggleTask('task-1');
      expect(TaskManagerComponent.tasks[0].completed).toBe(true);
    });

    test('preserves other task properties when toggling', () => {
      // Setup task
      const originalTask = {
        id: 'task-1',
        text: 'Buy groceries',
        completed: false,
        createdAt: 1234567890
      };
      TaskManagerComponent.tasks = [{ ...originalTask }];
      
      // Toggle the task
      TaskManagerComponent.toggleTask('task-1');
      
      // Verify other properties are preserved
      const task = TaskManagerComponent.tasks[0];
      expect(task.id).toBe(originalTask.id);
      expect(task.text).toBe(originalTask.text);
      expect(task.createdAt).toBe(originalTask.createdAt);
    });

    test('works with multiple tasks', () => {
      // Setup multiple tasks
      TaskManagerComponent.tasks = [
        { id: 'task-1', text: 'Task 1', completed: false, createdAt: Date.now() },
        { id: 'task-2', text: 'Task 2', completed: false, createdAt: Date.now() },
        { id: 'task-3', text: 'Task 3', completed: false, createdAt: Date.now() }
      ];
      
      // Toggle middle task
      TaskManagerComponent.toggleTask('task-2');
      
      // Verify only the middle task was toggled
      expect(TaskManagerComponent.tasks[0].completed).toBe(false);
      expect(TaskManagerComponent.tasks[1].completed).toBe(true);
      expect(TaskManagerComponent.tasks[2].completed).toBe(false);
    });
  });
});
