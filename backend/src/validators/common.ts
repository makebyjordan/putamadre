import { z } from 'zod';

export const emailSchema = z.string().email('Email inválido');
export const passwordSchema = z.string().min(6, 'Contraseña mínimo 6 caracteres');

export const codigoSchema = z.string().regex(/^\d{6}$/, 'Código debe ser 6 dígitos');

export const horarioSchema = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Formato horario HH:MM');

export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}
