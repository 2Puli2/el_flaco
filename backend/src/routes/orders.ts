import { Router, Request, Response } from 'express';
import { Server as SocketIOServer } from 'socket.io';
import { requireAdmin } from '../middleware/auth.middleware';
import { ordersStore, Order } from '../models/order.model';
import { gloriaFoodService } from '../services/gloria-food.service';
import { simphonyService } from '../services/simphony.service';

/**
 * API REST de gestión de pedidos (protegida con JWT de admin).
 */
export function createOrdersRouter(io: SocketIOServer): Router {
  const router = Router();
  router.use(requireAdmin);

  // ─── GET /api/orders ── Lista de pedidos ──────────────────────────────────

  router.get('/', (_req: Request, res: Response) => {
    const orders = Array.from(ordersStore.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    res.json(orders);
  });

  // ─── GET /api/orders/:id ── Pedido individual ─────────────────────────────

  router.get('/:id', (req: Request, res: Response) => {
    const order = ordersStore.get(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }
    res.json(order);
  });

  // ─── PUT /api/orders/:id/accept ── Aceptar pedido → imprimir en TPV ───────

  router.put('/:id/accept', async (req: Request, res: Response) => {
    const order = ordersStore.get(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }
    if (order.status === 'cancelled') {
      res.status(400).json({ error: 'No se puede aceptar un pedido cancelado' });
      return;
    }

    const estimatedMinutes: number = req.body.estimatedMinutes ?? 30;

    try {
      // 1. Confirmar en GloriaFood
      if (order.gloriaFoodOrderId) {
        await gloriaFoodService.acceptOrder(order.gloriaFoodOrderId, estimatedMinutes);
      }

      // 2. Enviar al TPV (Oracle Simphony GI)
      const { checkId } = await simphonyService.sendOrderToTPV(order);

      // 3. Actualizar estado local
      order.status = 'accepted';
      order.estimatedTime = estimatedMinutes;
      order.tpvPrinted = true;
      order.updatedAt = new Date();
      ordersStore.set(order.id, order);

      // 4. Notificar en tiempo real
      io.emit('order:updated', order);

      res.json({
        success: true,
        order,
        tpvCheckId: checkId,
        message: `Pedido aceptado y enviado al TPV (${estimatedMinutes} min estimados)`,
      });
    } catch (err) {
      console.error('[Orders] Error al aceptar pedido:', err);
      res.status(500).json({ error: 'Error al aceptar el pedido' });
    }
  });

  // ─── PUT /api/orders/:id/cancel ── Cancelar pedido ───────────────────────

  router.put('/:id/cancel', async (req: Request, res: Response) => {
    const order = ordersStore.get(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }

    const reason: string = req.body.reason ?? 'Cancelado por el restaurante';

    try {
      if (order.gloriaFoodOrderId) {
        await gloriaFoodService.cancelOrder(order.gloriaFoodOrderId, reason);
      }

      order.status = 'cancelled';
      order.updatedAt = new Date();
      ordersStore.set(order.id, order);

      io.emit('order:updated', order);
      res.json({ success: true, order });
    } catch (err) {
      console.error('[Orders] Error al cancelar pedido:', err);
      res.status(500).json({ error: 'Error al cancelar el pedido' });
    }
  });

  // ─── PUT /api/orders/:id ── Modificar pedido ──────────────────────────────

  router.put('/:id', (req: Request, res: Response) => {
    const order = ordersStore.get(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }

    // Campos modificables
    if (req.body.items !== undefined) {
      order.items = req.body.items;
      // Recalcular subtotal y total
      order.subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
      order.total = order.subtotal + order.deliveryFee;
    }
    if (req.body.customer !== undefined) {
      order.customer = { ...order.customer, ...req.body.customer };
    }
    if (req.body.estimatedTime !== undefined) {
      order.estimatedTime = req.body.estimatedTime;
    }
    if (req.body.notes !== undefined) {
      order.notes = req.body.notes;
    }
    if (req.body.status !== undefined) {
      order.status = req.body.status;
    }

    order.updatedAt = new Date();
    ordersStore.set(order.id, order);

    io.emit('order:updated', order);
    res.json({ success: true, order });
  });

  // ─── PUT /api/orders/:id/status ── Cambiar estado manualmente ────────────

  router.put('/:id/status', (req: Request, res: Response) => {
    const order = ordersStore.get(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }

    order.status = req.body.status;
    order.updatedAt = new Date();
    ordersStore.set(order.id, order);

    io.emit('order:updated', order);
    res.json({ success: true, order });
  });

  return router;
}
