export class ResumeService {
  private resumeText: string = '';
  private fileName: string | null = null;

  setResume(text: string, fileName?: string) {
    this.resumeText = text.trim();
    if (fileName) this.fileName = fileName;
  }

  getResumeText(): string {
    return this.resumeText;
  }

  getFileName(): string | null {
    return this.fileName;
  }

  hasResume(): boolean {
    return this.resumeText.length > 0;
  }

  buildSystemPrompt(baseSystemPrompt?: string): string {
    const defaultPrompt = baseSystemPrompt || 
      "You are an expert technical candidate in a live coding or engineering interview. " +
      "Provide direct, highly accurate, concise, and structured answers.";

    if (!this.hasResume()) {
      return defaultPrompt;
    }

    return `${defaultPrompt}\n\n[CANDIDATE BACKGROUND & RESUME CONTEXT]\n${this.resumeText}\n\n` +
      "INSTRUCTIONS: Incorporate relevant experiences, skills, and terminology from the candidate's resume above naturally when answering interview questions.";
  }
}

export const resumeService = new ResumeService();
