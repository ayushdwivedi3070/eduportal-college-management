const { app, BrowserWindow, shell } = require('electron');

const APP_URL = process.env.EDUPORTAL_URL || 'https://eduportal-college-management.onrender.com';

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    title: 'EduPortal — College Management System',
    backgroundColor: '#0b0e12',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open external links (WhatsApp, PDFs, etc.) in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(APP_URL)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-fail-load', (_event, _code, desc) => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>EduPortal — Offline</title>
          <style>
            body {
              margin: 0;
              min-height: 100vh;
              display: grid;
              place-items: center;
              background: #0b0e12;
              color: #f1f4f8;
              font-family: system-ui, -apple-system, sans-serif;
              text-align: center;
              padding: 24px;
            }
            .box { max-width: 420px; }
            h1 { font-size: 20px; margin: 0 0 8px; }
            p { font-size: 14px; color: #94a0ad; margin: 0 0 20px; line-height: 1.5; }
            button {
              background: #05825b;
              color: #fff;
              border: 0;
              padding: 10px 20px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 600;
              cursor: pointer;
            }
            button:hover { background: #046849; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>Unable to connect to EduPortal</h1>
            <p>Check your internet connection or wait a few seconds for the server to wake up (${desc}).</p>
            <button onclick="location.href='${APP_URL}'">Retry Connection</button>
          </div>
        </body>
      </html>
    `;
    mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  });

  mainWindow.loadURL(APP_URL);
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
