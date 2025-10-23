# 📋 Sistema de Fichaje de Trabajadores

Sistema completo de gestión de fichajes con roles **Empresa** y **Trabajador**, desarrollado con Node.js, Express, SQLite, React y Vite.

## 🚀 Características

### Para Empresas
- ✅ Crear y gestionar trabajadores con código único de 6 dígitos
- ✅ Configurar horarios de entrada/salida por trabajador
- ✅ Ver fichajes en tiempo real
- ✅ **Alertas automáticas** de trabajadores que no han fichado
- ✅ Dashboard con estadísticas

### Para Trabajadores
- ✅ Fichar entrada/salida con un clic
- ✅ **Geolocalización automática** (calle y número)
- ✅ Ver historial de fichajes con ubicaciones
- ✅ Estado actual (dentro/fuera)

### Seguridad
- 🔐 Autenticación JWT (HS256)
- 🔐 Contraseñas hasheadas con bcrypt
- 🔐 RBAC (Role-Based Access Control)
- 🔐 Middleware de autorización por rol

### Tecnologías
- **Backend**: Node.js + Express + TypeScript
- **Base de datos**: SQLite (better-sqlite3)
- **Frontend**: React 18 + Vite + TypeScript
- **Estilos**: CSS custom con tema Dark Blue
- **Iconos**: Lucide React

---

## 📦 Estructura del Proyecto

\`\`\`
putamierda/
├── backend/
│   ├── src/
│   │   ├── auth/          # JWT, bcrypt, middleware RBAC
│   │   ├── config/        # Variables de entorno
│   │   ├── controllers/   # Lógica de controladores
│   │   ├── db/            # SQLite + schema + seeds
│   │   ├── routes/        # Rutas API
│   │   ├── services/      # Lógica de negocio
│   │   ├── types/         # TypeScript types
│   │   ├── validators/    # Validación con Zod
│   │   └── server.ts      # Servidor Express
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── pages/         # Páginas principales
│   │   ├── services/      # API client
│   │   ├── styles/        # CSS tema dark blue
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── data/                  # Base de datos SQLite
├── storage/               # Archivos (futuro)
├── .env.local             # Variables de entorno
└── README.md
\`\`\`

---

## 🛠️ Instalación

### 1. Instalar dependencias

#### Backend
\`\`\`bash
cd backend
npm install
\`\`\`

#### Frontend
\`\`\`bash
cd frontend
npm install
\`\`\`

### 2. Configurar variables de entorno

El archivo \`.env.local\` ya está creado en la raíz. **Cambia el JWT_SECRET en producción:**

\`\`\`env
PORT=5175
DB_PATH=data/app.db
JWT_SECRET=fichaje_secret_2025_change_in_production
MAX_UPLOAD_MB=5
NODE_ENV=development
\`\`\`

### 3. Inicializar base de datos con datos de prueba

\`\`\`bash
cd backend
npm run db:seed
\`\`\`

Esto creará:
- **Empresa**: \`empresa@test.com\` / \`123456\`
- **Trabajador 1**: \`juan@test.com\` / \`123456\` (código: 123456)
- **Trabajador 2**: \`maria@test.com\` / \`123456\` (código: 654321)

---

## ▶️ Ejecutar el Proyecto

### Modo desarrollo (2 terminales)

#### Terminal 1 - Backend
\`\`\`bash
cd backend
npm run dev
\`\`\`
Servidor en: **http://localhost:5175**

#### Terminal 2 - Frontend
\`\`\`bash
cd frontend
npm run dev
\`\`\`
App en: **http://localhost:5174**

---

## 🔌 API Endpoints

### Autenticación
- \`POST /api/auth/login\` - Login (empresa o trabajador)
- \`POST /api/auth/register/empresa\` - Registro de empresa
- \`GET /api/auth/me\` - Usuario actual (requiere token)

### Trabajadores (solo Empresa)
- \`GET /api/trabajadores\` - Listar trabajadores
- \`POST /api/trabajadores\` - Crear trabajador
- \`GET /api/trabajadores/:id\` - Ver trabajador
- \`PUT /api/trabajadores/:id\` - Actualizar trabajador
- \`DELETE /api/trabajadores/:id\` - Eliminar trabajador

### Fichajes
**Trabajador:**
- \`POST /api/fichajes/registrar\` - Fichar entrada/salida
- \`GET /api/fichajes/mis-fichajes\` - Mi historial
- \`GET /api/fichajes/ultimo\` - Último fichaje

**Empresa:**
- \`GET /api/fichajes/empresa?fecha=YYYY-MM-DD\` - Fichajes de la empresa
- \`GET /api/fichajes/sin-fichar?fecha=YYYY-MM-DD\` - Trabajadores sin fichar

---

## 🎨 Tema Dark Blue

El proyecto usa un tema personalizado con paleta azul oscuro:

- **Primary**: \`#1e40af\` (azul)
- **Background**: \`#0f172a\` (azul muy oscuro)
- **Cards**: \`#1e293b\` (azul oscuro medio)
- **Success**: \`#10b981\` (verde)
- **Error**: \`#ef4444\` (rojo)

---

## 🔐 Seguridad y Buenas Prácticas

### RBAC (Control de Acceso por Rol)
- Middleware \`requireAuth\`: verifica JWT válido
- Middleware \`requireRole('empresa')\`: solo empresas
- Middleware \`requireRole('trabajador')\`: solo trabajadores

### Validaciones
- **Zod** para validación de entrada
- Código de trabajador: exactamente 6 dígitos
- Email: formato válido
- Horarios: formato HH:MM
- Contraseñas: mínimo 6 caracteres

### Base de Datos
- Foreign keys habilitadas
- Índices en campos frecuentes (trabajador_id, timestamp)
- Cascade delete para integridad referencial

### Alertas
- Sistema detecta trabajadores que no han fichado entrada
- Se muestra en dashboard de empresa con badge rojo

---

## 📊 Modelo de Datos

### users
- id, email, password_hash, role (empresa/trabajador)

### empresas
- id, nombre, email, user_id

### trabajadores
- id, nombre, email, **codigo** (6 dígitos), localizacion
- horario_entrada, horario_salida, empresa_id, user_id

### fichajes
- id, trabajador_id, tipo (entrada/salida), timestamp, localizacion

### audit_logs
- id, action, entity, entity_id, user_id, ts

---

## 🧪 Testing

### Prueba manual rápida:

1. **Login como empresa**: \`empresa@test.com\` / \`123456\`
2. Crear un nuevo trabajador con código \`999888\`
3. Ver alerta de "trabajadores sin fichar"
4. **Logout y login como trabajador**: \`juan@test.com\` / \`123456\`
5. **Permitir ubicación** cuando el navegador lo solicite
6. Fichar entrada (se capturará ubicación automáticamente)
7. Ver dirección registrada en historial
8. Volver a empresa y ver fichaje con ubicación

---

## 📝 Scripts Disponibles

### Backend
\`\`\`bash
npm run dev        # Desarrollo con nodemon + tsx
npm run build      # Compilar TypeScript
npm start          # Producción (requiere build)
npm run db:seed    # Seed de datos de prueba
\`\`\`

### Frontend
\`\`\`bash
npm run dev        # Desarrollo con Vite
npm run build      # Build para producción
npm run preview    # Preview del build
\`\`\`

---

## 🚀 Despliegue Local

1. Build del backend:
\`\`\`bash
cd backend
npm run build
\`\`\`

2. Build del frontend:
\`\`\`bash
cd frontend
npm run build
\`\`\`

3. Servir frontend estático desde backend (opcional):
   - Copiar \`frontend/dist\` a \`backend/public\`
   - Agregar \`app.use(express.static('public'))\` en server.ts

---

## 🔧 Próximas Mejoras

- [x] ~~Geolocalización en fichajes~~ ✅ **Implementado**
- [ ] Notificaciones push para alertas
- [ ] Exportar reportes a PDF/Excel
- [ ] Mapa interactivo con ubicaciones de fichajes
- [ ] Geofencing (alertas si fichaje fuera de zona)
- [ ] Gráficos de asistencia mensual
- [ ] App móvil (React Native)
- [ ] Modo offline con sincronización

---

## 📄 Licencia

MIT

---

## 👨‍💻 Autor

Desarrollado con ❤️ para gestión de fichajes empresariales.
