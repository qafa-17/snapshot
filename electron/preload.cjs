const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('snapshotDesktop', {
  overPaper: (over) => ipcRenderer.send('over-paper', !!over),
  hide: () => ipcRenderer.send('hide'),
  onShow: (run) => ipcRenderer.on('show', () => run()),
});
