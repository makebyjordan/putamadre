import Database from 'better-sqlite3';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  logger.info('Created data directory');
}

const dbPath = path.resolve(__dirname, '../../../', env.DB_PATH);
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
PRAGMA foreign_keys = ON;

-- Tabla de usuarios (auth)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('empresa', 'trabajador')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de empresas
CREATE TABLE IF NOT EXISTS empresas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  user_id INTEGER UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de trabajadores
CREATE TABLE IF NOT EXISTS trabajadores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  codigo TEXT UNIQUE NOT NULL CHECK(length(codigo) = 6),
  localizacion TEXT NOT NULL,
  horario_entrada TEXT NOT NULL,
  horario_salida TEXT NOT NULL,
  empresa_id INTEGER NOT NULL,
  user_id INTEGER UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de fichajes
CREATE TABLE IF NOT EXISTS fichajes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trabajador_id INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK(tipo IN ('entrada', 'salida')),
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  localizacion TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(trabajador_id) REFERENCES trabajadores(id) ON DELETE CASCADE
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_fichajes_trabajador ON fichajes(trabajador_id);
CREATE INDEX IF NOT EXISTS idx_fichajes_timestamp ON fichajes(timestamp);
CREATE INDEX IF NOT EXISTS idx_trabajadores_empresa ON trabajadores(empresa_id);
CREATE INDEX IF NOT EXISTS idx_trabajadores_codigo ON trabajadores(codigo);

-- Tabla de auditoría
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id INTEGER,
  user_id INTEGER,
  ts TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

logger.info('Database initialized at', dbPath);

export default db;
