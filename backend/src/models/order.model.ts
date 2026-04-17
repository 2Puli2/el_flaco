// ─── Tipos ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'       // Esperando acción del restaurante
  | 'accepted'      // Aceptado
  | 'preparing'     // En preparación
  | 'ready'         // Listo para envío / recogida
  | 'out_delivery'  // En camino (delivery)
  | 'delivered'     // Entregado
  | 'cancelled';    // Cancelado

export type OrderType = 'delivery' | 'pickup';
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed';

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  address?: string;
  city?: string;
  postalCode?: string;
  notes?: string;
}

export interface Order {
  id: string;
  gloriaFoodOrderId?: string;
  status: OrderStatus;
  type: OrderType;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod: 'card' | 'cash';
  createdAt: Date;
  updatedAt: Date;
  estimatedTime?: number; // minutos
  tpvPrinted: boolean;
  notes?: string;
}

// ─── Store en memoria (demo) ──────────────────────────────────────────────────
// En producción reemplazar por base de datos (PostgreSQL / MongoDB)

export const ordersStore: Map<string, Order> = new Map();

export let restaurantOpen = true;

export const setRestaurantOpen = (open: boolean): void => {
  restaurantOpen = open;
};
