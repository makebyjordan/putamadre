import { Router } from 'express';
import { TrabajadorController } from '../controllers/trabajador.controller.js';
import { requireAuth, requireEmpresa } from '../auth/middleware.js';

const router = Router();

router.use(requireAuth);
router.use(requireEmpresa);

router.post('/', TrabajadorController.create);
router.get('/', TrabajadorController.list);
router.get('/:id', TrabajadorController.getById);
router.put('/:id', TrabajadorController.update);
router.delete('/:id', TrabajadorController.delete);

export default router;
