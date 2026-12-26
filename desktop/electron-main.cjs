'use strict';

// Contenedor nativo de escritorio (Windows Store MSIX/Appx, macOS DMG, Linux AppImage/DEB)
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('node:path');

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 480,
    minHeight: 600,
    backgroundColor: '#081322',
    title: 'k-LocokaPe ko Rally · Probá cómo conduce tu ídolo',
    icon: path.join(__dirname, '..', 'web', 'via512.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false
    }
  });

  win.loadFile(path.join(__dirname, '..', 'web', 'index.html'));

  // Tecla F11 o Alt+Enter para pantalla completa en PC/Mac/Linux
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  // Abrir enlaces externos (políticas o compartir) en el navegador del sistema
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
