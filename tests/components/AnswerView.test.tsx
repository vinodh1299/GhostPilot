import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnswerView } from '../../src/components/AnswerView';
import { AnswerResponse } from '../../src/types';

describe('AnswerView Component', () => {
  const mockAnswerData: AnswerResponse = {
    question: 'Explain Big O notation with a simple example.',
    answerSummary: 'Big O describes how runtime grows as input size increases.',
    bulletPoints: [
      'It measures algorithm scalability and efficiency.',
      'O(1) is constant time while O(N) is linear time.'
    ],
    codeSnippet: {
      language: 'java',
      code: 'int getFirst(int[] arr) { return arr[0]; }'
    },
    timestamp: '10:00 AM'
  };

  it('renders question, summary, bullet points, and code snippet correctly', () => {
    render(<AnswerView data={mockAnswerData} />);

    expect(screen.getByText('Explain Big O notation with a simple example.')).toBeInTheDocument();
    expect(screen.getByText('Big O describes how runtime grows as input size increases.')).toBeInTheDocument();
    expect(screen.getByText('It measures algorithm scalability and efficiency.')).toBeInTheDocument();
    expect(screen.getByText('int getFirst(int[] arr) { return arr[0]; }')).toBeInTheDocument();
  });
});
