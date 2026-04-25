# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a single-page web application built with vanilla JavaScript, HTML, and CSS. The application provides an integrated productivity interface combining time awareness, focus management, task tracking, and quick website access—all persisting data locally in the browser.

### Design Goals

- **Simplicity**: Single-file architecture (one HTML, one CSS, one JS) for easy maintenance
- **Performance**: Fast, responsive interactions with sub-100ms response times
- **Persistence**: Automatic data saving using browser Local Storage API
- **Modularity**: Component-based architecture despite single-file constraint
- **Accessibility**: Semantic HTML and keyboard-navigable interface
- **Visual Appeal**: Clean, minimal design with consistent styling

### Key Technical Decisions

1. **Vanilla JavaScript**: No frameworks or build tools—pure browser APIs for maximum simplicity and performance
2. **Module Pattern**: Use JavaScript module pattern (IIFE or ES6 modules) to organize code into logical components
3. **Local Storage**: JSON serialization for storing tasks and links with error handling for quota limits
4. **Event-Driven**: Pub-sub pattern for component communication and state updates
5. **Progressive Enhancement**: Core functionality works without JavaScript (where possible), enhanced with interactivity

## Architecture

### System Architecture

The application follows a **component-based architecture** organized within a single JavaScript file. Each component encapsulates its own state, DOM manipulation, and event handling while communicating through a central event bus.

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│  ┌───────────────────────────────────────────────────┐ │
│  │              Application Shell                     │ │
│  │  ┌─────────────┐  ┌──────────────┐               │ │
│  │  │  Greeting   │  │ Focus Timer  │               │ │
│  │  │  Component  │  │  Component   │               │ │
│  │  └─────────────┘  └──────────────┘               │ │
│  │  ┌─────────────┐  ┌──────────────┐               │ │
│  │  │    Task     │  │     Link     │               │ │
│  │  │   Manager   │  │   Manager    │               │ │
│  │  └─────────────┘  └──────────────┘               │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │   Storage Manager     │
              │  (Local Storage API)  │
              └───────────────────────┘
```

### Component Responsibilities

**Greeting Component**
- Display current time (updated every minute)
- Display current date
- Show time-based greeting (morning/afternoon/evening/night)
- Handle time formatting based on browser locale

**Focus Timer Component**
- Manage 25-minute countdown timer
- Provide start/stop/reset controls
- Display time in MM:SS format
- Trigger completion notification (visual/audio)
- Disable/enable controls based on timer state

**Task Manager Component**
- Create new tasks from user input
- Display task list with completion status
- Edit existing task text
- Toggle task completion status
- Delete tasks
- Persist all changes to Local Storage
- Load tasks on initialization

**Link Manager Component**
- Create quick links with label and URL
- Display link buttons
- Open URLs in new tabs
- Delete links
- Persist all changes to Local Storage
- Load links on initialization

**Storage Manager Module**
- Abstract Local Storage operations
- Handle JSON serialization/deserialization
- Provide error handling for quota exceeded
- Validate data integrity on load
- Expose simple get/set/remove API

### File Structure

```
todo-list-life-dashboard/
├── index.html          # Main HTML file (application shell)
├── css/
│   └── styles.css      # All styling rules
└── js/
    └── app.js          # All application logic
```

### Data Flow

1. **Initialization**: App loads → Storage Manager retrieves data → Components render initial state
2. **User Interaction**: User action → Component handles event → Component updates state → Storage Manager persists → DOM updates
3. **Timer Updates**: setInterval → Timer component updates → DOM updates (no persistence needed)
4. **Time Updates**: setInterval → Greeting component updates → DOM updates (no persistence needed)

## Components and Interfaces

### Storage Manager

**Purpose**: Centralize all Local Storage operations with error handling and data validation.

**Public API**:
```javascript
StorageManager = {
  // Get data from Local Storage
  get(key: string): any | null
  
  // Set data in Local Storage
  set(key: string, value: any): boolean
  
  // Remove data from Local Storage
  remove(key: string): void
  
  // Clear all application data
  clear(): void
}
```

**Implementation Details**:
- Use `localStorage.getItem()` and `localStorage.setItem()`
- Wrap all operations in try-catch for quota exceeded errors
- Use `JSON.stringify()` for serialization and `JSON.parse()` for deserialization
- Return `null` for missing keys or parse errors
- Return `false` from `set()` if storage fails

**Storage Keys**:
- `dashboard_tasks`: Array of task objects
- `dashboard_links`: Array of link objects

### Greeting Component

**Purpose**: Display current time, date, and contextual greeting.

**State**:
```javascript
{
  currentTime: Date,
  intervalId: number | null
}
```

**Public API**:
```javascript
GreetingComponent = {
  // Initialize component and start time updates
  init(containerElement: HTMLElement): void
  
  // Clean up intervals
  destroy(): void
}
```

**Implementation Details**:
- Use `setInterval()` with 60000ms (1 minute) to update time
- Use `Date` object for current time
- Use `toLocaleTimeString()` and `toLocaleDateString()` for formatting
- Greeting logic:
  - 5:00-11:59 → "Good morning"
  - 12:00-16:59 → "Good afternoon"
  - 17:00-20:59 → "Good evening"
  - 21:00-4:59 → "Good night"
- Store interval ID for cleanup

### Focus Timer Component

**Purpose**: Provide a 25-minute Pomodoro countdown timer with controls.

**State**:
```javascript
{
  totalSeconds: number,      // 1500 (25 minutes)
  remainingSeconds: number,  // Current countdown value
  isRunning: boolean,
  intervalId: number | null
}
```

**Public API**:
```javascript
FocusTimerComponent = {
  // Initialize component
  init(containerElement: HTMLElement): void
  
  // Start countdown
  start(): void
  
  // Stop/pause countdown
  stop(): void
  
  // Reset to 25 minutes
  reset(): void
  
  // Clean up intervals
  destroy(): void
}
```

**Implementation Details**:
- Use `setInterval()` with 1000ms to decrement seconds
- Format display as MM:SS using `Math.floor()` and `padStart()`
- Disable start button when running (`isRunning === true`)
- Enable start button when stopped or completed
- When `remainingSeconds === 0`:
  - Stop interval
  - Show completion indicator (add CSS class for visual feedback)
  - Optional: Play audio notification using `Audio` API
- Store interval ID for cleanup

### Task Manager Component

**Purpose**: Full CRUD operations for task management with persistence.

**State**:
```javascript
{
  tasks: Array<Task>,
  editingTaskId: string | null
}
```

**Public API**:
```javascript
TaskManagerComponent = {
  // Initialize component and load tasks
  init(containerElement: HTMLElement): void
  
  // Add new task
  addTask(text: string): void
  
  // Update task text
  editTask(id: string, newText: string): void
  
  // Toggle completion status
  toggleTask(id: string): void
  
  // Delete task
  deleteTask(id: string): void
  
  // Save tasks to storage
  saveTasks(): void
  
  // Load tasks from storage
  loadTasks(): void
}
```

**Implementation Details**:
- Generate unique IDs using `Date.now() + Math.random()` or `crypto.randomUUID()`
- Validate input: reject empty or whitespace-only strings using `trim()`
- Use event delegation for task list interactions (single listener on container)
- Edit mode: replace task text with input field, save on blur or Enter key
- Completion toggle: add/remove CSS class for visual styling
- Call `saveTasks()` after every state change
- Call `loadTasks()` during initialization

### Link Manager Component

**Purpose**: Manage quick link buttons with persistence.

**State**:
```javascript
{
  links: Array<Link>
}
```

**Public API**:
```javascript
LinkManagerComponent = {
  // Initialize component and load links
  init(containerElement: HTMLElement): void
  
  // Add new link
  addLink(label: string, url: string): void
  
  // Delete link
  deleteLink(id: string): void
  
  // Save links to storage
  saveLinks(): void
  
  // Load links from storage
  loadLinks(): void
}
```

**Implementation Details**:
- Generate unique IDs using `Date.now() + Math.random()` or `crypto.randomUUID()`
- Validate URL: ensure non-empty, optionally prepend `https://` if missing protocol
- Open links using `window.open(url, '_blank')` with `noopener noreferrer` for security
- Use event delegation for link button clicks
- Call `saveLinks()` after every state change
- Call `loadLinks()` during initialization

## Data Models

### Task Model

```javascript
{
  id: string,           // Unique identifier (UUID or timestamp-based)
  text: string,         // Task description (non-empty, trimmed)
  completed: boolean,   // Completion status
  createdAt: number     // Timestamp (milliseconds since epoch)
}
```

**Validation Rules**:
- `id`: Must be unique, non-empty string
- `text`: Must be non-empty after trimming whitespace
- `completed`: Boolean value (default: false)
- `createdAt`: Positive integer timestamp

**Example**:
```javascript
{
  id: "1704067200000-0.123456",
  text: "Complete design document",
  completed: false,
  createdAt: 1704067200000
}
```

### Link Model

```javascript
{
  id: string,      // Unique identifier (UUID or timestamp-based)
  label: string,   // Display text for button (non-empty, trimmed)
  url: string      // Target URL (non-empty, valid URL format)
}
```

**Validation Rules**:
- `id`: Must be unique, non-empty string
- `label`: Must be non-empty after trimming whitespace
- `url`: Must be non-empty, should be valid URL (basic validation)

**URL Normalization**:
- If URL doesn't start with `http://` or `https://`, prepend `https://`
- Example: `"google.com"` → `"https://google.com"`

**Example**:
```javascript
{
  id: "1704067200000-0.789012",
  label: "GitHub",
  url: "https://github.com"
}
```

### Storage Schema

**Key: `dashboard_tasks`**
```javascript
[
  {
    id: "1704067200000-0.123456",
    text: "Complete design document",
    completed: false,
    createdAt: 1704067200000
  },
  {
    id: "1704067200001-0.234567",
    text: "Review pull requests",
    completed: true,
    createdAt: 1704067200001
  }
]
```

**Key: `dashboard_links`**
```javascript
[
  {
    id: "1704067200000-0.789012",
    label: "GitHub",
    url: "https://github.com"
  },
  {
    id: "1704067200001-0.890123",
    label: "Gmail",
    url: "https://mail.google.com"
  }
]
```


## Error Handling

### Local Storage Errors

**Quota Exceeded**:
- Catch `QuotaExceededError` when calling `localStorage.setItem()`
- Display user-friendly error message: "Storage limit reached. Please delete some tasks or links."
- Prevent data loss: keep existing data in memory even if save fails
- Provide manual retry option

**Parse Errors**:
- Catch `SyntaxError` when calling `JSON.parse()`
- Log error to console for debugging
- Return empty array as fallback for corrupted data
- Don't crash the application

**Implementation**:
```javascript
set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded');
      // Show user notification
    }
    return false;
  }
}

get(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.error('Failed to parse stored data:', e);
    return null;
  }
}
```

### Input Validation Errors

**Empty Task/Link Text**:
- Validate using `text.trim().length > 0`
- Show inline validation message: "Please enter a task description"
- Prevent form submission
- Keep focus on input field

**Invalid URL**:
- Basic validation: check for non-empty string
- Normalize URLs: prepend `https://` if no protocol
- Don't block submission for edge cases (let browser handle)

**Implementation**:
```javascript
function validateTaskText(text) {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Task description cannot be empty' };
  }
  return { valid: true, value: trimmed };
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'URL cannot be empty' };
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    return { valid: true, value: `https://${trimmed}` };
  }
  return { valid: true, value: trimmed };
}
```

### Timer Edge Cases

**Multiple Start Clicks**:
- Disable start button when timer is running
- Check `isRunning` flag before starting new interval

**Page Visibility**:
- Timer continues running when tab is inactive (acceptable behavior)
- Alternative: Use `document.visibilityState` to pause/resume

**Negative Time**:
- Ensure `remainingSeconds` never goes below 0
- Stop interval when reaching 0

### DOM Errors

**Missing Elements**:
- Check for element existence before manipulation
- Throw descriptive errors during initialization if required elements missing
- Use `querySelector` with null checks

**Event Listener Cleanup**:
- Store interval IDs for cleanup
- Provide `destroy()` methods for each component
- Clear intervals on page unload

## Testing Strategy

### Overview

This feature is primarily a **UI-driven web application** with heavy reliance on browser APIs (DOM, Local Storage, timers) and user interactions. Property-based testing is **not appropriate** for this type of application because:

1. **UI rendering and layout**: Visual components don't have universal properties that hold across all inputs
2. **Browser API interactions**: Testing Local Storage, timers, and DOM manipulation requires integration testing, not property testing
3. **Event-driven behavior**: User interactions and state changes are best tested with example-based scenarios
4. **Side effects**: Most operations involve side effects (DOM updates, storage writes) rather than pure functions

Instead, we will use a combination of **unit tests** for isolated logic and **integration tests** for component behavior.

### Unit Testing Strategy

**Test Framework**: Jest or Vitest (for vanilla JavaScript)

**Pure Logic Functions** (suitable for unit testing):

1. **Time-based greeting logic**:
   - Test morning greeting (5:00-11:59)
   - Test afternoon greeting (12:00-16:59)
   - Test evening greeting (17:00-20:59)
   - Test night greeting (21:00-4:59)
   - Test boundary times (4:59, 5:00, 11:59, 12:00, etc.)

2. **Time formatting**:
   - Test MM:SS format for various second values
   - Test zero-padding (e.g., 5 seconds → "00:05")
   - Test edge cases (0 seconds, 1500 seconds)

3. **Input validation**:
   - Test empty string rejection
   - Test whitespace-only string rejection
   - Test valid non-empty strings
   - Test trimming behavior

4. **URL normalization**:
   - Test URLs with http:// prefix
   - Test URLs with https:// prefix
   - Test URLs without protocol (should add https://)
   - Test empty URLs

5. **ID generation**:
   - Test uniqueness of generated IDs
   - Test format consistency

**Example Unit Tests**:
```javascript
describe('getGreeting', () => {
  test('returns morning greeting between 5:00 and 11:59', () => {
    expect(getGreeting(new Date('2024-01-01T05:00:00'))).toBe('Good morning');
    expect(getGreeting(new Date('2024-01-01T11:59:00'))).toBe('Good morning');
  });
  
  test('returns afternoon greeting between 12:00 and 16:59', () => {
    expect(getGreeting(new Date('2024-01-01T12:00:00'))).toBe('Good afternoon');
    expect(getGreeting(new Date('2024-01-01T16:59:00'))).toBe('Good afternoon');
  });
});

describe('formatTime', () => {
  test('formats seconds as MM:SS with zero-padding', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(5)).toBe('00:05');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(1500)).toBe('25:00');
  });
});

describe('validateTaskText', () => {
  test('rejects empty strings', () => {
    expect(validateTaskText('').valid).toBe(false);
    expect(validateTaskText('   ').valid).toBe(false);
  });
  
  test('accepts non-empty strings and trims whitespace', () => {
    const result = validateTaskText('  Buy groceries  ');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('Buy groceries');
  });
});
```

### Integration Testing Strategy

**Test Framework**: Jest with jsdom or Playwright/Cypress for browser testing

**Component Integration Tests**:

1. **Task Manager**:
   - Test adding a task updates DOM and Local Storage
   - Test editing a task updates DOM and Local Storage
   - Test toggling completion updates DOM and Local Storage
   - Test deleting a task updates DOM and Local Storage
   - Test loading tasks from Local Storage on initialization
   - Test empty task rejection

2. **Link Manager**:
   - Test adding a link updates DOM and Local Storage
   - Test deleting a link updates DOM and Local Storage
   - Test loading links from Local Storage on initialization
   - Test clicking a link opens new tab (mock window.open)
   - Test URL normalization

3. **Focus Timer**:
   - Test start button begins countdown
   - Test stop button pauses countdown
   - Test reset button returns to 25 minutes
   - Test timer reaches zero and stops
   - Test start button disabled when running
   - Test completion notification

4. **Greeting Component**:
   - Test time display updates
   - Test date display
   - Test greeting changes based on time

5. **Storage Manager**:
   - Test get/set operations
   - Test JSON serialization/deserialization
   - Test quota exceeded error handling
   - Test parse error handling

**Example Integration Tests**:
```javascript
describe('TaskManager Integration', () => {
  let container;
  let taskManager;
  
  beforeEach(() => {
    container = document.createElement('div');
    localStorage.clear();
    taskManager = TaskManagerComponent;
    taskManager.init(container);
  });
  
  test('adding a task updates DOM and storage', () => {
    taskManager.addTask('Buy groceries');
    
    // Check DOM
    expect(container.querySelector('.task-text').textContent).toBe('Buy groceries');
    
    // Check storage
    const stored = JSON.parse(localStorage.getItem('dashboard_tasks'));
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBe('Buy groceries');
    expect(stored[0].completed).toBe(false);
  });
  
  test('toggling task completion updates visual state', () => {
    taskManager.addTask('Buy groceries');
    const taskId = taskManager.tasks[0].id;
    
    taskManager.toggleTask(taskId);
    
    expect(container.querySelector('.task').classList.contains('completed')).toBe(true);
    
    const stored = JSON.parse(localStorage.getItem('dashboard_tasks'));
    expect(stored[0].completed).toBe(true);
  });
});
```

### Manual Testing Checklist

**Visual Design**:
- [ ] Consistent color scheme across components
- [ ] Readable typography and spacing
- [ ] Clear visual hierarchy
- [ ] Interactive elements clearly distinguished
- [ ] Responsive layout on different screen sizes

**Browser Compatibility**:
- [ ] Test in Chrome (latest)
- [ ] Test in Firefox (latest)
- [ ] Test in Edge (latest)
- [ ] Test in Safari (latest)

**Performance**:
- [ ] Page loads within 1 second
- [ ] Interactions respond within 100ms
- [ ] Timer updates smoothly every second
- [ ] No memory leaks from intervals

**Accessibility**:
- [ ] Keyboard navigation works for all interactive elements
- [ ] Focus indicators visible
- [ ] Semantic HTML structure
- [ ] ARIA labels where appropriate

### Test Coverage Goals

- **Unit tests**: 80%+ coverage of pure logic functions
- **Integration tests**: All user workflows covered
- **Manual tests**: Visual design and cross-browser compatibility verified

### Why Property-Based Testing Is Not Used

Property-based testing (PBT) is designed for testing **pure functions** with **universal properties** that hold across a wide range of inputs. This application is primarily:

1. **UI-focused**: Most functionality involves DOM manipulation and visual rendering
2. **Side-effect heavy**: Operations write to Local Storage, update DOM, manage timers
3. **Event-driven**: Behavior is triggered by user interactions, not pure transformations
4. **Browser API dependent**: Relies on Local Storage, Date, setInterval, etc.

The small amount of pure logic (greeting calculation, time formatting, validation) is better served by targeted unit tests with specific examples rather than generative property tests. PBT would add complexity without meaningful benefit for this type of application.

