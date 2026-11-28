window.KeycretVault = (() => {
  const { deriveKey, encryptJson, decryptJson, randomSalt, bufToB64, b64ToBuf } = window.KeycretCrypto;

  const STORAGE_KEY = "keycret.vault.v1";

  /** Clave maestra. Cámbiala antes de usar en producción. */
  const MASTER_PASSWORD = "cambia-esta-clave";

  function loadVaultBlob() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function saveVaultBlob(blob) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blob));
  }

  async function unlockVault(password) {
    if (password !== MASTER_PASSWORD) {
      throw new Error("INVALID_MASTER");
    }

    let blob = loadVaultBlob();
    if (!blob) {
      const salt = randomSalt();
      const key = await deriveKey(password, salt);
      const sealed = await encryptJson(key, { entries: [] });
      blob = {
        version: 1,
        salt: bufToB64(salt),
        iv: sealed.iv,
        ciphertext: sealed.ciphertext,
      };
      saveVaultBlob(blob);
      return { key, entries: [], salt };
    }

    const salt = new Uint8Array(b64ToBuf(blob.salt));
    const key = await deriveKey(password, salt);
    try {
      const data = await decryptJson(key, blob.iv, blob.ciphertext);
      return { key, entries: Array.isArray(data.entries) ? data.entries : [], salt };
    } catch {
      throw new Error("DECRYPT_FAILED");
    }
  }

  async function persistEntries(key, salt, entries) {
    const sealed = await encryptJson(key, { entries });
    const blob = {
      version: 1,
      salt: bufToB64(salt),
      iv: sealed.iv,
      ciphertext: sealed.ciphertext,
    };
    saveVaultBlob(blob);
    return blob;
  }

  function createEntry(partial) {
    const now = new Date().toISOString();
    return {
      id: crypto.randomUUID(),
      title: (partial.title || "").trim(),
      username: (partial.username || "").trim(),
      password: partial.password || "",
      url: (partial.url || "").trim(),
      notes: (partial.notes || "").trim(),
      createdAt: now,
      updatedAt: now,
    };
  }

  function generatePassword(length, opts) {
    const sets = [];
    if (opts.upper) sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");
    if (opts.lower) sets.push("abcdefghijkmnopqrstuvwxyz");
    if (opts.digits) sets.push("23456789");
    if (opts.symbols) sets.push("!@#$%^&*_-+=?");
    if (!sets.length) sets.push("abcdefghijkmnopqrstuvwxyz");

    const all = sets.join("");
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    const chars = Array.from(bytes, (b) => all[b % all.length]);

    for (let i = 0; i < sets.length && i < length; i++) {
      const set = sets[i];
      const b = crypto.getRandomValues(new Uint8Array(1))[0];
      chars[i] = set[b % set.length];
    }

    for (let i = chars.length - 1; i > 0; i--) {
      const j = crypto.getRandomValues(new Uint8Array(1))[0] % (i + 1);
      const tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }

    return chars.join("");
  }

  return {
    MASTER_PASSWORD,
    STORAGE_KEY,
    loadVaultBlob,
    saveVaultBlob,
    unlockVault,
    persistEntries,
    createEntry,
    generatePassword,
  };
})();
