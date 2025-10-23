import db from '../db/index.js';
import { hashPassword } from '../auth/hash.js';
import { Trabajador } from '../types/index.js';
import { logger } from '../config/logger.js';

export class TrabajadorService {
  static create(empresaId: number, data: {
    nombre: string;
    email: string;
    password: string;
    codigo: string;
    localizacion: string;
    horario_entrada: string;
    horario_salida: string;
  }) {
    // Verificar email único
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
    if (existingUser) {
      throw new Error('Email ya registrado');
    }

    // Verificar código único
    const existingCodigo = db.prepare('SELECT id FROM trabajadores WHERE codigo = ?').get(data.codigo);
    if (existingCodigo) {
      throw new Error('Código ya existe');
    }

    const passwordHash = hashPassword(data.password);

    // Crear usuario
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'trabajador')
    `);
    const userResult = insertUser.run(data.email, passwordHash);
    const userId = userResult.lastInsertRowid as number;

    // Crear trabajador
    const insertTrabajador = db.prepare(`
      INSERT INTO trabajadores (nombre, email, codigo, localizacion, horario_entrada, horario_salida, empresa_id, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const trabajadorResult = insertTrabajador.run(
      data.nombre,
      data.email,
      data.codigo,
      data.localizacion,
      data.horario_entrada,
      data.horario_salida,
      empresaId,
      userId
    );

    logger.info(`Trabajador created: ${data.email} by empresa ${empresaId}`);

    return { id: trabajadorResult.lastInsertRowid as number, userId };
  }

  static getByEmpresa(empresaId: number) {
    return db.prepare(`
      SELECT id, nombre, email, codigo, localizacion, horario_entrada, horario_salida, created_at
      FROM trabajadores
      WHERE empresa_id = ?
      ORDER BY nombre ASC
    `).all(empresaId) as Trabajador[];
  }

  static getById(id: number) {
    return db.prepare(`
      SELECT id, nombre, email, codigo, localizacion, horario_entrada, horario_salida, empresa_id, created_at
      FROM trabajadores
      WHERE id = ?
    `).get(id) as Trabajador | undefined;
  }

  static update(id: number, empresaId: number, data: Partial<{
    nombre: string;
    email: string;
    localizacion: string;
    horario_entrada: string;
    horario_salida: string;
  }>) {
    // Verificar que el trabajador pertenece a la empresa
    const trabajador = this.getById(id);
    if (!trabajador || trabajador.empresa_id !== empresaId) {
      throw new Error('Trabajador no encontrado');
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (data.nombre) {
      fields.push('nombre = ?');
      values.push(data.nombre);
    }
    if (data.email) {
      fields.push('email = ?');
      values.push(data.email);
    }
    if (data.localizacion) {
      fields.push('localizacion = ?');
      values.push(data.localizacion);
    }
    if (data.horario_entrada) {
      fields.push('horario_entrada = ?');
      values.push(data.horario_entrada);
    }
    if (data.horario_salida) {
      fields.push('horario_salida = ?');
      values.push(data.horario_salida);
    }

    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    values.push(id);

    const sql = `UPDATE trabajadores SET ${fields.join(', ')} WHERE id = ?`;
    db.prepare(sql).run(...values);

    logger.info(`Trabajador updated: ${id}`);
  }

  static delete(id: number, empresaId: number) {
    const trabajador = this.getById(id);
    if (!trabajador || trabajador.empresa_id !== empresaId) {
      throw new Error('Trabajador no encontrado');
    }

    db.prepare('DELETE FROM trabajadores WHERE id = ?').run(id);
    logger.info(`Trabajador deleted: ${id}`);
  }
}
