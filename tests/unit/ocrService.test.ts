import { describe, it, expect } from 'vitest';
import { OCRService } from '../../src/services/ocrService';

describe('OCRService', () => {
  const ocrService = new OCRService();

  it('should return screenshot data URL when captureScreen is called', async () => {
    const dataUrl = await ocrService.captureScreen();
    expect(dataUrl).toBeDefined();
    expect(typeof dataUrl).toBe('string');
    expect(dataUrl.startsWith('data:image/')).toBe(true);
  });
});
