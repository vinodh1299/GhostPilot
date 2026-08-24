import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AudioService } from '../../src/services/audioService';

describe('AudioService', () => {
  let audioService: AudioService;

  beforeEach(() => {
    audioService = new AudioService();
  });

  it('should initialize with listening turned off', () => {
    expect(audioService.getIsListening()).toBe(false);
  });

  it('should toggle listening state on and off', () => {
    const isListeningNow = audioService.toggleListening();
    expect(isListeningNow).toBe(true);
    expect(audioService.getIsListening()).toBe(true);

    const isListeningOff = audioService.toggleListening();
    expect(isListeningOff).toBe(false);
    expect(audioService.getIsListening()).toBe(false);
  });

  it('should notify subscribers when state updates', () => {
    const listener = vi.fn();
    const unsubscribe = audioService.subscribe(listener);

    audioService.toggleListening();

    expect(listener).toHaveBeenCalled();
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ isListening: true }));

    unsubscribe();
  });

  it('should allow setting custom transcript string', () => {
    const customText = 'How does garbage collection work in V8 engine?';
    audioService.setTranscript(customText);

    expect(audioService.getTranscript()).toBe(customText);
  });
});
