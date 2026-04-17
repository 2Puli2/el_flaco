import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Server as SocketIOServer } from 'socket.io';
import { gloriaFoodService } from '../services/gloria-food.service';
import { simphonyService } from '../services/simphony.service';
import { ordersStore, Order } from '../models/order.model';

/**
 * Rutas de webhook.
 * GloriaFood envía eventos POST cuando hay nuevos pedidos, cancelaciones, etc.
 * Configura la URL del webhook en tu dashboard de GloriaFood:
 *   https://TU_DOMINIO/webhook/gloria-food
 */
export function createWebhookRouter(io: SocketIOServer): Router {
  const router = Router();

  // ─── Webhook principal de GloriaFood ─────────────────────────────────────

  router.post('/gloria-food', async (req: Request, res: Response) => {
    const signature = (req.headers['x-gloria-signature'] as string) ?? '';
    const rawBody = JSON.stringify(req.body);

    if (!gloriaFoodService.validateWebhookSignature(rawBody, signature)) {
      console.error('[Webhook] ❌ Firma inválida, petición rechazada.');
      res.status(401).json({ error: 'Firma inválida' });
      return;
    }

    const event = req.body;
    console.log(`[Webhook] 📩 Evento recibido: ${event.type}`);

    try {
      switch (event.type) {
        // ── Nuevo pedido ────────────────────────────────────────────────────
        case 'order.new':
        case 'order.created': {
          const raw = event.data ?? event.order ?? {};

          const order: Order = {
            id: uuidv4(),
            gloriaFoodOrderId: raw.id ?? raw.orderId,
            status: 'pending',
            type: raw.orderType === 'delivery' ? 'delivery' : 'pickup',
            customer: {
              name: raw.customer?.name ?? 'Cliente',
              phone: raw.customer?.phone ?? '',
              email: raw.customer?.email ?? '',
              address: raw.deliveryAddress?.street,
              city: raw.deliveryAddress?.city,
              postalCode: raw.deliveryAddress?.postalCode,
              notes: raw.customerNotes,
            },
            items: (raw.items ?? []).map((item: any) => ({
              id: item.id ?? item.itemId ?? uuidv4(),
              name: item.name,
              quantity: item.quantity,
              price: parseFloat(item.price ?? item.unitPrice ?? 0),
              notes: item.notes,
            })),
            subtotal: parseFloat(raw.subtotal ?? 0),
            deliveryFee: parseFloat(raw.deliveryFee ?? 0),
            total: parseFloat(raw.total ?? 0),
            paymentStatus: raw.paymentStatus === 'paid' ? 'paid' : 'pending',
            paymentMethod: raw.paymentMethod === 'card' ? 'card' : 'cash',
            createdAt: new Date(),
            updatedAt: new Date(),
            tpvPrinted: false,
          };

          ordersStore.set(order.id, order);

          // Notificar al panel admin en tiempo real
          io.emit('order:new', order);
          console.log(`[Webhook] ✅ Nuevo pedido registrado: ${order.id}`);
          break;
        }

        // ── Pedido cancelado desde GloriaFood ───────────────────────────────
        case 'order.cancelled': {
          const gloriaId = event.data?.orderId ?? event.order?.id;
          if (gloriaId) {
            for (const [id, order] of ordersStore.entries()) {
              if (order.gloriaFoodOrderId === gloriaId) {
                order.status = 'cancelled';
                order.updatedAt = new Date();
                ordersStore.set(id, order);
                io.emit('order:updated', order);
                console.log(`[Webhook] Pedido ${id} cancelado desde GloriaFood.`);
                break;
              }
            }
          }
          break;
        }

        default:
          console.log(`[Webhook] ℹ️  Evento sin manejar: ${event.type}`);
      }

      res.status(200).json({ received: true });
    } catch (err) {
      console.error('[Webhook] Error procesando evento:', err);
      res.status(500).json({ error: 'Error interno procesando el webhook' });
    }
  });

  // ─── Simulador de pedido (solo DEMO_MODE) ─────────────────────────────────

  router.post('/demo/simulate-order', async (req: Request, res: Response) => {
    if (process.env['DEMO_MODE'] === 'false') {
      res.status(403).json({ error: 'Solo disponible en modo demo.' });
      return;
    }

    const order: Order = {
      id: uuidv4(),
      status: 'pending',
      type: req.body.type ?? 'delivery',
      customer: {
        name: req.body.customer?.name ?? 'María García',
        phone: req.body.customer?.phone ?? '600 123 456',
        email: req.body.customer?.email ?? 'maria@example.com',
        address: req.body.customer?.address ?? 'Calle Gran Vía 15, 2ºA',
        city: req.body.customer?.city ?? 'Madrid',
        postalCode: req.body.customer?.postalCode ?? '28013',
        notes: req.body.customer?.notes ?? '',
      },
      items: req.body.items ?? [
        { id: 'f2', name: 'Frankfurt Especial', quantity: 2, price: 5.5 },
        { id: 'e1', name: 'Patatas Fritas', quantity: 1, price: 2.5 },
        { id: 'b2', name: 'Cerveza', quantity: 2, price: 2.5 },
      ],
      subtotal: 18.5,
      deliveryFee: 2.0,
      total: 20.5,
      paymentStatus: 'paid',
      paymentMethod: 'card',
      createdAt: new Date(),
      updatedAt: new Date(),
      tpvPrinted: false,
    };

    ordersStore.set(order.id, order);
    io.emit('order:new', order);

    console.log(`[DEMO] 🧪 Pedido simulado creado: ${order.id}`);
    res.json({ success: true, order });
  });

  return router;
}
