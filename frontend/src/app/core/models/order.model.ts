export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'out_delivery'
  | 'delivered'
  | 'cancelled';

export type OrderType = 'delivery' | 'pickup';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface CustomerForm {
  name: string;
  phone: string;
  email: string;
  orderType: OrderType;
  address?: string;
  city?: string;
  postalCode?: string;
  notes?: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  type: OrderType;
  customer: {
    name: string;
    phone: string;
    email: string;
    address?: string;
    city?: string;
    postalCode?: string;
    notes?: string;
  };
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'card' | 'cash';
  createdAt: string;
  updatedAt: string;
  estimatedTime?: number;
  tpvPrinted: boolean;
  notes?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending:      'Pendiente',
  accepted:     'Aceptado',
  preparing:    'Preparando',
  ready:        'Listo',
  out_delivery: 'En camino',
  delivered:    'Entregado',
  cancelled:    'Cancelado',
};

export const ORDER_STATUS_ICONS: Record<OrderStatus, string> = {
  pending:      '⏳',
  accepted:     '✅',
  preparing:    '👨‍🍳',
  ready:        '📦',
  out_delivery: '🚚',
  delivered:    '🎉',
  cancelled:    '❌',
};
