import { Router } from 'express';
import { FichajeController } from '../controllers/fichaje.controller.js';
import { requireAuth, requireRole } from '../auth/middleware.js';

const router = Router();

router.use(requireAuth);

// Rutas para trabajadores
router.post('/registrar', requireRole('trabajador'), FichajeController.registrar);
router.get('/mis-fichajes', requireRole('trabajador'), FichajeController.misFichajes);
router.get('/ultimo', requireRole('trabajador'), FichajeController.ultimoFichaje);

// Rutas para empresas
router.get('/empresa', requireRole('empresa'), FichajeController.fichajesEmpresa);
router.get('/sin-fichar', requireRole('empresa'), FichajeController.trabajadoresSinFichar);

export default router;
