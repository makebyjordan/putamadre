import { Request, Response } from 'express';
import { TrabajadorService } from '../services/trabajador.service.js';
import { createTrabajadorSchema, updateTrabajadorSchema } from '../validators/trabajador.validators.js';
import { logger } from '../config/logger.js';

export class TrabajadorController {
  static async create(req: Request, res: Response) {
    try {
      const empresaId = req.user?.empresaId;
      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const data = createTrabajadorSchema.parse(req.body);
      const result = TrabajadorService.create(empresaId, data);
      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Create trabajador error:', error);
      res.status(400).json({ error: error.message || 'Error creando trabajador' });
    }
  }

  static async list(req: Request, res: Response) {
    try {
      const empresaId = req.user?.empresaId;
      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const trabajadores = TrabajadorService.getByEmpresa(empresaId);
      res.json(trabajadores);
    } catch (error: any) {
      logger.error('List trabajadores error:', error);
      res.status(500).json({ error: 'Error obteniendo trabajadores' });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const empresaId = req.user?.empresaId;

      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const trabajador = TrabajadorService.getById(id);
      if (!trabajador || trabajador.empresa_id !== empresaId) {
        return res.status(404).json({ error: 'Trabajador no encontrado' });
      }

      res.json(trabajador);
    } catch (error: any) {
      logger.error('Get trabajador error:', error);
      res.status(500).json({ error: 'Error obteniendo trabajador' });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const empresaId = req.user?.empresaId;

      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const data = updateTrabajadorSchema.parse(req.body);
      TrabajadorService.update(id, empresaId, data);
      res.json({ message: 'Trabajador actualizado' });
    } catch (error: any) {
      logger.error('Update trabajador error:', error);
      res.status(400).json({ error: error.message || 'Error actualizando trabajador' });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const empresaId = req.user?.empresaId;

      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      TrabajadorService.delete(id, empresaId);
      res.json({ message: 'Trabajador eliminado' });
    } catch (error: any) {
      logger.error('Delete trabajador error:', error);
      res.status(400).json({ error: error.message || 'Error eliminando trabajador' });
    }
  }
}
