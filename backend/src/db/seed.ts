import db from './index.js';
import { hashPassword } from '../auth/hash.js';
import { logger } from '../config/logger.js';

// Seed inicial para desarrollo
function seed() {
  logger.info('Starting database seed...');

  // Insertar roles si no existen (aunque no usamos tabla roles en este diseño)
  
  // Crear empresa de prueba
  const empresaEmail = 'empresa@test.com';
  const empresaPassword = hashPassword('123456');

  const existingEmpresa = db.prepare('SELECT id FROM users WHERE email = ?').get(empresaEmail);
  
  if (!existingEmpresa) {
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'empresa')
    `);
    const userResult = insertUser.run(empresaEmail, empresaPassword);
    const userId = userResult.lastInsertRowid as number;

    const insertEmpresa = db.prepare(`
      INSERT INTO empresas (nombre, email, user_id) VALUES (?, ?, ?)
    `);
    const empresaResult = insertEmpresa.run('Empresa Demo', empresaEmail, userId);
    const empresaId = empresaResult.lastInsertRowid as number;

    logger.info(`✅ Empresa creada: ${empresaEmail} / 123456`);

    // Crear trabajadores de prueba
    const trabajadores = [
      {
        nombre: 'Juan Pérez',
        email: 'juan@test.com',
        codigo: '123456',
        localizacion: 'Madrid',
        horario_entrada: '09:00',
        horario_salida: '18:00'
      },
      {
        nombre: 'María García',
        email: 'maria@test.com',
        codigo: '654321',
        localizacion: 'Barcelona',
        horario_entrada: '08:00',
        horario_salida: '17:00'
      }
    ];

    trabajadores.forEach(t => {
      const password = hashPassword('123456');
      const userRes = db.prepare(`
        INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'trabajador')
      `).run(t.email, password);

      db.prepare(`
        INSERT INTO trabajadores (nombre, email, codigo, localizacion, horario_entrada, horario_salida, empresa_id, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(t.nombre, t.email, t.codigo, t.localizacion, t.horario_entrada, t.horario_salida, empresaId, userRes.lastInsertRowid);

      logger.info(`✅ Trabajador creado: ${t.email} / 123456 (código: ${t.codigo})`);
    });

  } else {
    logger.info('⚠️  Seed ya ejecutado previamente');
  }

  logger.info('Seed completed!');
}

seed();
