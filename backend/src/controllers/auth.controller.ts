import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { loginSchema, registerEmpresaSchema } from '../validators/auth.validators.js';
import { logger } from '../config/logger.js';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const result = AuthService.login(email, password);
      res.json(result);
    } catch (error: any) {
      logger.error('Login error:', error);
      res.status(401).json({ error: error.message || 'Error en login' });
    }
  }

  static async registerEmpresa(req: Request, res: Response) {
    try {
      const { nombre, email, password } = registerEmpresaSchema.parse(req.body);
      const result = AuthService.registerEmpresa(nombre, email, password);
      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Register empresa error:', error);
      res.status(400).json({ error: error.message || 'Error en registro' });
    }
  }

  static async me(req: Request, res: Response) {
    try {
      res.json({ user: req.user });
    } catch (error: any) {
      logger.error('Me error:', error);
      res.status(500).json({ error: 'Error obteniendo usuario' });
    }
  }
}
