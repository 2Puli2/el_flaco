import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';

// Ampliar la interfaz de Request para incluir el payload del admin
declare global {
  namespace Express {
    interface Request {
      admin?: { username: string; role: string };
    }
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autorizado. Token no proporcionado.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const payload = authService.verifyToken(token);

  if (!payload) {
    res.status(401).json({ error: 'Token inválido o expirado.' });
    return;
  }

  req.admin = payload;
  next();
}
