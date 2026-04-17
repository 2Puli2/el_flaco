import jwt from 'jsonwebtoken';
import { env } from '../config/environment';

export interface AdminPayload {
  username: string;
  role: 'admin';
  iat?: number;
  exp?: number;
}

export class AuthService {
  /**
   * Valida las credenciales del administrador contra .env
   */
  async validateAdmin(username: string, password: string): Promise<boolean> {
    return username === env.admin.username && password === env.admin.password;
  }

  /**
   * Genera un token JWT con expiración de 8 horas
   */
  generateToken(username: string): string {
    const payload: Omit<AdminPayload, 'iat' | 'exp'> = { username, role: 'admin' };
    return jwt.sign(payload, env.jwtSecret, { expiresIn: '8h' });
  }

  /**
   * Verifica y decodifica un token JWT
   */
  verifyToken(token: string): AdminPayload | null {
    try {
      return jwt.verify(token, env.jwtSecret) as AdminPayload;
    } catch {
      return null;
    }
  }
}

export const authService = new AuthService();
