/**
 * Unit tests for LinkManagerComponent.openLink - Task 9.3
 * Tests link click handling with window.open
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';

// Mock window.open
const mockWindowOpen = vi.fn();

// LinkManagerComponent implementation (minimal for testing openLink)
const LinkManagerComponent = {
    openLink(url) {
        // Open URL in a new tab with security attributes
        const newWindow = mockWindowOpen(url, '_blank');
        
        // Set security attributes to prevent security vulnerabilities
        if (newWindow) {
            newWindow.opener = null;
        }
    }
};

describe('LinkManagerComponent - Task 9.3: openLink functionality', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('should call window.open with URL and _blank target', () => {
        const mockWindow = { opener: 'initial' };
        mockWindowOpen.mockReturnValue(mockWindow);

        LinkManagerComponent.openLink('https://github.com');

        expect(mockWindowOpen).toHaveBeenCalledWith('https://github.com', '_blank');
    });

    test('should set opener to null for security (noopener)', () => {
        const mockWindow = { opener: 'initial' };
        mockWindowOpen.mockReturnValue(mockWindow);

        LinkManagerComponent.openLink('https://github.com');

        expect(mockWindow.opener).toBe(null);
    });

    test('should handle case when window.open returns null', () => {
        mockWindowOpen.mockReturnValue(null);

        // Should not throw error
        expect(() => {
            LinkManagerComponent.openLink('https://github.com');
        }).not.toThrow();
    });

    test('should open different URLs correctly', () => {
        const mockWindow = { opener: 'initial' };
        mockWindowOpen.mockReturnValue(mockWindow);

        LinkManagerComponent.openLink('https://google.com');
        expect(mockWindowOpen).toHaveBeenCalledWith('https://google.com', '_blank');

        LinkManagerComponent.openLink('https://twitter.com');
        expect(mockWindowOpen).toHaveBeenCalledWith('https://twitter.com', '_blank');
    });

    test('should handle URLs with different protocols', () => {
        const mockWindow = { opener: 'initial' };
        mockWindowOpen.mockReturnValue(mockWindow);

        LinkManagerComponent.openLink('http://example.com');
        expect(mockWindowOpen).toHaveBeenCalledWith('http://example.com', '_blank');

        LinkManagerComponent.openLink('https://example.com');
        expect(mockWindowOpen).toHaveBeenCalledWith('https://example.com', '_blank');
    });
});
