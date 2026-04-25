/**
 * Unit tests for LinkManagerComponent - Task 9.1
 * Tests initialization, state management, and loadLinks functionality
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';

// Mock the DOM environment
const createMockContainer = () => {
    const container = document.createElement('section');
    container.id = 'link-container';
    container.innerHTML = `
        <h2>Quick Links</h2>
        <div class="link-input-container">
            <input type="text" id="link-label-input" class="link-input" placeholder="Link label...">
            <input type="text" id="link-url-input" class="link-input" placeholder="URL...">
            <button id="link-add" class="btn btn-primary">Add Link</button>
        </div>
        <div class="link-validation-message" id="link-validation"></div>
        <div class="link-list" id="link-list"></div>
    `;
    return container;
};

// Mock StorageManager
const StorageManager = {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn()
};

// LinkManagerComponent implementation (copied from app.js for testing)
const LinkManagerComponent = {
    links: [],

    init(containerElement) {
        this.containerElement = containerElement;
        this.linkLabelInput = containerElement.querySelector('#link-label-input');
        this.linkUrlInput = containerElement.querySelector('#link-url-input');
        this.linkAddButton = containerElement.querySelector('#link-add');
        this.linkList = containerElement.querySelector('#link-list');
        this.linkValidation = containerElement.querySelector('#link-validation');

        this.linkAddButton.addEventListener('click', () => {
            const label = this.linkLabelInput.value;
            const url = this.linkUrlInput.value;
            this.addLink(label, url);
        });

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

        this.linkList.addEventListener('click', (e) => {
            const linkButton = e.target.closest('.link-button');
            const deleteButton = e.target.closest('.link-delete');

            if (linkButton && !deleteButton) {
                const linkId = linkButton.dataset.linkId;
                const link = this.links.find(l => l.id === linkId);
                if (link) {
                    this.openLink(link.url);
                }
            }

            if (deleteButton) {
                const linkItem = deleteButton.closest('.link-item');
                if (linkItem) {
                    const linkId = linkItem.dataset.linkId;
                    this.deleteLink(linkId);
                }
            }
        });

        this.loadLinks();
    },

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

    openLink(url) {
        // Placeholder for task 9.3
    },

    deleteLink(id) {
        // Placeholder for task 9.4
    },

    saveLinks() {
        // Serialize links array to JSON and save to Local Storage
        const success = StorageManager.set('dashboard_links', this.links);
        
        // Handle storage errors gracefully
        if (!success) {
            console.error('Failed to save links to Local Storage');
            // Could show user notification here if needed
        }
    },

    loadLinks() {
        const storedLinks = StorageManager.get('dashboard_links');
        if (storedLinks && Array.isArray(storedLinks)) {
            this.links = storedLinks;
            this.renderLinks();
        } else {
            this.links = [];
        }
    },

    renderLinks() {
        this.linkList.innerHTML = '';
        this.links.forEach(link => {
            this.renderLink(link);
        });
    },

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

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

describe('LinkManagerComponent - Task 9.1: Initialization and State', () => {
    let container;

    beforeEach(() => {
        // Reset component state
        LinkManagerComponent.links = [];
        LinkManagerComponent.containerElement = undefined;
        LinkManagerComponent.linkLabelInput = undefined;
        LinkManagerComponent.linkUrlInput = undefined;
        LinkManagerComponent.linkAddButton = undefined;
        LinkManagerComponent.linkList = undefined;
        LinkManagerComponent.linkValidation = undefined;

        // Create fresh container
        container = createMockContainer();
        document.body.appendChild(container);

        // Reset mocks
        vi.clearAllMocks();
    });

    test('should initialize with empty links array', () => {
        expect(LinkManagerComponent.links).toEqual([]);
    });

    test('should set up DOM references during init', () => {
        LinkManagerComponent.init(container);

        expect(LinkManagerComponent.containerElement).toBe(container);
        expect(LinkManagerComponent.linkLabelInput).toBeTruthy();
        expect(LinkManagerComponent.linkUrlInput).toBeTruthy();
        expect(LinkManagerComponent.linkAddButton).toBeTruthy();
        expect(LinkManagerComponent.linkList).toBeTruthy();
        expect(LinkManagerComponent.linkValidation).toBeTruthy();
    });

    test('should set up event listener for add button', () => {
        const addLinkSpy = vi.spyOn(LinkManagerComponent, 'addLink');
        LinkManagerComponent.init(container);

        const addButton = container.querySelector('#link-add');
        const labelInput = container.querySelector('#link-label-input');
        const urlInput = container.querySelector('#link-url-input');

        labelInput.value = 'GitHub';
        urlInput.value = 'https://github.com';
        addButton.click();

        expect(addLinkSpy).toHaveBeenCalledWith('GitHub', 'https://github.com');
    });

    test('should set up event listener for Enter key on label input', () => {
        const addLinkSpy = vi.spyOn(LinkManagerComponent, 'addLink');
        LinkManagerComponent.init(container);

        const labelInput = container.querySelector('#link-label-input');
        const urlInput = container.querySelector('#link-url-input');

        labelInput.value = 'Google';
        urlInput.value = 'https://google.com';

        const enterEvent = new KeyboardEvent('keypress', { key: 'Enter' });
        labelInput.dispatchEvent(enterEvent);

        expect(addLinkSpy).toHaveBeenCalledWith('Google', 'https://google.com');
    });

    test('should set up event listener for Enter key on URL input', () => {
        const addLinkSpy = vi.spyOn(LinkManagerComponent, 'addLink');
        LinkManagerComponent.init(container);

        const labelInput = container.querySelector('#link-label-input');
        const urlInput = container.querySelector('#link-url-input');

        labelInput.value = 'Twitter';
        urlInput.value = 'https://twitter.com';

        const enterEvent = new KeyboardEvent('keypress', { key: 'Enter' });
        urlInput.dispatchEvent(enterEvent);

        expect(addLinkSpy).toHaveBeenCalledWith('Twitter', 'https://twitter.com');
    });

    test('should use event delegation for link button clicks', () => {
        const openLinkSpy = vi.spyOn(LinkManagerComponent, 'openLink');
        
        // Set up links
        LinkManagerComponent.links = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' }
        ];

        LinkManagerComponent.init(container);

        // Find and click the link button
        const linkButton = container.querySelector('.link-button');
        linkButton.click();

        expect(openLinkSpy).toHaveBeenCalledWith('https://github.com');
    });

    test('should use event delegation for delete button clicks', () => {
        const deleteLinkSpy = vi.spyOn(LinkManagerComponent, 'deleteLink');
        
        // Set up links
        LinkManagerComponent.links = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' }
        ];

        LinkManagerComponent.init(container);

        // Find and click the delete button
        const deleteButton = container.querySelector('.link-delete');
        deleteButton.click();

        expect(deleteLinkSpy).toHaveBeenCalledWith('link-1');
    });
});

describe('LinkManagerComponent - Task 9.1: loadLinks functionality', () => {
    let container;

    beforeEach(() => {
        LinkManagerComponent.links = [];
        container = createMockContainer();
        document.body.appendChild(container);
        vi.clearAllMocks();
    });

    test('should load links from Local Storage on initialization', () => {
        const mockLinks = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' },
            { id: 'link-2', label: 'Google', url: 'https://google.com' }
        ];

        StorageManager.get.mockReturnValue(mockLinks);

        LinkManagerComponent.init(container);

        expect(StorageManager.get).toHaveBeenCalledWith('dashboard_links');
        expect(LinkManagerComponent.links).toEqual(mockLinks);
    });

    test('should initialize with empty array if no stored links', () => {
        StorageManager.get.mockReturnValue(null);

        LinkManagerComponent.init(container);

        expect(LinkManagerComponent.links).toEqual([]);
    });

    test('should initialize with empty array if stored data is not an array', () => {
        StorageManager.get.mockReturnValue({ invalid: 'data' });

        LinkManagerComponent.init(container);

        expect(LinkManagerComponent.links).toEqual([]);
    });

    test('should render links after loading from storage', () => {
        const mockLinks = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' },
            { id: 'link-2', label: 'Google', url: 'https://google.com' }
        ];

        StorageManager.get.mockReturnValue(mockLinks);

        LinkManagerComponent.init(container);

        const linkItems = container.querySelectorAll('.link-item');
        expect(linkItems.length).toBe(2);
        expect(linkItems[0].querySelector('.link-button').textContent.trim()).toBe('GitHub');
        expect(linkItems[1].querySelector('.link-button').textContent.trim()).toBe('Google');
    });

    test('should escape HTML in link labels to prevent XSS', () => {
        const mockLinks = [
            { id: 'link-1', label: '<script>alert("XSS")</script>', url: 'https://example.com' }
        ];

        StorageManager.get.mockReturnValue(mockLinks);

        LinkManagerComponent.init(container);

        const linkButton = container.querySelector('.link-button');
        expect(linkButton.innerHTML).not.toContain('<script>');
        expect(linkButton.innerHTML).toContain('&lt;script&gt;');
    });
});

describe('LinkManagerComponent - Task 9.1: renderLinks and renderLink', () => {
    let container;

    beforeEach(() => {
        LinkManagerComponent.links = [];
        container = createMockContainer();
        document.body.appendChild(container);
        LinkManagerComponent.init(container);
        vi.clearAllMocks();
    });

    test('should render all links to the DOM', () => {
        LinkManagerComponent.links = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' },
            { id: 'link-2', label: 'Google', url: 'https://google.com' },
            { id: 'link-3', label: 'Twitter', url: 'https://twitter.com' }
        ];

        LinkManagerComponent.renderLinks();

        const linkItems = container.querySelectorAll('.link-item');
        expect(linkItems.length).toBe(3);
    });

    test('should clear existing links before rendering', () => {
        // Add some initial links
        LinkManagerComponent.links = [
            { id: 'link-1', label: 'GitHub', url: 'https://github.com' }
        ];
        LinkManagerComponent.renderLinks();

        // Update links and render again
        LinkManagerComponent.links = [
            { id: 'link-2', label: 'Google', url: 'https://google.com' }
        ];
        LinkManagerComponent.renderLinks();

        const linkItems = container.querySelectorAll('.link-item');
        expect(linkItems.length).toBe(1);
        expect(linkItems[0].querySelector('.link-button').textContent.trim()).toBe('Google');
    });

    test('should render link with correct structure', () => {
        const link = { id: 'link-1', label: 'GitHub', url: 'https://github.com' };
        LinkManagerComponent.links = [link];
        LinkManagerComponent.renderLinks();

        const linkItem = container.querySelector('.link-item');
        expect(linkItem.dataset.linkId).toBe('link-1');

        const linkButton = linkItem.querySelector('.link-button');
        expect(linkButton).toBeTruthy();
        expect(linkButton.dataset.linkId).toBe('link-1');
        expect(linkButton.textContent.trim()).toBe('GitHub');

        const deleteButton = linkItem.querySelector('.link-delete');
        expect(deleteButton).toBeTruthy();
    });

    test('should handle empty links array', () => {
        LinkManagerComponent.links = [];
        LinkManagerComponent.renderLinks();

        const linkItems = container.querySelectorAll('.link-item');
        expect(linkItems.length).toBe(0);
    });
});

describe('LinkManagerComponent - Task 9.2: addLink functionality', () => {
    let container;

    beforeEach(() => {
        LinkManagerComponent.links = [];
        container = createMockContainer();
        document.body.appendChild(container);
        LinkManagerComponent.init(container);
        vi.clearAllMocks();
    });

    test('should add link with valid label and URL', () => {
        const saveLinksSpy = vi.spyOn(LinkManagerComponent, 'saveLinks');
        
        LinkManagerComponent.addLink('GitHub', 'https://github.com');

        expect(LinkManagerComponent.links.length).toBe(1);
        expect(LinkManagerComponent.links[0].label).toBe('GitHub');
        expect(LinkManagerComponent.links[0].url).toBe('https://github.com');
        expect(LinkManagerComponent.links[0].id).toBeTruthy();
        expect(saveLinksSpy).toHaveBeenCalled();
    });

    test('should trim label and URL before validation', () => {
        LinkManagerComponent.addLink('  GitHub  ', '  https://github.com  ');

        expect(LinkManagerComponent.links.length).toBe(1);
        expect(LinkManagerComponent.links[0].label).toBe('GitHub');
        expect(LinkManagerComponent.links[0].url).toBe('https://github.com');
    });

    test('should reject empty label', () => {
        LinkManagerComponent.addLink('', 'https://github.com');

        expect(LinkManagerComponent.links.length).toBe(0);
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('block');
    });

    test('should reject whitespace-only label', () => {
        LinkManagerComponent.addLink('   ', 'https://github.com');

        expect(LinkManagerComponent.links.length).toBe(0);
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('block');
    });

    test('should reject empty URL', () => {
        LinkManagerComponent.addLink('GitHub', '');

        expect(LinkManagerComponent.links.length).toBe(0);
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('block');
    });

    test('should reject whitespace-only URL', () => {
        LinkManagerComponent.addLink('GitHub', '   ');

        expect(LinkManagerComponent.links.length).toBe(0);
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('block');
    });

    test('should reject when both label and URL are empty', () => {
        LinkManagerComponent.addLink('', '');

        expect(LinkManagerComponent.links.length).toBe(0);
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('block');
    });

    test('should normalize URL by prepending https:// when no protocol', () => {
        LinkManagerComponent.addLink('GitHub', 'github.com');

        expect(LinkManagerComponent.links.length).toBe(1);
        expect(LinkManagerComponent.links[0].url).toBe('https://github.com');
    });

    test('should not modify URL with http:// protocol', () => {
        LinkManagerComponent.addLink('Example', 'http://example.com');

        expect(LinkManagerComponent.links.length).toBe(1);
        expect(LinkManagerComponent.links[0].url).toBe('http://example.com');
    });

    test('should not modify URL with https:// protocol', () => {
        LinkManagerComponent.addLink('Example', 'https://example.com');

        expect(LinkManagerComponent.links.length).toBe(1);
        expect(LinkManagerComponent.links[0].url).toBe('https://example.com');
    });

    test('should handle case-insensitive protocol detection', () => {
        LinkManagerComponent.addLink('Example1', 'HTTP://example.com');
        LinkManagerComponent.addLink('Example2', 'HTTPS://example.com');

        expect(LinkManagerComponent.links[0].url).toBe('HTTP://example.com');
        expect(LinkManagerComponent.links[1].url).toBe('HTTPS://example.com');
    });

    test('should generate unique IDs for each link', () => {
        LinkManagerComponent.addLink('GitHub', 'https://github.com');
        LinkManagerComponent.addLink('Google', 'https://google.com');

        expect(LinkManagerComponent.links[0].id).not.toBe(LinkManagerComponent.links[1].id);
    });

    test('should update DOM by calling renderLink', () => {
        LinkManagerComponent.addLink('GitHub', 'https://github.com');

        const linkItems = container.querySelectorAll('.link-item');
        expect(linkItems.length).toBe(1);
        expect(linkItems[0].querySelector('.link-button').textContent.trim()).toBe('GitHub');
    });

    test('should call saveLinks after adding link', () => {
        const saveLinksSpy = vi.spyOn(LinkManagerComponent, 'saveLinks');
        
        LinkManagerComponent.addLink('GitHub', 'https://github.com');

        expect(saveLinksSpy).toHaveBeenCalledTimes(1);
    });

    test('should clear input fields after successful addition', () => {
        LinkManagerComponent.linkLabelInput.value = 'GitHub';
        LinkManagerComponent.linkUrlInput.value = 'https://github.com';

        LinkManagerComponent.addLink('GitHub', 'https://github.com');

        expect(LinkManagerComponent.linkLabelInput.value).toBe('');
        expect(LinkManagerComponent.linkUrlInput.value).toBe('');
    });

    test('should clear validation message on successful addition', () => {
        // First, trigger a validation error
        LinkManagerComponent.addLink('', '');
        expect(LinkManagerComponent.linkValidation.textContent).toBe('Both label and URL are required');

        // Then add a valid link
        LinkManagerComponent.addLink('GitHub', 'https://github.com');

        expect(LinkManagerComponent.linkValidation.textContent).toBe('');
        expect(LinkManagerComponent.linkValidation.style.display).toBe('none');
    });

    test('should not clear input fields when validation fails', () => {
        LinkManagerComponent.linkLabelInput.value = '';
        LinkManagerComponent.linkUrlInput.value = 'https://github.com';

        LinkManagerComponent.addLink('', 'https://github.com');

        // Input fields should remain unchanged
        expect(LinkManagerComponent.linkUrlInput.value).toBe('https://github.com');
    });

    test('should add multiple links successfully', () => {
        LinkManagerComponent.addLink('GitHub', 'https://github.com');
        LinkManagerComponent.addLink('Google', 'https://google.com');
        LinkManagerComponent.addLink('Twitter', 'twitter.com');

        expect(LinkManagerComponent.links.length).toBe(3);
        expect(LinkManagerComponent.links[0].label).toBe('GitHub');
        expect(LinkManagerComponent.links[1].label).toBe('Google');
        expect(LinkManagerComponent.links[2].label).toBe('Twitter');
        expect(LinkManagerComponent.links[2].url).toBe('https://twitter.com');
    });
});
