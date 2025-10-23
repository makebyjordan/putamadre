import { Request, Response, NextFunction } from 'express';
import { verifyJwt } from './jwt.js';
import { logger } from '../config/logger.js';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    req.user = verifyJwt(token);
    next();
  } catch (error) {
    logger.error('Invalid token:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
}

export function requireRole(...roles: Array<'empresa' | 'trabajador'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    
    next();
  };
}

export function requireEmpresa(req: Request, res: Response, next: NextFunction) {
  return requireRole('empresa')(req, res, next);
}

export function requireTrabajador(req: Request, res: Response, next: NextFunction) {
  return requireRole('trabajador')(req, res, next);
}
