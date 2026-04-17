import { Router, Request, Response } from 'express';
import { Server as SocketIOServer } from 'socket.io';
import { authService } from '../services/auth.service';
import { requireAdmin } from '../middleware/auth.middleware';
import { gloriaFoodService } from '../services/gloria-food.service';
import { restaurantOpen, setRestaurantOpen, ordersStore } from '../models/order.model';

export function createAdminRouter(io: SocketIOServer): Router {
  const router = Router();

  // ─── POST /api/admin/login ── Inicio de sesión ───────────────────────────

  router.post('/login', async (req: Request, res: Response) => {
    const { username, password } = req.body as { username?: string; password?: string };

    if (!username || !password) {
      res.status(400).json({ error: 'Usuario y contraseña requeridos' });
      return;
    }

    const valid = await authService.validateAdmin(username, password);
    if (!valid) {
      res.status(401).json({ error: 'Credenciales incorrectas' });
      return;
    }

    const token = authService.generateToken(username);
    res.json({ token, expiresIn: '8h' });
  });

  // ─── GET /api/admin/status ── Estado del restaurante + estadísticas ───────

  router.get('/status', requireAdmin, (_req: Request, res: Response) => {
    const allOrders = Array.from(ordersStore.values());

    const today = new Date();
    const todayOrders = allOrders.filter(
      (o) => new Date(o.createdAt).toDateString() === today.toDateString(),
    );

    res.json({
      restaurantOpen,
      stats: {
        pendingOrders: allOrders.filter((o) => o.status === 'pending').length,
        activeOrders: allOrders.filter((o) =>
          ['accepted', 'preparing', 'ready', 'out_delivery'].includes(o.status),
        ).length,
        todayOrdersCount: todayOrders.length,
        todayRevenue: todayOrders
          .filter((o) => o.status !== 'cancelled')
          .reduce((sum, o) => sum + o.total, 0),
        cancelledToday: todayOrders.filter((o) => o.status === 'cancelled').length,
      },
    });
  });

  // ─── PUT /api/admin/status ── Abrir / cerrar restaurante ─────────────────

  router.put('/status', requireAdmin, async (req: Request, res: Response) => {
    const { open } = req.body as { open?: boolean };

    if (typeof open !== 'boolean') {
      res.status(400).json({ error: 'El campo "open" debe ser boolean' });
      return;
    }

    try {
      await gloriaFoodService.setRestaurantStatus(open);
      setRestaurantOpen(open);

      // Notificar a todos los clientes conectados (frontend público también escucha esto)
      io.emit('restaurant:status', { open });

      res.json({
        success: true,
        restaurantOpen: open,
        message: open ? '🟢 Restaurante ABIERTO — aceptando pedidos' : '🔴 Restaurante CERRADO — no se aceptan pedidos',
      });
    } catch (err) {
      console.error('[Admin] Error actualizando estado:', err);
      res.status(500).json({ error: 'Error al cambiar el estado del restaurante' });
    }
  });

  // ─── GET /api/admin/menu ── Menú del restaurante ─────────────────────────

  router.get('/menu', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const menu = await gloriaFoodService.getMenu();
      res.json(menu);
    } catch (err) {
      console.error('[Admin] Error obteniendo menú:', err);
      res.status(500).json({ error: 'Error al obtener el menú' });
    }
  });

  return router;
}
