import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Global mocks for window.api (Electron ContextBridge)
Object.defineProperty(window, 'api', {
  value: {
    send: vi.fn(),
    on: vi.fn(),
    invoke: vi.fn(),
    captureScreen: vi.fn().mockResolvedValue('data:image/png;base64,mockScreenshotData'),
    selectAndParseResume: vi.fn().mockResolvedValue({ success: true, fileName: 'MY_RESUME.pdf', text: 'Mock resume text context' }),
    resizeWindow: vi.fn().mockResolvedValue(undefined),
    onGlobalShortcut: vi.fn().mockReturnValue(() => {})
  },
  writable: true
});
