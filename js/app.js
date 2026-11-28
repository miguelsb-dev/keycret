(() => {
  const {
    MASTER_PASSWORD,
    unlockVault,
    persistEntries,
    createEntry,
    generatePassword,
    loadVaultBlob,
    saveVaultBlob,
  } = window.KeycretVault;

  let vaultKey = null;
  let vaultSalt = null;
  let entries = [];
  let editingId = null;
  let genMode = "standalone";
  let toastTimer = 0;

  const $ = (id) => document.getElementById(id);

  const viewLock = $("view-lock");
  const viewApp = $("view-app");
  const formUnlock = $("form-unlock");
  const inputMaster = $("input-master");
  const lockError = $("lock-error");
  const inputSearch = $("input-search");
  const entryList = $("entry-list");
  const emptyState = $("empty-state");
  const dialogEntry = $("dialog-entry");
  const dialogGenerate = $("dialog-generate");
  const formEntry = $("form-entry");
  const entryDialogTitle = $("entry-dialog-title");
  const btnDeleteEntry = $("btn-delete-entry");
  const genOutput = $("gen-output");
  const genLength = $("gen-length");
  const genLenLabel = $("gen-len-label");
  const fileImport = $("file-import");
  const toastEl = $("toast");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copiado al portapapeles");
    } catch {
      showToast("No se pudo copiar");
    }
  }

  function showApp() {
    viewLock.hidden = true;
    viewApp.hidden = false;
    inputSearch.value = "";
    renderList();
  }

  function showLock() {
    vaultKey = null;
    vaultSalt = null;
    entries = [];
    editingId = null;
    viewApp.hidden = true;
    viewLock.hidden = false;
    lockError.hidden = true;
    inputMaster.value = "";
    formEntry.reset();
    dialogEntry.close();
    dialogGenerate.close();
    queueMicrotask(() => inputMaster.focus());
  }

  function filteredEntries() {
    const q = inputSearch.value.trim().toLowerCase();
    const sorted = entries.slice().sort((a, b) => a.title.localeCompare(b.title, "es"));
    if (!q) return sorted;
    return sorted.filter((e) =>
      [e.title, e.username, e.url, e.notes].join(" ").toLowerCase().includes(q)
    );
  }

  function renderList() {
    const list = filteredEntries();
    entryList.innerHTML = "";
    emptyState.hidden = entries.length > 0;

    for (const entry of list) {
      const li = document.createElement("li");
      li.className = "entry";

      const title = document.createElement("h3");
      title.className = "entry-title";
      title.textContent = entry.title;

      const metaRow = document.createElement("div");
      metaRow.className = "entry-meta-row";

      const meta = document.createElement("p");
      meta.className = "entry-meta";
      meta.textContent = entry.username || entry.url || "Sin usuario";

      const passRow = document.createElement("div");
      passRow.className = "entry-pass-row";

      const passValue = document.createElement("span");
      passValue.className = "entry-pass is-hidden";
      passValue.textContent = entry.password || "—";

      const EYE_OPEN =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5c-5.5 0-9.5 4.5-10.8 6.2a1.2 1.2 0 0 0 0 1.6C2.5 14.5 6.5 19 12 19s9.5-4.5 10.8-6.2a1.2 1.2 0 0 0 0-1.6C21.5 9.5 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7a4.5 4.5 0 0 1 0 9.5zM12 9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>';
      const EYE_SHUT =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.3 2.2 2.2 3.3l3.1 3.1C3.4 8 1.8 10 1.2 10.8a1.2 1.2 0 0 0 0 1.6C2.5 14.1 6.5 19 12 19c2 0 3.8-.6 5.3-1.5l3.4 3.4 1.1-1.1L3.3 2.2zm5.4 8.5 1.6 1.6A2.5 2.5 0 0 1 9.5 12a2.5 2.5 0 0 1 2.5-2.5c.3 0 .5 0 .7.1zm3.3 6.8c-4.3 0-7.6-3.3-9-5.1.6-.8 1.7-2 3.2-3l1.7 1.7A4.5 4.5 0 0 0 12 16.5c.7 0 1.3-.2 1.9-.4l1.5 1.5c-1 .4-2.1.6-3.4.6zm9.8-5.3c-.4.5-1 1.2-1.8 2l-4.4-4.4A4.5 4.5 0 0 0 12 7.5c-.5 0-1 .1-1.5.2L8.7 6C9.7 5.5 10.8 5.2 12 5.2c5.5 0 9.5 4.5 10.8 6.2a1.2 1.2 0 0 1 0 1.6z"/></svg>';

      const eyeBtn = document.createElement("button");
      eyeBtn.type = "button";
      eyeBtn.className = "btn-eye";
      eyeBtn.title = "Mostrar contraseña";
      eyeBtn.setAttribute("aria-label", "Mostrar contraseña");
      eyeBtn.innerHTML = EYE_OPEN;

      eyeBtn.addEventListener("click", () => {
        const visible = !passValue.classList.contains("is-hidden");
        if (visible) {
          passValue.classList.add("is-hidden");
          eyeBtn.innerHTML = EYE_OPEN;
          eyeBtn.title = "Mostrar contraseña";
        } else {
          passValue.classList.remove("is-hidden");
          eyeBtn.innerHTML = EYE_SHUT;
          eyeBtn.title = "Ocultar contraseña";
        }
        eyeBtn.setAttribute("aria-label", eyeBtn.title);
      });

      passRow.append(passValue, eyeBtn);
      metaRow.append(meta, passRow);

      const actions = document.createElement("div");
      actions.className = "entry-actions";

      const mkBtn = (label, handler) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn-ghost btn-sm";
        b.textContent = label;
        b.addEventListener("click", handler);
        return b;
      };

      actions.append(
        mkBtn("Copiar user", () => copyText(entry.username || "")),
        mkBtn("Copiar pass", () => copyText(entry.password || "")),
        mkBtn("Editar", () => openEntryDialog(entry.id))
      );

      if (entry.url) {
        actions.append(
          mkBtn("Abrir", () => {
            try {
              const u = new URL(entry.url);
              if (u.protocol === "http:" || u.protocol === "https:") {
                window.open(u.href, "_blank", "noopener,noreferrer");
              }
            } catch {
              showToast("URL no válida");
            }
          })
        );
      }

      li.append(title, metaRow, actions);
      entryList.append(li);
    }
  }

  async function saveAll() {
    if (!vaultKey || !vaultSalt) return;
    await persistEntries(vaultKey, vaultSalt, entries);
  }

  function openEntryDialog(id) {
    editingId = id || null;
    const entry = id ? entries.find((e) => e.id === id) : null;
    entryDialogTitle.textContent = entry ? "Editar entrada" : "Nueva entrada";
    btnDeleteEntry.hidden = !entry;
    $("entry-title").value = entry ? entry.title : "";
    $("entry-username").value = entry ? entry.username : "";
    $("entry-password").value = entry ? entry.password : "";
    $("entry-password").type = "password";
    $("btn-toggle-pass").textContent = "Ver";
    $("entry-url").value = entry ? entry.url : "";
    $("entry-notes").value = entry ? entry.notes : "";
    dialogEntry.showModal();
    $("entry-title").focus();
  }

  function readGenOpts() {
    return {
      upper: $("gen-upper").checked,
      lower: $("gen-lower").checked,
      digits: $("gen-digits").checked,
      symbols: $("gen-symbols").checked,
    };
  }

  function refreshGenerated() {
    const len = Number(genLength.value);
    genLenLabel.textContent = String(len);
    genOutput.textContent = generatePassword(len, readGenOpts());
  }

  function openGenerator(mode) {
    genMode = mode;
    refreshGenerated();
    dialogGenerate.showModal();
  }

  formUnlock.addEventListener("submit", async (e) => {
    e.preventDefault();
    lockError.hidden = true;
    try {
      const session = await unlockVault(inputMaster.value);
      vaultKey = session.key;
      vaultSalt = session.salt;
      entries = session.entries;
      showApp();
    } catch {
      lockError.hidden = false;
      inputMaster.select();
    }
  });

  $("btn-lock").addEventListener("click", showLock);
  $("btn-add").addEventListener("click", () => openEntryDialog());
  $("btn-add-empty").addEventListener("click", () => openEntryDialog());
  $("btn-generate").addEventListener("click", () => openGenerator("standalone"));
  inputSearch.addEventListener("input", renderList);

  formEntry.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      title: $("entry-title").value,
      username: $("entry-username").value,
      password: $("entry-password").value,
      url: $("entry-url").value,
      notes: $("entry-notes").value,
    };

    if (!payload.title.trim() || !payload.password) return;

    if (editingId) {
      const idx = entries.findIndex((x) => x.id === editingId);
      if (idx >= 0) {
        entries[idx] = Object.assign({}, entries[idx], {
          title: payload.title.trim(),
          username: payload.username.trim(),
          password: payload.password,
          url: payload.url.trim(),
          notes: payload.notes.trim(),
          updatedAt: new Date().toISOString(),
        });
      }
    } else {
      entries.push(createEntry(payload));
    }

    await saveAll();
    dialogEntry.close();
    renderList();
    showToast("Guardado");
  });

  btnDeleteEntry.addEventListener("click", async () => {
    if (!editingId) return;
    if (!confirm("¿Eliminar esta entrada de forma permanente?")) return;
    entries = entries.filter((e) => e.id !== editingId);
    await saveAll();
    dialogEntry.close();
    renderList();
    showToast("Eliminada");
  });

  $("btn-toggle-pass").addEventListener("click", () => {
    const input = $("entry-password");
    const btn = $("btn-toggle-pass");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "Ocultar" : "Ver";
  });

  $("btn-fill-gen").addEventListener("click", () => openGenerator("form"));

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dlg = btn.closest("dialog");
      if (dlg) dlg.close();
    });
  });

  genLength.addEventListener("input", refreshGenerated);
  ["gen-upper", "gen-lower", "gen-digits", "gen-symbols"].forEach((id) => {
    $(id).addEventListener("change", refreshGenerated);
  });
  $("btn-regen").addEventListener("click", refreshGenerated);
  $("btn-copy-gen").addEventListener("click", () => copyText(genOutput.textContent || ""));
  $("btn-use-gen").addEventListener("click", () => {
    const value = genOutput.textContent || "";
    if (genMode === "form") {
      $("entry-password").value = value;
      $("entry-password").type = "text";
      $("btn-toggle-pass").textContent = "Ocultar";
    } else {
      copyText(value);
    }
    dialogGenerate.close();
  });

  $("btn-export").addEventListener("click", () => {
    const blob = loadVaultBlob();
    if (!blob) {
      showToast("No hay bóveda que exportar");
      return;
    }
    const data = JSON.stringify(blob, null, 2);
    const file = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = "keycret-vault-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Bóveda exportada");
  });

  $("btn-import").addEventListener("click", () => fileImport.click());

  fileImport.addEventListener("change", async () => {
    const file = fileImport.files && fileImport.files[0];
    fileImport.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !parsed.salt || !parsed.iv || !parsed.ciphertext) {
        throw new Error("FORMAT");
      }
      saveVaultBlob(parsed);
      const session = await unlockVault(MASTER_PASSWORD);
      vaultKey = session.key;
      vaultSalt = session.salt;
      entries = session.entries;
      renderList();
      showToast("Bóveda importada");
    } catch {
      showToast("Archivo de bóveda no válido");
    }
  });
})();
