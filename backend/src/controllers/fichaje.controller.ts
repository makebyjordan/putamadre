import { Request, Response } from 'express';
import { FichajeService } from '../services/fichaje.service.js';
import { logger } from '../config/logger.js';

export class FichajeController {
  static async registrar(req: Request, res: Response) {
    try {
      const trabajadorId = req.user?.trabajadorId;
      if (!trabajadorId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const { tipo, localizacion } = req.body;
      if (!tipo || !['entrada', 'salida'].includes(tipo)) {
        return res.status(400).json({ error: 'Tipo inválido (entrada/salida)' });
      }

      const result = FichajeService.registrar(trabajadorId, tipo, localizacion);
      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Registrar fichaje error:', error);
      res.status(500).json({ error: 'Error registrando fichaje' });
    }
  }

  static async misFichajes(req: Request, res: Response) {
    try {
      const trabajadorId = req.user?.trabajadorId;
      if (!trabajadorId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const fichajes = FichajeService.getByTrabajador(trabajadorId);
      res.json(fichajes);
    } catch (error: any) {
      logger.error('Mis fichajes error:', error);
      res.status(500).json({ error: 'Error obteniendo fichajes' });
    }
  }

  static async fichajesEmpresa(req: Request, res: Response) {
    try {
      const empresaId = req.user?.empresaId;
      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const fecha = req.query.fecha as string | undefined;
      const fichajes = FichajeService.getByEmpresa(empresaId, fecha);
      res.json(fichajes);
    } catch (error: any) {
      logger.error('Fichajes empresa error:', error);
      res.status(500).json({ error: 'Error obteniendo fichajes' });
    }
  }

  static async trabajadoresSinFichar(req: Request, res: Response) {
    try {
      const empresaId = req.user?.empresaId;
      if (!empresaId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const fecha = req.query.fecha as string || new Date().toISOString().split('T')[0];
      const trabajadores = FichajeService.getTrabajadoresSinFichar(empresaId, fecha);
      res.json(trabajadores);
    } catch (error: any) {
      logger.error('Trabajadores sin fichar error:', error);
      res.status(500).json({ error: 'Error obteniendo trabajadores sin fichar' });
    }
  }

  static async ultimoFichaje(req: Request, res: Response) {
    try {
      const trabajadorId = req.user?.trabajadorId;
      if (!trabajadorId) {
        return res.status(403).json({ error: 'No autorizado' });
      }

      const fichaje = FichajeService.getUltimoFichaje(trabajadorId);
      res.json(fichaje || null);
    } catch (error: any) {
      logger.error('Ultimo fichaje error:', error);
      res.status(500).json({ error: 'Error obteniendo último fichaje' });
    }
  }
}
