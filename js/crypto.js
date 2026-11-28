window.KeycretCrypto = (() => {
  const PBKDF2_ITERATIONS = 310000;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }

  function b64ToBuf(b64) {
    const s = atob(b64);
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes.buffer;
  }

  async function deriveKey(password, salt) {
    const material = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptJson(key, data) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = enc.encode(JSON.stringify(data));
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
    return { iv: bufToB64(iv), ciphertext: bufToB64(cipher) };
  }

  async function decryptJson(key, ivB64, ciphertextB64) {
    const iv = new Uint8Array(b64ToBuf(ivB64));
    const cipher = b64ToBuf(ciphertextB64);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
    return JSON.parse(dec.decode(plain));
  }

  function randomSalt(bytes = 16) {
    return crypto.getRandomValues(new Uint8Array(bytes));
  }

  return { deriveKey, encryptJson, decryptJson, randomSalt, bufToB64, b64ToBuf };
})();
