import { describe, it, expect } from 'vitest';
import { AIService } from '../../src/services/aiService';

describe('AIService', () => {
  const aiService = new AIService();

  it('should throw an error if question is empty', async () => {
    await expect(aiService.generateAnswer('')).rejects.toThrow('Question cannot be empty');
    await expect(aiService.generateAnswer('   ')).rejects.toThrow('Question cannot be empty');
  });

  it('should generate structured answer for Big O question', async () => {
    const response = await aiService.generateAnswer('Explain Big O notation with a simple example.');

    expect(response).toBeDefined();
    expect(response.question).toContain('Big O notation');
    expect(response.answerSummary).toBeDefined();
    expect(response.bulletPoints.length).toBeGreaterThan(0);
    expect(response.codeSnippet).toBeDefined();
    expect(response.codeSnippet?.language).toBe('java');
  });

  it('should generate answer with candidate resume context incorporated', async () => {
    const resumeContext = 'Built high-concurrency payment gateway handling 10k TPS.';
    const response = await aiService.generateAnswer(
      'Describe a challenging project you built.',
      resumeContext
    );

    expect(response).toBeDefined();
    expect(response.answerSummary).toBeDefined();
    expect(response.bulletPoints.length).toBeGreaterThan(0);
  });

  it('should throw error when screen image data URL is missing for coding problem solver', async () => {
    await expect(aiService.solveCodingProblem('')).rejects.toThrow('Image data URL required');
  });

  it('should generate structured coding solution for valid image data URL', async () => {
    const mockImage = 'data:image/png;base64,mockImageData';
    const response = await aiService.solveCodingProblem(mockImage);

    expect(response).toBeDefined();
    expect(response.problemTitle).toBeDefined();
    expect(response.keySteps.length).toBeGreaterThan(0);
    expect(response.timeComplexity).toBeDefined();
    expect(response.spaceComplexity).toBeDefined();
    expect(response.code).toBeDefined();
  });
});
