import { app, BrowserWindow, globalShortcut, ipcMain, desktopCapturer, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import pdfParse from 'pdf-parse';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 680,
    height: 600,
    minWidth: 500,
    minHeight: 120,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
  });

  // Enable Screen Share Invisibility (Stealth Mode)
  // Prevents screen recording tools, Zoom, Teams, Google Meet from seeing the overlay window
  if (process.platform === 'darwin' || process.platform === 'win32') {
    mainWindow.setContentProtection(true);
  }

  // Set high window level for floating behavior
  mainWindow.setAlwaysOnTop(true, 'floating');

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // Register Global Hotkeys
  // Cmd+Enter (Super+Enter) -> Trigger Answer
  globalShortcut.register('CommandOrControl+Return', () => {
    if (mainWindow) {
      mainWindow.webContents.send('global-shortcut', 'answer');
    }
  });

  // Cmd+Shift+S -> Trigger Screenshot Coding Solver
  globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (mainWindow) {
      mainWindow.webContents.send('global-shortcut', 'screenshot');
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// --- IPC Handlers ---

// Handle screen capture for OCR/Vision coding solver
ipcMain.handle('capture-screen', async () => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['screen', 'window'],
      thumbnailSize: { width: 1920, height: 1080 }
    });

    if (sources.length > 0) {
      const primarySource = sources[0];
      return primarySource.thumbnail.toDataURL();
    }
    throw new Error('No screen source found');
  } catch (err: any) {
    console.error('Screen capture error:', err);
    return null;
  }
});

// Handle resume file picker & text parsing
ipcMain.handle('select-and-parse-resume', async () => {
  try {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'txt', 'md'] }
      ]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, error: 'User canceled file selection' };
    }

    const filePath = result.filePaths[0];
    const fileName = path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();

    let extractedText = '';

    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    } else {
      extractedText = fs.readFileSync(filePath, 'utf-8');
    }

    return {
      success: true,
      fileName,
      text: extractedText.trim()
    };
  } catch (err: any) {
    console.error('Resume parsing error:', err);
    return { success: false, error: err.message || 'Failed to parse resume file' };
  }
});

// Handle Window resizing / visibility toggle
ipcMain.handle('resize-window', async (_event, { height }: { height: number }) => {
  if (mainWindow) {
    const [width] = mainWindow.getSize();
    mainWindow.setSize(width, Math.min(height, 800), true);
  }
});
