// Snapshot for Windows: a see-through window that prints your receipt over your desktop.
// Clicks go through to whatever is behind it, except where there is paper.
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  ipcMain,
  nativeImage,
  net,
  protocol,
  screen,
  shell,
} = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DIST = path.join(__dirname, '..', 'dist');
const HOME = 'app://snapshot/index.html';

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

let win = null;
let tray = null;

function serveApp(request) {
  const file = path.normalize(path.join(DIST, decodeURIComponent(new URL(request.url).pathname)));
  if (!file.startsWith(DIST + path.sep)) return new Response('Not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString());
}

function openLink(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

/** Fill the screen the mouse is on, leaving the taskbar alone. */
function placeWindow() {
  win.setBounds(screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea);
}

function createWindow() {
  win = new BrowserWindow({
    ...screen.getPrimaryDisplay().workArea,
    title: 'Snapshot',
    icon: path.join(__dirname, 'icon.png'),
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.setIgnoreMouseEvents(true, { forward: true });
  win.webContents.setWindowOpenHandler(({ url }) => {
    openLink(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== HOME) event.preventDefault();
  });
  win.once('ready-to-show', () => {
    placeWindow();
    win.show();
  });
  win.on('closed', () => (win = null));
  win.loadURL(HOME);
}

function showReceipt() {
  if (!win) return createWindow();
  if (win.isMinimized()) win.restore();
  placeWindow();
  win.show();
  win.focus();
  win.webContents.send('show');
}

function createTray() {
  tray = new Tray(
    nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 }),
  );
  tray.setToolTip('Snapshot');
  tray.on('click', showReceipt);
  const refreshMenu = () =>
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: "Show today's receipt", click: showReceipt },
        {
          label: 'Open when I sign in',
          type: 'checkbox',
          checked: app.getLoginItemSettings().openAtLogin,
          enabled: app.isPackaged,
          click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
        },
        { type: 'separator' },
        { label: 'Quit Snapshot', click: () => app.quit() },
      ]),
    );
  refreshMenu();
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', showReceipt);
  app.whenReady().then(() => {
    app.setAppUserModelId('com.qafa17.snapshot');
    Menu.setApplicationMenu(null);
    protocol.handle('app', serveApp);
    ipcMain.on('over-paper', (_event, over) => win?.setIgnoreMouseEvents(!over, { forward: true }));
    ipcMain.on('hide', () => win?.hide());
    createWindow();
    createTray();
  });
  // Putting the receipt away keeps Snapshot in the tray. Quit from there.
  app.on('window-all-closed', () => {});
}
