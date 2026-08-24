import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeaderBar } from '../../src/components/HeaderBar';

describe('HeaderBar Component', () => {
  const mockProps = {
    isListening: false,
    onToggleAudio: vi.fn(),
    onTriggerAnswer: vi.fn(),
    onTriggerScreenshot: vi.fn(),
    onOpenSettings: vi.fn(),
    onClear: vi.fn(),
    isLoading: false,
  };

  it('renders GhostPilot AI logo badge and buttons correctly', () => {
    render(<HeaderBar {...mockProps} />);

    expect(screen.getByText('GhostPilot AI')).toBeInTheDocument();
    expect(screen.getByText('Answer')).toBeInTheDocument();
    expect(screen.getByText('Screenshot')).toBeInTheDocument();
  });

  it('calls onToggleAudio when mic toggle button is clicked', () => {
    render(<HeaderBar {...mockProps} />);

    const micButton = screen.getByText('Audio Off').closest('button');
    expect(micButton).not.toBeNull();
    fireEvent.click(micButton!);

    expect(mockProps.onToggleAudio).toHaveBeenCalledTimes(1);
  });

  it('displays Listening... indicator when isListening is true', () => {
    render(<HeaderBar {...mockProps} isListening={true} />);

    expect(screen.getByText('Listening...')).toBeInTheDocument();
  });

  it('triggers Answer and Screenshot callbacks on button click', () => {
    render(<HeaderBar {...mockProps} />);

    const answerButton = screen.getByText('Answer').closest('button');
    const screenshotButton = screen.getByText('Screenshot').closest('button');

    fireEvent.click(answerButton!);
    expect(mockProps.onTriggerAnswer).toHaveBeenCalledTimes(1);

    fireEvent.click(screenshotButton!);
    expect(mockProps.onTriggerScreenshot).toHaveBeenCalledTimes(1);
  });
});
