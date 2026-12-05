# ATAQUE

## Abrir en VS Code
1. Descomprime y abre la carpeta `ataque-app` en VS Code.
2. Instala la extensión **Live Server**.
3. Clic derecho en `index.html` → **Open with Live Server**.

No abras el archivo con doble clic: el modo sin conexión no funciona así.
Para instalarla en el celular, sigue «Publicar en GitHub Pages».
La app usa el puerto **5533** (`.vscode/settings.json`) para no mezclarse con otras apps de `localhost`. Abre la carpeta `ataque-app` como raíz.

Datos anteriores: se copian solos únicamente si abres esta versión en el mismo puerto que la anterior. En el puerto nuevo empieza vacía. Para traerlos con audios y videos, la primera vez cambia el puerto de `.vscode/settings.json` al anterior (normalmente 5500).

## Avisos hablados
- Toca **Activar Notificaciones y Voz PNL** cada vez que abras la app.
- Cada pendiente avisa a su hora y cada 10 min: notificación y frase hablada (tu audio si lo asignaste a esa alarma en Ajustes; si no, voz del sistema).
- La app debe seguir abierta (puede estar en segundo plano, aunque el navegador puede retrasar o suspender los avisos). Cerrada, no avisa.
- Sin video, cada ejercicio muestra una guía esquemática de 2 fases (`guias.js`).

## Marcar con la voz
- Con la evidencia guardada, toca 🎙 y di «Lo hice», «Cumplido» o «Lo logré». El audio se guarda y la tarea se marca sola.
- Basta con que el micrófono capte voz; la transcripción es un extra (en Chrome requiere internet). Si escucha «no», «todavía» o «aún», no marca.
- Respaldo: mantener pulsado 2 s. Queda anotado aparte en «Palabra cumplida».

## Cómo funciona v2
- El día cambia a las 00:00.
- Nada se marca como cumplido sin evidencia (foto, video, audio o registro de 20+ caracteres), guardada en IndexedDB.
- Un aviso pendiente se repite cada 10 min; apagarlo solo lo calla 10 min. Justificar un salto avanza de nivel, pero el aviso sigue.
- Despertador (alarma «Ejercicio»): volumen escalonado hasta el máximo en 90 s; se detiene manteniendo pulsado 3 s. Toca la pantalla una vez antes de dormir para habilitar el sonido y deja la app abierta.
- Videos: coloca tus MP4 en `videos/` (nombres en `videos/LEEME.txt`) o cárgalos desde cada tarjeta.

Los datos de `ataque.html` (versión de un archivo) no pasan solos: usa Ajustes → Respaldo (no incluye audios, fotos ni videos).

## Publicar en GitHub Pages
1. En github.com: **New repository** → nombre `ataque-app` → **Public** (con cuenta gratuita, Pages requiere repositorio público) → **Create repository**.
   El código será visible para cualquiera, incluidas tus frases. Tus evidencias y audios no se suben: viven en cada dispositivo.
2. En la terminal de VS Code, dentro de `ataque-app` (cambia `TU_USUARIO`):

```powershell
git init
git add .
git commit -m "ATAQUE v6"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ataque-app.git
git push -u origin main
```

3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch** → rama **main**, carpeta **/ (root)** → **Save**.
4. Espera unos minutos y abre `https://TU_USUARIO.github.io/ataque-app/`.

Para actualizar: `git add .`, `git commit -m "cambios"`, `git push`.

## Instalar en Android desde Chrome
1. Abre la dirección https anterior en Chrome del teléfono y recarga una vez.
2. En **Ajustes** de la app comprueba **Service Worker: Activo**.
3. Toca **Instalar app** (si aparece) o menú **⋮ → Instalar app / Añadir a pantalla de inicio**.
4. Abre desde el ícono: Ajustes debe decir **Sí, en modo standalone**.
5. Toca **Activar Notificaciones y Voz PNL** y permite micrófono cuando lo pida.

Los datos de `localhost` no pasan a la dirección de GitHub, ni de ahí al APK: cada uno guarda lo suyo.
Los videos de `videos/` no quedan disponibles sin conexión en la PWA; los cargados con «Cargar mi video» sí.

## Crear el APK con Capacitor 8
Requisitos: Node 22 o superior, Android Studio 2025.2.1 o superior y el SDK de Android.
El proyecto ya trae `package.json` y `capacitor.config.json`, así que **no** ejecutes `npm init` ni `cap init`.
(Equivale a `npx cap init ATAQUE com.ataque.app --web-dir www`.) Las versiones están fijadas en la 8.

```powershell
npm install
npm run www
npx cap add android
```

En `android/app/src/main/AndroidManifest.xml`, antes de `<application`, añade:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
```

Luego `npm run android`. En Android Studio, espera la sincronización de Gradle y usa **Build → Build APK(s)** (el nombre del menú puede variar).
El APK de depuración suele quedar en `android/app/build/outputs/apk/debug/`.
Tras cambiar el código: `npm run sync` y vuelve a compilar.

## Alarmas
- En el navegador solo suenan con la app abierta y en pantalla.
- En el APK se programan además notificaciones diarias (una por horario; no se repiten cada 10 min ni siguen la hora dinámica con la app cerrada). Usan el sonido del sistema, **no tu grabación**; tu voz suena con la app abierta.
- Revisa en los ajustes del teléfono que se permitan las alarmas exactas y que el ahorro de batería no bloquee la app.

## Límites del APK
- Con la app abierta, la voz del sistema usa el plugin de texto a voz (instala una voz en español en Android).
- Con la app cerrada solo hay notificaciones diarias: sin voz, sin grabación y sin repetición cada 10 min.
- El WebView normalmente no reconoce frases: el marcado por voz se basa en que el micrófono capte tu voz.

## Pendiente de verificar en un teléfono real
Compilación del APK, micrófono, notificaciones y fotos/videos. "Descargar respaldo" puede no funcionar dentro del APK.
