import axios, { AxiosInstance } from 'axios';
import crypto from 'crypto';
import { env } from '../config/environment';

/**
 * Servicio de integración con la API de GloriaFood.
 * Gestiona el estado del restaurante, menú y ciclo de vida de los pedidos.
 *
 * Documentación: https://www.gloriaFood.com/developer
 */
export class GloriaFoodService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: env.gloriaFood.baseUrl,
      headers: {
        Authorization: `Bearer ${env.gloriaFood.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10_000,
    });
  }

  // ─── Estado del restaurante ───────────────────────────────────────────────

  /**
   * Abre o cierra el restaurante en GloriaFood (deja de aceptar pedidos online)
   */
  async setRestaurantStatus(open: boolean): Promise<void> {
    if (env.demoMode) {
      console.log(`[DEMO GloriaFood] Restaurante → ${open ? '🟢 ABIERTO' : '🔴 CERRADO'}`);
      return;
    }
    await this.client.put(`/restaurants/${env.gloriaFood.restaurantId}/status`, {
      isOpen: open,
    });
  }

  // ─── Menú ─────────────────────────────────────────────────────────────────

  /**
   * Obtiene las categorías y productos del menú desde GloriaFood.
   * En modo demo devuelve datos simulados.
   */
  async getMenu(): Promise<MenuCategory[]> {
    if (env.demoMode) {
      return getMockMenu();
    }
    const response = await this.client.get<MenuCategory[]>(
      `/restaurants/${env.gloriaFood.restaurantId}/menu`,
    );
    return response.data;
  }

  // ─── Gestión de pedidos ──────────────────────────────────────────────────

  /**
   * Acepta un pedido pendiente y comunica el tiempo estimado de entrega.
   */
  async acceptOrder(gloriaFoodOrderId: string, estimatedMinutes: number): Promise<void> {
    if (env.demoMode) {
      console.log(
        `[DEMO GloriaFood] Pedido ${gloriaFoodOrderId} → ACEPTADO (${estimatedMinutes} min)`,
      );
      return;
    }
    await this.client.put(`/orders/${gloriaFoodOrderId}/accept`, {
      estimatedDeliveryTime: estimatedMinutes,
    });
  }

  /**
   * Cancela un pedido con un motivo (opcional).
   */
  async cancelOrder(gloriaFoodOrderId: string, reason?: string): Promise<void> {
    if (env.demoMode) {
      console.log(`[DEMO GloriaFood] Pedido ${gloriaFoodOrderId} → CANCELADO: ${reason}`);
      return;
    }
    await this.client.put(`/orders/${gloriaFoodOrderId}/cancel`, {
      reason: reason ?? 'Cancelado por el restaurante',
    });
  }

  // ─── Webhook ──────────────────────────────────────────────────────────────

  /**
   * Valida la firma HMAC-SHA256 que GloriaFood adjunta en cada webhook.
   * En modo demo siempre devuelve true.
   */
  validateWebhookSignature(rawPayload: string, signature: string): boolean {
    if (env.demoMode) return true;
    const expected = crypto
      .createHmac('sha256', env.gloriaFood.webhookSecret)
      .update(rawPayload)
      .digest('hex');
    return signature === `sha256=${expected}`;
  }
}

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface MenuProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  isVegan?: boolean;
  isSpicy?: boolean;
  allergens?: string[];
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuProduct[];
}

// ─── Mock data (modo demo) ────────────────────────────────────────────────────

function getMockMenu(): MenuCategory[] {
  return [
    {
      id: 'cat-frankfurts',
      name: '🌭 Frankfurts',
      items: [
        {
          id: 'f1',
          name: 'Frankfurt Clásico',
          description: 'Frankfurt con mostaza artesanal y ketchup de tomate natural.',
          price: 4.5,
          allergens: ['gluten', 'mostaza'],
        },
        {
          id: 'f2',
          name: 'Frankfurt Especial',
          description: 'Frankfurt con cebolla caramelizada, bacon crujiente y queso fundido.',
          price: 5.5,
          allergens: ['gluten', 'lácteos'],
        },
        {
          id: 'f3',
          name: 'Frankfurt NY Style',
          description: 'Estilo Nueva York: sauerkraut, mostaza americana y cebolla asada.',
          price: 6.0,
          allergens: ['gluten', 'mostaza'],
        },
        {
          id: 'f4',
          name: 'Frankfurt Picante 🌶️',
          description: 'Frankfurt con jalapeños frescos, sriracha y queso cheddar.',
          price: 5.0,
          isSpicy: true,
          allergens: ['gluten', 'lácteos'],
        },
        {
          id: 'f5',
          name: 'Frankfurt Vegano 🌱',
          description: 'Salchicha vegana con aguacate cremoso, tomate y verduras frescas.',
          price: 5.5,
          isVegan: true,
          allergens: ['gluten'],
        },
      ],
    },
    {
      id: 'cat-extras',
      name: '🍟 Acompañamientos',
      items: [
        {
          id: 'e1',
          name: 'Patatas Fritas',
          description: 'Crujientes patatas fritas recién hechas con sal marina.',
          price: 2.5,
          allergens: [],
        },
        {
          id: 'e2',
          name: 'Aros de Cebolla',
          description: 'Aros de cebolla rebozados, crujientes y dorados.',
          price: 3.0,
          allergens: ['gluten'],
        },
        {
          id: 'e3',
          name: 'Ensalada Fresca',
          description: 'Ensalada de temporada con vinagreta de mostaza antigua.',
          price: 3.5,
          isVegan: true,
          allergens: ['mostaza'],
        },
      ],
    },
    {
      id: 'cat-bebidas',
      name: '🥤 Bebidas',
      items: [
        {
          id: 'b1',
          name: 'Refresco',
          description: 'Coca-Cola, Fanta Naranja, Fanta Limón o Sprite (33cl)',
          price: 1.5,
          allergens: [],
        },
        {
          id: 'b2',
          name: 'Cerveza',
          description: 'Mahou Cinco Estrellas bien fría (33cl)',
          price: 2.5,
          allergens: ['gluten'],
        },
        {
          id: 'b3',
          name: 'Agua Mineral',
          description: 'Bezoya natural o con gas (50cl)',
          price: 1.0,
          allergens: [],
        },
        {
          id: 'b4',
          name: 'Zumo Natural',
          description: 'Naranja exprimida al momento',
          price: 2.5,
          isVegan: true,
          allergens: [],
        },
      ],
    },
  ];
}

export const gloriaFoodService = new GloriaFoodService();
