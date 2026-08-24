import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  captureScreen: () => ipcRenderer.invoke('capture-screen'),
  selectAndParseResume: () => ipcRenderer.invoke('select-and-parse-resume'),
  resizeWindow: (height: number) => ipcRenderer.invoke('resize-window', { height }),
  onGlobalShortcut: (callback: (shortcut: 'answer' | 'screenshot') => void) => {
    const handler = (_event: any, shortcut: 'answer' | 'screenshot') => callback(shortcut);
    ipcRenderer.on('global-shortcut', handler);
    return () => {
      ipcRenderer.removeListener('global-shortcut', handler);
    };
  }
});
