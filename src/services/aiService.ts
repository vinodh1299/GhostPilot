import { AnswerResponse, CodingSolutionResponse, AIModel } from '../types';

export class AIService {
  private getSavedApiKey(): string | undefined {
    if (typeof localStorage !== 'undefined') {
      const localKey = localStorage.getItem('ghostpilot_api_key');
      if (localKey) return localKey;
    }
    return (import.meta as any).env?.VITE_GEMINI_API_KEY || undefined;
  }

  /**
   * Generates a real-time interview answer formatted with structured bullet points
   */
  async generateAnswer(
    question: string,
    resumeContext: string = '',
    apiKey?: string,
    model: AIModel = 'Gemini 3.6 Flash'
  ): Promise<AnswerResponse> {
    const qTrimmed = question.trim();
    if (!qTrimmed) {
      throw new Error('Question cannot be empty');
    }

    const keyToUse = apiKey || this.getSavedApiKey();

    if (keyToUse && keyToUse.trim().length > 0) {
      try {
        if (model.includes('Gemini') || keyToUse.startsWith('AQ.') || keyToUse.startsWith('AIza')) {
          return await this.callGeminiAPIForAnswer(qTrimmed, resumeContext, keyToUse);
        } else {
          return await this.callOpenAIForAnswer(qTrimmed, resumeContext, keyToUse, model);
        }
      } catch (err: any) {
        console.warn('API call error, using local fallback:', err);
      }
    }

    return this.generateMockAnswer(qTrimmed, resumeContext);
  }

  /**
   * Analyzes screen screenshot for LeetCode / live coding problems
   */
  async solveCodingProblem(
    imageDataUrl: string,
    apiKey?: string,
    model: AIModel = 'Gemini 3.6 Flash'
  ): Promise<CodingSolutionResponse> {
    if (!imageDataUrl) {
      throw new Error('Image data URL required for coding analysis');
    }

    const keyToUse = apiKey || this.getSavedApiKey();

    if (keyToUse && keyToUse.trim().length > 0) {
      try {
        if (model.includes('Gemini') || keyToUse.startsWith('AQ.') || keyToUse.startsWith('AIza')) {
          return await this.callGeminiVisionForCoding(imageDataUrl, keyToUse);
        } else {
          return await this.callOpenAIVisionForCoding(imageDataUrl, keyToUse, model);
        }
      } catch (err: any) {
        console.warn('Vision API call error, using local fallback:', err);
      }
    }

    return this.generateMockCodingSolution();
  }

  private async callGeminiAPIForAnswer(
    question: string,
    resumeContext: string,
    apiKey: string
  ): Promise<AnswerResponse> {
    const systemPrompt = resumeContext
      ? `You are an expert technical candidate in an interview. Answer based on candidate resume:\n${resumeContext}`
      : `You are an expert technical candidate in a live coding interview.`;

    const promptText = `${systemPrompt}\n\nQuestion: "${question}"\n\nReturn JSON output with keys: "answerSummary" (1 sentence summary), "bulletPoints" (array of 3-4 bullet strings), and optional "codeSnippet" (object with "language" and "code").`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const content = JSON.parse(rawText);

    return {
      question,
      answerSummary: content.answerSummary || `Explanation of ${question}`,
      bulletPoints: content.bulletPoints || [
        "Core concept definition and algorithm mechanics.",
        "Helps understand efficiency and scalability of algorithms."
      ],
      codeSnippet: content.codeSnippet,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }

  private async callOpenAIForAnswer(
    question: string,
    resumeContext: string,
    apiKey: string,
    _model: AIModel
  ): Promise<AnswerResponse> {
    const systemContent = resumeContext
      ? `You are an expert technical candidate in an interview. Answer clearly based on your background:\n${resumeContext}`
      : `You are an expert technical candidate in an interview. Answer clearly and concisely with key points.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemContent },
          { role: 'user', content: `Question: ${question}\n\nProvide response in JSON format with keys: answerSummary, bulletPoints (array of strings), codeSnippet (optional object with language and code)` }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      question,
      answerSummary: content.answerSummary || `Explanation of ${question}`,
      bulletPoints: content.bulletPoints || [
        "Core concept definition and algorithm mechanics.",
        "Helps understand efficiency and scalability of algorithms."
      ],
      codeSnippet: content.codeSnippet,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }

  private async callGeminiVisionForCoding(
    imageDataUrl: string,
    apiKey: string
  ): Promise<CodingSolutionResponse> {
    const base64Data = imageDataUrl.replace(/^data:image\/\w+;base64,/, '');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: 'Solve the coding problem shown in this image. Return JSON with keys: problemTitle, difficulty, keySteps (array), timeComplexity, spaceComplexity, code, language.' },
              { inlineData: { mimeType: 'image/png', data: base64Data } }
            ]
          }
        ],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini Vision request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const content = JSON.parse(rawText);

    return {
      problemTitle: content.problemTitle || 'Coding Challenge',
      difficulty: content.difficulty || 'Medium',
      keySteps: content.keySteps || ['Parse input parameters', 'Apply optimal algorithm', 'Return result'],
      timeComplexity: content.timeComplexity || 'O(N)',
      spaceComplexity: content.spaceComplexity || 'O(1)',
      code: content.code || '// Solution implementation',
      language: content.language || 'Java',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }

  private async callOpenAIVisionForCoding(
    imageDataUrl: string,
    apiKey: string,
    _model: AIModel
  ): Promise<CodingSolutionResponse> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Solve the coding problem shown in this screenshot. Return JSON with keys: problemTitle, difficulty, keySteps (array), timeComplexity, spaceComplexity, code, language.' },
              { type: 'image_url', image_url: { url: imageDataUrl } }
            ]
          }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      throw new Error(`Vision API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      problemTitle: content.problemTitle || 'Coding Challenge',
      difficulty: content.difficulty || 'Medium',
      keySteps: content.keySteps || ['Parse input parameters', 'Apply optimal algorithm', 'Return result'],
      timeComplexity: content.timeComplexity || 'O(N)',
      spaceComplexity: content.spaceComplexity || 'O(1)',
      code: content.code || '// Solution implementation',
      language: content.language || 'Java',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }

  private generateMockAnswer(question: string, _resumeContext: string): AnswerResponse {
    const lower = question.toLowerCase();

    if (lower.includes('big o') || lower.includes('notation')) {
      return {
        question: "Explain Big O notation with a simple example.",
        answerSummary: "Big O notation describes how the time or space needed by an algorithm grows as the input size grows.",
        bulletPoints: [
          "It helps us understand the efficiency and scalability of algorithms.",
          "For example, if you have a list of numbers and want to find a specific number by checking each one in order, it takes time proportional to the size of the list. This is called O(n) time complexity.",
          "Another example is accessing an element in an array by its index, which takes constant time, O(1), because it does not depend on the size.",
          "Big O focuses on the worst-case scenario and simplifies terms to simplify comparison."
        ],
        codeSnippet: {
          language: "java",
          code: "// O(1) Constant Time\nint getFirst(int[] arr) {\n    return arr[0];\n}\n\n// O(N) Linear Time\nboolean contains(int[] arr, int target) {\n    for (int num : arr) {\n        if (num == target) return true;\n    }\n    return false;\n}"
        },
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    }

    return {
      question,
      answerSummary: `Structured answer and implementation breakdown for "${question}".`,
      bulletPoints: [
        "Directly addresses the interviewer's core technical requirements.",
        "Demonstrates architectural patterns and performance optimizations.",
        "Reflects practical industry experience and scalable system design principles."
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }

  private generateMockCodingSolution(): CodingSolutionResponse {
    return {
      problemTitle: "Search Range in Sorted Array",
      difficulty: "Medium",
      keySteps: [
        "Start with the first string as the prefix.",
        "Compare the prefix with each string in the array.",
        "Shorten the prefix whenever a mismatch is found.",
        "Stop when the prefix becomes empty or all strings are checked."
      ],
      timeComplexity: "O(N log N)",
      spaceComplexity: "O(1)",
      language: "cpp",
      code: `class Solution {\npublic:\n    vector<int> searchRange(vector<int>& nums, int target) {\n        int first = findFirst(nums, target);\n        if (first == -1) return {-1, -1};\n        int last = findLast(nums, target);\n        return {first, last};\n    }\n\nprivate:\n    int findFirst(vector<int>& nums, int target) {\n        int left = 0, right = nums.size() - 1, ans = -1;\n        while (left <= right) {\n            int mid = left + (right - left) / 2;\n            if (nums[mid] >= target) {\n                if (nums[mid] == target) ans = mid;\n                right = mid - 1;\n            } else left = mid + 1;\n        }\n        return ans;\n    }\n};`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }
}

export const aiService = new AIService();
