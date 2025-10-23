# 🚀 Guía de Instalación Rápida

## Pasos para ejecutar en Windsurf local

### 1️⃣ Instalar dependencias

Abre **2 terminales** en Windsurf:

**Terminal 1 (Backend):**
\`\`\`bash
cd backend
npm install
\`\`\`

**Terminal 2 (Frontend):**
\`\`\`bash
cd frontend
npm install
\`\`\`

---

### 2️⃣ Inicializar base de datos

En **Terminal 1 (Backend)**:
\`\`\`bash
npm run db:seed
\`\`\`

Verás:
\`\`\`
✅ Empresa creada: empresa@test.com / 123456
✅ Trabajador creado: juan@test.com / 123456 (código: 123456)
✅ Trabajador creado: maria@test.com / 123456 (código: 654321)
\`\`\`

---

### 3️⃣ Ejecutar servidores

**Terminal 1 (Backend):**
\`\`\`bash
npm run dev
\`\`\`
✅ API corriendo en: **http://localhost:5175**

**Terminal 2 (Frontend):**
\`\`\`bash
npm run dev
\`\`\`
✅ App corriendo en: **http://localhost:5174**

---

### 4️⃣ Abrir en navegador

Abre: **http://localhost:5174**

---

## 🧪 Cuentas de Prueba

### Empresa
- **Email**: \`empresa@test.com\`
- **Password**: \`123456\`
- **Puede**: Crear trabajadores, ver fichajes, alertas

### Trabajador 1
- **Email**: \`juan@test.com\`
- **Password**: \`123456\`
- **Código**: \`123456\`
- **Puede**: Fichar entrada/salida, ver historial

### Trabajador 2
- **Email**: \`maria@test.com\`
- **Password**: \`123456\`
- **Código**: \`654321\`

---

## ✅ Verificación

1. Login como **empresa@test.com**
2. Verás 2 trabajadores en la tabla
3. Verás alerta: "2 trabajador(es) sin fichar entrada hoy"
4. Haz clic en "Nuevo Trabajador" y crea uno
5. Logout
6. Login como **juan@test.com**
7. **Permitir ubicación** cuando el navegador lo solicite 📍
8. Haz clic en "Fichar Entrada"
9. Verás: "📍 Obteniendo ubicación..." → "✅ Fichaje registrado en: [tu dirección]"
10. Verás tu ubicación en el historial
11. Logout y vuelve a empresa
12. Verás el fichaje con la ubicación capturada

---

## 🐛 Troubleshooting

### Error: "Cannot find module"
\`\`\`bash
cd backend
rm -rf node_modules package-lock.json
npm install
\`\`\`

### Puerto ocupado
Cambia en \`.env.local\`:
\`\`\`
PORT=5176
\`\`\`

Y en \`frontend/vite.config.ts\`:
\`\`\`typescript
server: {
  port: 5174,
  proxy: {
    '/api': {
      target: 'http://localhost:5176', // <-- cambiar aquí
      changeOrigin: true
    }
  }
}
\`\`\`

### Base de datos corrupta
\`\`\`bash
rm data/app.db
cd backend
npm run db:seed
\`\`\`

---

## 📦 Estructura de Archivos Clave

\`\`\`
.env.local              # Variables de entorno
backend/
  src/server.ts         # Servidor principal
  src/db/index.ts       # Inicialización DB
  src/db/seed.ts        # Datos de prueba
frontend/
  src/App.tsx           # Router principal
  src/pages/Login.tsx   # Página de login
  src/styles/theme.css  # Tema dark blue
\`\`\`

---

## 🎯 Próximos Pasos

1. Cambia \`JWT_SECRET\` en \`.env.local\` para producción
2. Personaliza colores en \`frontend/src/styles/theme.css\`
3. Añade más validaciones en \`backend/src/validators/\`
4. Lee \`GEOLOCALIZACION.md\` para entender el sistema de ubicación
5. Implementa notificaciones (email, push)

---

## 📍 Geolocalización

El sistema captura **automáticamente la ubicación** (calle y número) al fichar:
- Usa GPS del navegador + API de OpenStreetMap
- Requiere permiso del usuario
- Ver detalles en: **GEOLOCALIZACION.md**

---

¡Listo! 🎉
