export class OCRService {
  async captureScreen(): Promise<string> {
    if (window.api && typeof window.api.captureScreen === 'function') {
      const dataUrl = await window.api.captureScreen();
      if (dataUrl) return dataUrl;
    }

    // Fallback pixel matrix placeholder data URL for testing/web mode
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  }
}

export const ocrService = new OCRService();
