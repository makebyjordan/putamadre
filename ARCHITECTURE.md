# 🏗️ Arquitectura del Sistema de Fichaje

## 📐 Diseño General

\`\`\`
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Login      │  │  Dashboard   │  │  Dashboard   │  │
│  │              │  │   Empresa    │  │  Trabajador  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│           │                 │                 │          │
│           └─────────────────┴─────────────────┘          │
│                         │                                │
│                    API Service                           │
│                    (fetch + JWT)                         │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP/JSON
                          │
┌─────────────────────────▼───────────────────────────────┐
│                  BACKEND (Express)                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Middleware Layer                     │  │
│  │  • CORS  • JSON Parser  • Morgan  • Auth JWT     │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │                  Routes                           │  │
│  │  /api/auth  /api/trabajadores  /api/fichajes     │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Controllers                          │  │
│  │  • AuthController  • TrabajadorController         │  │
│  │  • FichajeController                              │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │               Services                            │  │
│  │  • AuthService  • TrabajadorService               │  │
│  │  • FichajeService                                 │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │            Database Layer (SQLite)                │  │
│  │  better-sqlite3 + Schema + Migrations             │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────┘
                          │
                          ▼
                   ┌─────────────┐
                   │  app.db     │
                   │  (SQLite)   │
                   └─────────────┘
\`\`\`

---

## 🔐 Flujo de Autenticación

\`\`\`
┌──────────┐                                    ┌──────────┐
│ Frontend │                                    │ Backend  │
└────┬─────┘                                    └────┬─────┘
     │                                               │
     │ POST /api/auth/login                          │
     │ { email, password }                           │
     ├──────────────────────────────────────────────>│
     │                                               │
     │                                  ┌────────────▼────────┐
     │                                  │ 1. Buscar user      │
     │                                  │ 2. bcrypt.compare() │
     │                                  │ 3. jwt.sign()       │
     │                                  └────────────┬────────┘
     │                                               │
     │ { token, user }                               │
     │<──────────────────────────────────────────────┤
     │                                               │
┌────▼─────────────┐                                │
│ localStorage     │                                │
│ .setItem('token')│                                │
└────┬─────────────┘                                │
     │                                               │
     │ GET /api/trabajadores                         │
     │ Authorization: Bearer <token>                 │
     ├──────────────────────────────────────────────>│
     │                                               │
     │                                  ┌────────────▼────────┐
     │                                  │ requireAuth()       │
     │                                  │ jwt.verify(token)   │
     │                                  │ req.user = payload  │
     │                                  └────────────┬────────┘
     │                                               │
     │                                  ┌────────────▼────────┐
     │                                  │ requireRole()       │
     │                                  │ check user.role     │
     │                                  └────────────┬────────┘
     │                                               │
     │ { trabajadores: [...] }                       │
     │<──────────────────────────────────────────────┤
     │                                               │
\`\`\`

---

## 🗄️ Modelo de Datos

### Relaciones

\`\`\`
users (1) ──────────> (1) empresas
  │
  │
  └──> (1) trabajadores (N) ──────> (N) fichajes
                │
                └──────────────────> (1) empresas
\`\`\`

### Esquema Detallado

\`\`\`sql
users
├── id (PK)
├── email (UNIQUE)
├── password_hash
├── role ('empresa' | 'trabajador')
└── created_at

empresas
├── id (PK)
├── nombre
├── email
├── user_id (FK → users.id, UNIQUE)
└── created_at

trabajadores
├── id (PK)
├── nombre
├── email
├── codigo (UNIQUE, 6 dígitos)
├── localizacion
├── horario_entrada (HH:MM)
├── horario_salida (HH:MM)
├── empresa_id (FK → empresas.id)
├── user_id (FK → users.id, UNIQUE)
└── created_at

fichajes
├── id (PK)
├── trabajador_id (FK → trabajadores.id)
├── tipo ('entrada' | 'salida')
├── timestamp (CURRENT_TIMESTAMP)
├── localizacion
└── created_at

audit_logs
├── id (PK)
├── action
├── entity
├── entity_id
├── user_id
└── ts
\`\`\`

---

## 🔒 Sistema RBAC (Role-Based Access Control)

### Middleware Chain

\`\`\`typescript
// Ejemplo: Crear trabajador (solo empresa)
router.post('/trabajadores',
  requireAuth,           // 1. Verificar JWT válido
  requireRole('empresa'), // 2. Verificar rol = 'empresa'
  TrabajadorController.create // 3. Ejecutar controlador
);
\`\`\`

### Matriz de Permisos

| Endpoint                      | Empresa | Trabajador |
|-------------------------------|---------|------------|
| POST /api/auth/login          | ✅      | ✅         |
| GET /api/auth/me              | ✅      | ✅         |
| GET /api/trabajadores         | ✅      | ❌         |
| POST /api/trabajadores        | ✅      | ❌         |
| PUT /api/trabajadores/:id     | ✅      | ❌         |
| DELETE /api/trabajadores/:id  | ✅      | ❌         |
| POST /api/fichajes/registrar  | ❌      | ✅         |
| GET /api/fichajes/mis-fichajes| ❌      | ✅         |
| GET /api/fichajes/ultimo      | ❌      | ✅         |
| GET /api/fichajes/empresa     | ✅      | ❌         |
| GET /api/fichajes/sin-fichar  | ✅      | ❌         |

---

## 📊 Flujo de Fichaje

\`\`\`
┌─────────────┐
│ Trabajador  │
│ Dashboard   │
└──────┬──────┘
       │
       │ Click "Fichar Entrada"
       │
       ▼
┌─────────────────────────────┐
│ POST /api/fichajes/registrar│
│ { tipo: 'entrada' }         │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ FichajeService.registrar()  │
│ INSERT INTO fichajes        │
│ (trabajador_id, tipo, ts)   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Respuesta: { id: 123 }      │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Frontend: Mostrar success   │
│ Recargar historial          │
└─────────────────────────────┘
\`\`\`

---

## 🚨 Sistema de Alertas

### Lógica de Detección

\`\`\`sql
-- Trabajadores sin fichar entrada hoy
SELECT t.id, t.nombre, t.codigo, t.horario_entrada
FROM trabajadores t
WHERE t.empresa_id = ?
AND NOT EXISTS (
  SELECT 1 FROM fichajes f
  WHERE f.trabajador_id = t.id
  AND DATE(f.timestamp) = CURRENT_DATE
  AND f.tipo = 'entrada'
)
\`\`\`

### Flujo de Alerta

\`\`\`
┌──────────────────┐
│ Dashboard Empresa│
└────────┬─────────┘
         │
         │ useEffect(() => loadData())
         │
         ▼
┌────────────────────────────┐
│ GET /api/fichajes/sin-fichar│
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ FichajeService             │
│ .getTrabajadoresSinFichar()│
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Resultado: [               │
│   { id: 2, nombre: "María" }│
│ ]                          │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Frontend: Mostrar alert    │
│ "⚠️ 1 trabajador sin fichar"│
│ Badge rojo con nombre      │
└────────────────────────────┘
\`\`\`

---

## 🎨 Arquitectura Frontend

### Componentes

\`\`\`
App.tsx (Router)
├── Login.tsx
├── ProtectedRoute
│   ├── DashboardEmpresa.tsx
│   │   ├── DataTable
│   │   ├── Modal (Crear Trabajador)
│   │   └── Stats Cards
│   └── DashboardTrabajador.tsx
│       ├── DataTable (Historial)
│       └── Botones Fichaje
└── Navbar
\`\`\`

### Estado y Datos

\`\`\`typescript
// Empresa
const [trabajadores, setTrabajadores] = useState([]);
const [fichajes, setFichajes] = useState([]);
const [sinFichar, setSinFichar] = useState([]);

// Trabajador
const [fichajes, setFichajes] = useState([]);
const [ultimoFichaje, setUltimoFichaje] = useState(null);
\`\`\`

---

## 🔧 Validaciones

### Backend (Zod)

\`\`\`typescript
// Código de trabajador
codigoSchema = z.string().regex(/^\d{6}$/)

// Horario
horarioSchema = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/)

// Email
emailSchema = z.string().email()
\`\`\`

### Frontend (HTML5)

\`\`\`tsx
<input
  type="text"
  pattern="\d{6}"
  required
/>
\`\`\`

---

## 📈 Escalabilidad

### Actual (Local)
- SQLite (1 archivo)
- 1 servidor Express
- Sin cache

### Futuro (Producción)
- PostgreSQL / MySQL
- Redis para cache de sesiones
- Load balancer
- WebSockets para notificaciones en tiempo real
- Microservicios (auth, fichajes, reportes)

---

## 🧪 Testing Strategy

### Unit Tests
- Services (AuthService, TrabajadorService)
- Validators (Zod schemas)
- Utils (hash, jwt)

### Integration Tests
- API endpoints con supertest
- DB queries

### E2E Tests
- Playwright / Cypress
- Flujo completo: login → crear trabajador → fichar

---

## 📦 Deployment

### Build
\`\`\`bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build
\`\`\`

### Producción
\`\`\`bash
# Servir frontend desde backend
cp -r frontend/dist backend/public

# Agregar en server.ts
app.use(express.static('public'));

# Ejecutar
cd backend && npm start
\`\`\`

---

## 🔐 Seguridad Checklist

- [x] JWT con HS256
- [x] Bcrypt para passwords (10 rounds)
- [x] RBAC middleware
- [x] Validación de entrada (Zod)
- [x] Foreign keys habilitadas
- [x] CORS configurado
- [ ] Rate limiting (futuro)
- [ ] Helmet.js (futuro)
- [ ] HTTPS (producción)
- [ ] Secrets en variables de entorno

---

## 📚 Referencias

- [Express.js](https://expressjs.com/)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [JWT](https://jwt.io/)
- [Zod](https://zod.dev/)
- [React Router](https://reactrouter.com/)
- [Vite](https://vitejs.dev/)
