import db from '../db/index.js';
import { Fichaje } from '../types/index.js';
import { logger } from '../config/logger.js';

export class FichajeService {
  static registrar(trabajadorId: number, tipo: 'entrada' | 'salida', localizacion?: string) {
    const insert = db.prepare(`
      INSERT INTO fichajes (trabajador_id, tipo, localizacion)
      VALUES (?, ?, ?)
    `);
    const result = insert.run(trabajadorId, tipo, localizacion || null);

    logger.info(`Fichaje registrado: trabajador ${trabajadorId}, tipo ${tipo}`);

    return { id: result.lastInsertRowid as number };
  }

  static getByTrabajador(trabajadorId: number, limit = 50) {
    return db.prepare(`
      SELECT id, trabajador_id, tipo, timestamp, localizacion, created_at
      FROM fichajes
      WHERE trabajador_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(trabajadorId, limit) as Fichaje[];
  }

  static getByEmpresa(empresaId: number, fecha?: string) {
    let sql = `
      SELECT f.id, f.trabajador_id, f.tipo, f.timestamp, f.localizacion,
             t.nombre as trabajador_nombre, t.codigo as trabajador_codigo
      FROM fichajes f
      JOIN trabajadores t ON t.id = f.trabajador_id
      WHERE t.empresa_id = ?
    `;

    const params: any[] = [empresaId];

    if (fecha) {
      sql += ` AND DATE(f.timestamp) = ?`;
      params.push(fecha);
    }

    sql += ` ORDER BY f.timestamp DESC LIMIT 200`;

    return db.prepare(sql).all(...params);
  }

  static getUltimoFichaje(trabajadorId: number) {
    return db.prepare(`
      SELECT id, trabajador_id, tipo, timestamp, localizacion
      FROM fichajes
      WHERE trabajador_id = ?
      ORDER BY timestamp DESC
      LIMIT 1
    `).get(trabajadorId) as Fichaje | undefined;
  }

  static getTrabajadoresSinFichar(empresaId: number, fecha: string) {
    // Obtener trabajadores que no han fichado entrada hoy
    return db.prepare(`
      SELECT t.id, t.nombre, t.email, t.codigo, t.horario_entrada
      FROM trabajadores t
      WHERE t.empresa_id = ?
      AND NOT EXISTS (
        SELECT 1 FROM fichajes f
        WHERE f.trabajador_id = t.id
        AND DATE(f.timestamp) = ?
        AND f.tipo = 'entrada'
      )
      ORDER BY t.nombre
    `).all(empresaId, fecha);
  }
}
