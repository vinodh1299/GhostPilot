import { describe, it, expect, beforeEach } from 'vitest';
import { ResumeService } from '../../src/services/resumeService';

describe('ResumeService', () => {
  let resumeService: ResumeService;

  beforeEach(() => {
    resumeService = new ResumeService();
  });

  it('should initialize empty', () => {
    expect(resumeService.hasResume()).toBe(false);
    expect(resumeService.getResumeText()).toBe('');
    expect(resumeService.getFileName()).toBeNull();
  });

  it('should store resume text and filename correctly', () => {
    const resumeText = 'Senior Developer with 8 years of React and Python experience.';
    const fileName = 'MY_RESUME.pdf';

    resumeService.setResume(resumeText, fileName);

    expect(resumeService.hasResume()).toBe(true);
    expect(resumeService.getResumeText()).toBe(resumeText);
    expect(resumeService.getFileName()).toBe(fileName);
  });

  it('should return default system prompt when no resume is uploaded', () => {
    const prompt = resumeService.buildSystemPrompt();
    expect(prompt).toContain('You are an expert technical candidate');
    expect(prompt).not.toContain('CANDIDATE BACKGROUND & RESUME CONTEXT');
  });

  it('should append candidate context to system prompt when resume is present', () => {
    const resumeText = 'Backend engineer specialized in microservices, Docker, and Kubernetes.';
    resumeService.setResume(resumeText, 'MY_RESUME.pdf');

    const prompt = resumeService.buildSystemPrompt();
    expect(prompt).toContain('CANDIDATE BACKGROUND & RESUME CONTEXT');
    expect(prompt).toContain(resumeText);
    expect(prompt).toContain('Incorporate relevant experiences');
  });
});
