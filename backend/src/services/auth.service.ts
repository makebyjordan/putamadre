import db from '../db/index.js';
import { hashPassword, comparePassword } from '../auth/hash.js';
import { signJwt } from '../auth/jwt.js';
import { User, Empresa, Trabajador } from '../types/index.js';
import { logger } from '../config/logger.js';

export class AuthService {
  static login(email: string, password: string) {
    const user = db.prepare(`
      SELECT id, email, password_hash, role FROM users WHERE email = ?
    `).get(email) as User | undefined;

    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    if (!comparePassword(password, user.password_hash)) {
      throw new Error('Credenciales inválidas');
    }

    let empresaId: number | undefined;
    let trabajadorId: number | undefined;

    if (user.role === 'empresa') {
      const empresa = db.prepare('SELECT id FROM empresas WHERE user_id = ?').get(user.id) as Empresa | undefined;
      empresaId = empresa?.id;
    } else if (user.role === 'trabajador') {
      const trabajador = db.prepare('SELECT id FROM trabajadores WHERE user_id = ?').get(user.id) as Trabajador | undefined;
      trabajadorId = trabajador?.id;
    }

    const token = signJwt({
      uid: user.id,
      role: user.role,
      empresaId,
      trabajadorId
    });

    logger.info(`Login successful: ${email} (${user.role})`);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        empresaId,
        trabajadorId
      }
    };
  }

  static registerEmpresa(nombre: string, email: string, password: string) {
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      throw new Error('Email ya registrado');
    }

    const passwordHash = hashPassword(password);

    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'empresa')
    `);
    const userResult = insertUser.run(email, passwordHash);
    const userId = userResult.lastInsertRowid as number;

    const insertEmpresa = db.prepare(`
      INSERT INTO empresas (nombre, email, user_id) VALUES (?, ?, ?)
    `);
    const empresaResult = insertEmpresa.run(nombre, email, userId);
    const empresaId = empresaResult.lastInsertRowid as number;

    logger.info(`Empresa registered: ${email}`);

    return { userId, empresaId };
  }
}
