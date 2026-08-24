export class AudioService {
  private isListening: boolean = false;
  private transcript: string = '';
  private listeners: Array<(state: { isListening: boolean; transcript: string }) => void> = [];
  private recognition: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          this.transcript = currentTranscript;
          this.notifyListeners();
        };

        this.recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
        };
      }
    }
  }

  toggleListening(): boolean {
    this.isListening = !this.isListening;
    
    if (this.recognition) {
      try {
        if (this.isListening) {
          this.recognition.start();
        } else {
          this.recognition.stop();
        }
      } catch (err) {
        console.warn('Error starting/stopping speech recognition:', err);
      }
    }

    // Default mock behavior for testing / environment without mic permission
    if (this.isListening && !this.transcript) {
      this.transcript = "Explain Big O notation with a simple example.";
    }

    this.notifyListeners();
    return this.isListening;
  }

  getIsListening(): boolean {
    return this.isListening;
  }

  getTranscript(): string {
    return this.transcript || "Explain Big O notation with a simple example.";
  }

  setTranscript(text: string) {
    this.transcript = text;
    this.notifyListeners();
  }

  subscribe(listener: (state: { isListening: boolean; transcript: string }) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l({ isListening: this.isListening, transcript: this.transcript }));
  }
}

export const audioService = new AudioService();
