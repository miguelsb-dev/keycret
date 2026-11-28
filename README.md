<p align="center">
  <img src="build/icon.png" width="96" height="96" alt="KEYCRET icon" />
</p>

<h1 align="center">KEYCRET</h1>

<p align="center">
  <strong>Gestor de contraseñas local para escritorio</strong><br/>
  Cifrado de extremo a extremo · Sin nube · Portable
</p>

<p align="center">
  <img src="https://img.shields.io/badge/plataforma-Windows-0A0A0A?style=flat-square&logo=windows&logoColor=C9A66A" alt="Windows" />
  <img src="https://img.shields.io/badge/runtime-Electron-0A0A0A?style=flat-square&logo=electron&logoColor=C9A66A" alt="Electron" />
  <img src="https://img.shields.io/badge/cifrado-AES--256--GCM-0A0A0A?style=flat-square" alt="AES-256-GCM" />
  <img src="https://img.shields.io/badge/KDF-PBKDF2-0A0A0A?style=flat-square" alt="PBKDF2" />
</p>

---

## Qué es

**KEYCRET** es una aplicación de escritorio para guardar y gestionar credenciales **solo en el dispositivo**. No hay cuenta, no hay servidor propio y no se envían secretos a la nube: la bóveda se cifra en local y el acceso se controla con una clave maestra.

Pensada para uso personal o de equipo pequeño, y para distribuirse como ejecutable portable (por ejemplo en un pen drive).

<br/>

<p align="center">
  <img src="docs/screenshots/01-login.png" width="720" alt="Pantalla de acceso a la bóveda" />
  <br/>
  <em>Acceso a la bóveda con clave maestra</em>
</p>

<p align="center">
  <img src="docs/screenshots/02-vault.png" width="720" alt="Listado de credenciales" />
  <br/>
  <em>Listado, búsqueda, copia rápida y revelado controlado de contraseñas</em>
</p>

---

## Características

| | |
|---|---|
| **Bóveda cifrada** | AES-256-GCM + derivación de clave con PBKDF2 (310 000 iteraciones) |
| **Clave maestra** | Sin ella no se puede descifrar el contenido |
| **CRUD de entradas** | Nombre, usuario, contraseña, URL y notas |
| **Privacidad en UI** | Contraseñas difuminadas; revelado con un toque |
| **Portapapeles** | Copia de usuario y contraseña en un clic |
| **Generador** | Contraseñas configurables (longitud y juego de caracteres) |
| **Exportar / Importar** | Bóveda en JSON cifrado para respaldo o traslado |
| **Escritorio nativo** | Ventana propia (frameless), icono y accesos Windows |

---

## Stack técnico

- **Electron** — shell de escritorio (Windows)
- **HTML / CSS / JavaScript** — interfaz sin frameworks pesados
- **Web Crypto API** — cifrado y KDF en el renderer (contexto seguro)
- **electron-builder** — empaquetado portable e instalador NSIS

Arquitectura deliberadamente simple: UI + módulo de bóveda + capa Electron. Fácil de auditar y de extender (por ejemplo, persistencia en archivo junto al `.exe`).

```
KEYCRET/
├── electron/          # Proceso principal y preload
├── js/                # Cifrado, bóveda y UI
├── css/               # Tema visual
├── build/             # Iconos de aplicación
├── docs/screenshots/  # Capturas para documentación
└── package.json
```

---

## Seguridad (resumen)

1. La clave maestra **no se almacena** en claro.
2. Se deriva una clave AES-256 con **PBKDF2-SHA-256**.
3. El payload de entradas se cifra con **AES-GCM** (integridad + confidencialidad).
4. Exportar genera un blob cifrado; sin la clave maestra no es legible.
5. No hay telemetría ni dependencias de backend en el flujo de secretos.

> **Nota:** la clave maestra de demostración en el código es `cambia-esta-clave`. Cámbiala en `js/vault.js` (`MASTER_PASSWORD`) antes de un uso real.

---

## Cómo ejecutarlo

### Requisitos

- Node.js 18+ (recomendado LTS)
- Windows 10/11

### Desarrollo

```bash
npm install
npm start
```

### Build de producción

```bash
npm run pack    # carpeta dist/win-unpacked (KEYCRET.exe)
npm run dist    # portable + instalador NSIS
```

Salida típica:

- `dist/win-unpacked/KEYCRET.exe` — ejecución directa
- `dist/KEYCRET-*-portable.exe` — portable
- `dist/KEYCRET-*-setup.exe` — instalador con accesos

---

## Producto y diseño

Interfaz sobria orientada a confianza: tipografía serif para marca, sans para controles, paleta carbón / beige / dorado. La ventana de escritorio evita el chrome genérico de Windows y mantiene coherencia visual con la bóveda.

---

## Roadmap razonable

- Persistencia de bóveda en archivo junto al ejecutable (mejor portabilidad USB)
- Cambio de clave maestra con re-cifrado
- Autobloqueo por inactividad
- Icono y firma de código para distribución formal

---

## Licencia

Proyecto privado / portfolio. Todos los derechos reservados salvo acuerdo distinto.

---

<p align="center">
  <sub>KEYCRET — tu bóveda, en tu máquina.</sub>
</p>
