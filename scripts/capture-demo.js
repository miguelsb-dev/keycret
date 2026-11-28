const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");

const outDir = path.join(__dirname, "..", "docs", "screenshots");

const demoRender = `
(() => {
  document.body.classList.add("is-desktop");
  const tb = document.getElementById("titlebar");
  if (tb) tb.hidden = false;

  const demo = [
    { title: "DB ConvoK Supabase", username: "demo.user", password: "••••••••••••", url: "https://example.com" },
    { title: "GAME", username: "player@example.com", password: "••••••••••••", url: "" },
    { title: "GitHub", username: "dev@example.com", password: "••••••••••••", url: "https://github.com" },
    { title: "GOOGLE", username: "cuenta1@example.com", password: "••••••••••••", url: "https://accounts.google.com" },
    { title: "GOOGLE", username: "cuenta2@example.com", password: "••••••••••••", url: "https://accounts.google.com" },
    { title: "WiFi", username: "home-network", password: "••••••••••••", url: "" },
  ];

  const list = document.getElementById("entry-list");
  const empty = document.getElementById("empty-state");
  empty.hidden = true;
  list.innerHTML = "";

  const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5c-5.5 0-9.5 4.5-10.8 6.2a1.2 1.2 0 0 0 0 1.6C2.5 14.5 6.5 19 12 19s9.5-4.5 10.8-6.2a1.2 1.2 0 0 0 0-1.6C21.5 9.5 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7a4.5 4.5 0 0 1 0 9.5zM12 9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>';

  for (const entry of demo) {
    const li = document.createElement("li");
    li.className = "entry";
    const title = document.createElement("h3");
    title.className = "entry-title";
    title.textContent = entry.title;
    const metaRow = document.createElement("div");
    metaRow.className = "entry-meta-row";
    const meta = document.createElement("p");
    meta.className = "entry-meta";
    meta.textContent = entry.username;
    const passRow = document.createElement("div");
    passRow.className = "entry-pass-row";
    const passValue = document.createElement("span");
    passValue.className = "entry-pass is-hidden";
    passValue.textContent = entry.password;
    const eyeBtn = document.createElement("button");
    eyeBtn.type = "button";
    eyeBtn.className = "btn-eye";
    eyeBtn.innerHTML = EYE;
    passRow.append(passValue, eyeBtn);
    metaRow.append(meta, passRow);
    const actions = document.createElement("div");
    actions.className = "entry-actions";
    for (const label of ["Copiar user", "Copiar pass", "Editar"].concat(entry.url ? ["Abrir"] : [])) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-ghost btn-sm";
      b.textContent = label;
      actions.append(b);
    }
    li.append(title, metaRow, actions);
    list.append(li);
  }
})()
`;

app.whenReady().then(async () => {
  fs.mkdirSync(outDir, { recursive: true });

  const win = new BrowserWindow({
    width: 1024,
    height: 720,
    show: true,
    frame: false,
    backgroundColor: "#0a0a0a",
    webPreferences: {
      preload: path.join(__dirname, "..", "electron", "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      offscreen: false,
    },
  });

  win.setMenuBarVisibility(false);
  await win.loadFile(path.join(__dirname, "..", "index.html"));
  await new Promise((r) => setTimeout(r, 1200));

  await win.webContents.executeJavaScript(`
    document.body.classList.add("is-desktop");
    const tb = document.getElementById("titlebar");
    if (tb) tb.hidden = false;
    document.getElementById("view-app").hidden = true;
    document.getElementById("view-lock").hidden = false;
    document.getElementById("input-master").value = "";
  `);
  await new Promise((r) => setTimeout(r, 500));
  fs.writeFileSync(path.join(outDir, "01-login.png"), (await win.capturePage()).toPNG());

  await win.webContents.executeJavaScript(`
    document.getElementById("view-lock").hidden = true;
    document.getElementById("view-app").hidden = false;
  `);
  await win.webContents.executeJavaScript(demoRender);
  await new Promise((r) => setTimeout(r, 800));
  fs.writeFileSync(path.join(outDir, "02-vault.png"), (await win.capturePage()).toPNG());

  console.log("screenshots ok");
  win.destroy();
  app.quit();
});

app.on("window-all-closed", () => app.quit());
