# GhostPilot AI 👻✈️

> Real-time AI Assistant & Stealth Interview Copilot with Screen Share Protection.

![GhostPilot AI](https://img.shields.io/badge/Electron-32.0-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2.0-6E9F18?logo=vitest&logoColor=white)

GhostPilot AI is a desktop overlay assistant designed to provide real-time interview answers, speech-to-text question parsing, candidate resume context matching, and screen screenshot coding problem solving—completely invisible during screen sharing.

---

## 🌟 Key Features

- 🛡️ **Stealth Screen Share Protection**: Native OS-level content protection (`setContentProtection(true)`) renders the overlay window **100% invisible** to screen recording and screen-sharing tools (Zoom, Google Meet, Microsoft Teams).
- 🎙️ **Live Audio Listening & Q&A (`Cmd+Enter` / `⌘↵`)**: Transcribes spoken questions in real-time and provides structured, candidate-specific answers with key bullet points and code samples.
- 📸 **Screenshot Coding Solver (`Cmd+Shift+S` / `⌘⇧S`)**: Captures coding problems displayed on screen (LeetCode, HackerRank) and outputs algorithm steps, time/space complexity, and solution code.
- 📄 **Candidate Resume Context Integration**: Upload your resume (`.pdf`, `.txt`, `.md`) or paste text directly to personalize generated answers to your experience.
- 🔑 **Multi-Model Support**: Supports **Google Gemini 3.6 Flash** (Free API Tier), OpenAI GPT-4o / GPT-4o-mini, and Gemini 1.5 Pro.

---

## 🚀 Quick Start

### 1. Installation

```bash
# Clone repository
git clone https://github.com/vinodh1299/GhostPilot.git
cd GhostPilot

# Install dependencies
npm install
```

### 2. Environment Setup

Create a `.env.local` file in the project root:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run Development Mode

```bash
npm run dev
```

### 4. Run Automated Tests & Type Check

```bash
# Run unit & component tests
npm test

# Run TypeScript type check
npm run typecheck
```

---

## 🛠️ Tech Stack

- **Desktop Runtime**: Electron 32
- **Frontend UI**: React 18, Tailwind CSS, Lucide Icons
- **Language**: TypeScript 5.5
- **AI Integrations**: Google Gemini API, OpenAI API
- **Testing**: Vitest, React Testing Library, `@testing-library/jest-dom`
- **Build System**: Vite

---

## 📜 License

MIT License © 2026 GhostPilot AI
