# 💰 Préstamos Rals ↔ Dav

Web para registrar los préstamos entre **Rals** y **Dav**, con estilo crypto y datos persistentes.

---

## 🚀 Guía completa: de cero a app online

Sigue estos pasos **en este orden** para tener la app desplegada con datos que no se borran.

### Orden recomendado

1. **Base de datos (Turso)** → así tienes URL y token listos.
2. **GitHub** → subir el código.
3. **Render** → desplegar la app.
4. **Variables de entorno** → conectar la app con Turso.
5. **Probar** → verificar que todo funciona.

---

### Paso 1 — Crear la base de datos en Turso

Hazlo **antes** del deploy para tener ya las credenciales.

1. Entra en **[turso.tech](https://turso.tech)** y regístrate (con GitHub es rápido).
2. Instala el CLI de Turso:
   - **Windows:** La forma recomendada es usar **WSL**. Instala WSL (`wsl --install` en PowerShell como admin, reinicia si pide), abre Ubuntu/WSL y dentro ejecuta:
     ```bash
     curl -sSfL https://get.tur.so/install.sh | bash
     ```
     Luego cierra y abre de nuevo la terminal de WSL y usa `turso` desde ahí.  
     Alternativa: en PowerShell puedes probar `irm https://get.turso.tech/install.ps1 | iex` (si falla, usa WSL).
   - **Mac/Linux:** `curl -sSfL https://get.tur.so/install.sh | bash`
3. Inicia sesión en el CLI: `turso auth login` (se abrirá el navegador).
4. Crea la base de datos:
   ```bash
   turso db create prestamos-rals-dav
   ```
5. Anota la **URL** (la necesitarás en el Paso 4):
   ```bash
   turso db show prestamos-rals-dav --url
   ```
   Copia algo como: `libsql://prestamos-rals-dav-xxxxx.turso.io`
6. Crea un **token** (también lo usarás en el Paso 4):
   ```bash
   turso db tokens create prestamos-rals-dav
   ```
   Copia el token y guárdalo en un lugar seguro (no lo subas a GitHub).

---

### Paso 2 — Subir el proyecto a GitHub

1. Crea una cuenta en **[github.com](https://github.com)** si no tienes.
2. Crea un **repositorio nuevo** (por ejemplo `prestamos-rals-dav`), **sin** README ni .gitignore (el proyecto ya los tiene).
3. En la carpeta de tu proyecto, abre la terminal y ejecuta:

   ```bash
   git init
   git add .
   git commit -m "App préstamos Rals-Dav lista para deploy"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/prestamos-rals-dav.git
   git push -u origin main
   ```

   Sustituye `TU_USUARIO` y `prestamos-rals-dav` por tu usuario y nombre del repo.

---

### Paso 3 — Desplegar en Render

1. Entra en **[render.com](https://render.com)** y regístrate (con GitHub es más fácil).
2. **Dashboard** → botón **New** → **Web Service**.
3. Conecta tu cuenta de GitHub si aún no está conectada y **elige el repositorio** del proyecto.
4. Configura el servicio:
   - **Name:** `prestamos-rals-dav` (o el que quieras).
   - **Region:** el más cercano a ti.
   - **Build Command:** `corepack enable && pnpm install`
   - **Start Command:** `pnpm start`
   - **Instance Type:** Free (si quieres plan gratis).
5. **No hagas clic en Create Web Service todavía.** Primero añade las variables (Paso 4).

---

### Paso 4 — Añadir variables de entorno (Turso) en Render

1. En la misma pantalla de Render, baja hasta **Environment Variables**.
2. Pulsa **Add Environment Variable**.
3. Añade la primera:
   - **Key:** `TURSO_DATABASE_URL`
   - **Value:** la URL que copiaste en el Paso 1.5 (ej: `libsql://prestamos-rals-dav-xxxxx.turso.io`)
4. Pulsa **Add Environment Variable** otra vez.
5. Añade la segunda:
   - **Key:** `TURSO_AUTH_TOKEN`
   - **Value:** el token que copiaste en el Paso 1.6
6. Ahora sí: pulsa **Create Web Service**.

Render empezará a construir y desplegar la app (puede tardar 2–3 minutos).

---

### Paso 5 — Probar la app

1. Cuando el deploy termine, Render te mostrará una URL tipo:
   `https://prestamos-rals-dav.onrender.com`
2. Ábrela en el navegador.
3. Prueba a:
   - Añadir un préstamo (quién presta, quién recibe, monto).
   - Ver que aparece en el resumen y en el historial.
   - Marcar uno como pagado o borrarlo.
4. Cierra la pestaña, espera un rato (o fuerza que la app “duerma” en plan gratis) y vuelve a abrir la URL. Los datos deberían seguir ahí (persistencia con Turso).

Si algo falla, en Render abre **Logs** en tu servicio para ver errores de build o de arranque.

---

## Qué hace la app

- **Registrar préstamos**: quién presta (Rals o Dav), quién recibe, monto y concepto opcional.
- **Resumen**: cuánto debe Rals a Dav, cuánto Dav a Rals y saldo.
- **Historial**: lista de préstamos con opción de marcar como pagado o borrar.

## Cómo ejecutarlo en local

1. Instalar dependencias:
   ```bash
   pnpm install
   ```
2. Arrancar el servidor:
   ```bash
   pnpm start
   ```
3. Abrir en el navegador: **http://localhost:3000**

## Cómo desplegarlo online (Render)

1. Crea una cuenta en [Render](https://render.com) (gratis).
2. Sube este proyecto a un repo en **GitHub** (o GitLab).
3. En Render: **New** → **Web Service**.
4. Conecta el repo y deja que detecte Node (o usa el `render.yaml` del proyecto).
5. **Build command**: `corepack enable && pnpm install`
6. **Start command**: `pnpm start`
7. **Create Web Service**. Render te dará una URL tipo `https://prestamos-xxx.onrender.com`.

### Datos persistentes con Turso (recomendado)

En el plan gratis de Render/Railway el disco es efímero y la base SQLite se borra al reiniciar. Para **mantener los datos** usa [Turso](https://turso.tech) (SQLite en la nube, plan gratis):

1. **Crear cuenta y base de datos en Turso**
   - Entra en [turso.tech](https://turso.tech) y regístrate.
   - Instala el CLI: `curl -sSfL https://get.turso.tech/install.sh | bash` (o descarga desde la web).
   - Crea una base: `turso db create prestamos-rals-dav`.
   - Obtén la URL: `turso db show prestamos-rals-dav --url`.
   - Crea un token: `turso db tokens create prestamos-rals-dav`.

2. **Configurar variables de entorno**
   - En **Render**: en tu Web Service → **Environment** añade:
     - `TURSO_DATABASE_URL` = la URL (ej: `libsql://prestamos-rals-dav-xxx.turso.io`)
     - `TURSO_AUTH_TOKEN` = el token que generaste
   - En **Railway**: en el proyecto → **Variables** y añade las mismas dos.

3. **Redesplegar**  
   Con esas variables, la app usará Turso en lugar del archivo SQLite y **los datos se mantendrán** aunque la app duerma o reinicie.

## Alternativa: Railway

1. Entra en [Railway](https://railway.app) y conecta tu repo de GitHub.
2. Crea un nuevo proyecto desde el repo.
3. Railway detecta Node; despliega con **Deploy**.
4. En **Settings** → **Generate Domain** obtienes la URL pública.

## Estructura del proyecto

```
├── public/
│   ├── index.html   # Página principal
│   ├── style.css    # Estilos pixel art
│   └── app.js       # Lógica frontend
├── server/
│   ├── index.js     # API Express
│   ├── database.js  # SQLite y consultas
│   └── prestamos.db # (se crea al ejecutar)
├── package.json
├── render.yaml      # Config deploy Render
└── README.md
```

## API (para integraciones)

- `GET /api/prestamos` — Lista de préstamos
- `GET /api/resumen` — Resumen (quién debe a quién)
- `POST /api/prestamos` — Crear préstamo (`quien_presta`, `quien_recibe`, `monto`, `concepto` opcional)
- `PATCH /api/prestamos/:id/pagar` — Marcar como pagado
- `DELETE /api/prestamos/:id` — Eliminar préstamo
