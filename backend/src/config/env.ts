import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env.local') });

export const env = {
  PORT: parseInt(process.env.PORT || '5175', 10),
  DB_PATH: process.env.DB_PATH || 'data/app.db',
  JWT_SECRET: process.env.JWT_SECRET || 'change_me_dev',
  MAX_UPLOAD_MB: parseInt(process.env.MAX_UPLOAD_MB || '5', 10),
  NODE_ENV: process.env.NODE_ENV || 'development'
};
