import { z } from 'zod';
import { emailSchema, passwordSchema } from './common.js';

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema
});

export const registerEmpresaSchema = z.object({
  nombre: z.string().min(2, 'Nombre mínimo 2 caracteres'),
  email: emailSchema,
  password: passwordSchema
});
