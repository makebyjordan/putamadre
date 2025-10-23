import { z } from 'zod';
import { emailSchema, passwordSchema, codigoSchema, horarioSchema } from './common.js';

export const createTrabajadorSchema = z.object({
  nombre: z.string().min(2, 'Nombre mínimo 2 caracteres'),
  email: emailSchema,
  password: passwordSchema,
  codigo: codigoSchema,
  localizacion: z.string().min(2, 'Localización requerida'),
  horario_entrada: horarioSchema,
  horario_salida: horarioSchema
});

export const updateTrabajadorSchema = z.object({
  nombre: z.string().min(2).optional(),
  email: emailSchema.optional(),
  localizacion: z.string().min(2).optional(),
  horario_entrada: horarioSchema.optional(),
  horario_salida: horarioSchema.optional()
});
