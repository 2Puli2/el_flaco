import axios, { AxiosInstance } from 'axios';
import { env } from '../config/environment';
import { Order } from '../models/order.model';

/**
 * Servicio de integración con Oracle Simphony Guest Interface (SIMGI).
 *
 * El flujo es:
 *  1. Autenticarse → obtener token
 *  2. Crear un "Check" (ticket) en Simphony con los ítems del pedido
 *  3. Simphony envía la orden a la impresora del TPV físico
 *
 * Documentación oficial:
 * https://docs.oracle.com/en/industries/food-beverage/simphony/simgi/
 */
export class SimphonyService {
  private client: AxiosInstance;
  private cachedToken: string | null = null;
  private tokenExpiry = 0;

  constructor() {
    this.client = axios.create({
      baseURL: env.simphony.baseUrl,
      timeout: 15_000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
  }

  // ─── Autenticación ────────────────────────────────────────────────────────

  /**
   * Obtiene (o reutiliza) el token de sesión de Simphony GI.
   * SIMGI Endpoint: POST /api/v1/authenticate
   */
  private async getAuthToken(): Promise<string> {
    if (env.demoMode) return 'demo_simphony_token';

    // Reutilizar si no ha expirado (margen de 60 s)
    if (this.cachedToken && Date.now() < this.tokenExpiry - 60_000) {
      return this.cachedToken;
    }

    const response = await this.client.post<{ token: string; expiresIn: number }>(
      '/api/v1/authenticate',
      {
        username: env.simphony.username,
        password: env.simphony.password,
      },
    );

    this.cachedToken = response.data.token;
    this.tokenExpiry = Date.now() + response.data.expiresIn * 1_000;
    return this.cachedToken!;
  }

  // ─── Envío de pedido al TPV ───────────────────────────────────────────────

  /**
   * Crea un "Check" en Oracle Simphony, lo cual dispara la impresión automática
   * en el TPV físico configurado.
   *
   * SIMGI Endpoint: POST /api/v1/checks
   * Referencia: SIMGI Developer Guide – Create Check
   */
  async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
    if (env.demoMode) {
      console.log(`\n[DEMO TPV] ──── NUEVO PEDIDO RECIBIDO ────`);
      console.log(this.formatTicket(order));
      console.log(`[DEMO TPV] ──────────────────────────────\n`);
      return { checkId: `DEMO-${order.id.substring(0, 8).toUpperCase()}` };
    }

    const token = await this.getAuthToken();

    // Payload según especificación SIMGI – Create Check
    const payload = {
      LocationRef: env.simphony.locationId,
      RevenueCenterRef: env.simphony.revenueCenterId,
      TableObjectNumber: 99, // Mesa virtual para pedidos online
      CheckName: `Online-${order.id.substring(0, 6).toUpperCase()}`,
      OrderType: order.type === 'delivery' ? 'Delivery' : 'Pickup',
      GuestCount: 1,
      Customer: {
        Name: order.customer.name,
        Phone: order.customer.phone,
        Email: order.customer.email,
        Address: order.customer.address ?? '',
      },
      MenuItems: order.items.map((item) => ({
        ItemRef: item.id,
        ItemName: item.name,
        Quantity: item.quantity,
        Price: item.price,
        SpecialInstructions: item.notes ?? '',
      })),
      Totals: {
        SubTotal: order.subtotal,
        ServiceCharge: order.deliveryFee,
        Total: order.total,
      },
      Payment: {
        PaymentType: order.paymentMethod === 'card' ? 'CreditCard' : 'Cash',
        TenderType: order.paymentMethod === 'card' ? 'Visa' : 'Cash',
        AmountPaid: order.paymentStatus === 'paid' ? order.total : 0,
        Paid: order.paymentStatus === 'paid',
      },
    };

    const response = await this.client.post<{ checkId: string; checkNumber: number }>(
      '/api/v1/checks',
      payload,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    console.log(`[Simphony] Check creado: ${response.data.checkId} (#${response.data.checkNumber})`);
    return { checkId: response.data.checkId };
  }

  // ─── Formato de ticket (consola / debug) ──────────────────────────────────

  /**
   * Genera el texto formateado del ticket tal como se imprimiría en el TPV.
   * Útil para modo demo y para logs de auditoría.
   */
  formatTicket(order: Order): string {
    const PAD = 32;
    const divider = '═'.repeat(PAD);

    const padEnd = (str: string, len: number) =>
      str.length >= len ? str.substring(0, len) : str + ' '.repeat(len - str.length);

    const lines: string[] = [
      divider,
      '        🌭 EL FLACO 🌭        ',
      'Calle Mayor 42 · 28001 Madrid',
      divider,
      `Pedido: #${order.id.substring(0, 8).toUpperCase()}`,
      `Fecha:  ${new Date(order.createdAt).toLocaleString('es-ES')}`,
      `Tipo:   ${order.type === 'delivery' ? '🚚 DELIVERY' : '🏪 RECOGIDA EN LOCAL'}`,
      divider,
      `Cliente: ${order.customer.name}`,
      `Tel:     ${order.customer.phone}`,
      ...(order.type === 'delivery'
        ? [
            `Dir:     ${order.customer.address ?? ''}`,
            `         ${order.customer.postalCode ?? ''} ${order.customer.city ?? ''}`,
          ]
        : []),
      divider,
      '           PRODUCTOS',
      divider,
      ...order.items.map(
        (item) =>
          `${item.quantity}x ${padEnd(item.name, 20)} ${(item.price * item.quantity).toFixed(2)}€` +
          (item.notes ? `\n   → ${item.notes}` : ''),
      ),
      divider,
      `${padEnd('Subtotal:', 24)} ${order.subtotal.toFixed(2)}€`,
      ...(order.deliveryFee > 0
        ? [`${padEnd('Envío:', 24)} ${order.deliveryFee.toFixed(2)}€`]
        : []),
      `${padEnd('TOTAL:', 24)} ${order.total.toFixed(2)}€`,
      divider,
      `Pago: ${order.paymentMethod === 'card' ? '💳 TARJETA VISA (PAGADO)' : '💵 EFECTIVO'}`,
      ...(order.estimatedTime
        ? [`Tiempo estimado: ${order.estimatedTime} minutos`]
        : []),
      ...(order.customer.notes ? [divider, `Notas: ${order.customer.notes}`] : []),
      divider,
    ];

    return lines.join('\n');
  }
}

export const simphonyService = new SimphonyService();
