const { app, BrowserWindow, Menu, shell } = require("electron");
const path = require("node:path");

const APP_ID = "com.frontiercommand.game";

if (process.platform === "win32") {
  app.setAppUserModelId(APP_ID);
  // Prefer the discrete GPU (e.g. GeForce 940M) for Chromium's compositing.
  // Electron keeps hardware acceleration enabled by default; this hint helps
  // Windows laptops avoid selecting the integrated GPU when both are present.
  app.commandLine.appendSwitch("force_high_performance_gpu");
}

// Keep portable-build saves beside the EXE, so moving the game folder keeps
// the save data with it. Fall back to the normal per-user app-data location.
const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
const saveRoot = portableDir
  ? path.join(portableDir, "FrontierCommandData")
  : path.join(app.getPath("appData"), "FrontierCommandData");
app.setPath("userData", saveRoot);

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: "#0d151c",
    autoHideMenuBar: true,
    title: "Frontier Command｜前線指揮官",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      devTools: false
    }
  });

  // The game is bundled locally. Do not allow navigation away from it.
  win.webContents.on("will-navigate", (event, targetUrl) => {
    if (!targetUrl.startsWith("file://")) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  win.loadFile(path.join(app.getAppPath(), "index.html"));
  win.once("ready-to-show", () => win.show());

  // F11 toggles fullscreen; Ctrl+Shift+F is an alternative shortcut.
  win.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    const key = input.key.toLowerCase();
    if (key === "f11" || (input.control && input.shift && key === "f")) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
