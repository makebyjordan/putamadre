import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { requireAuth } from '../auth/middleware.js';

const router = Router();

router.post('/login', AuthController.login);
router.post('/register/empresa', AuthController.registerEmpresa);
router.get('/me', requireAuth, AuthController.me);

export default router;
