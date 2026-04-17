import { Injectable, signal, computed } from '@angular/core';
import { CartItem } from '../models/order.model';
import { MenuProduct } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  // ─── Estado reactivo con Signals ─────────────────────────────────────────
  private readonly _items = signal<CartItem[]>(this.loadFromStorage());
  private readonly _deliveryFee = signal<number>(2.0);

  // ─── Señales de solo lectura expuestas al exterior ────────────────────────
  readonly items        = this._items.asReadonly();
  readonly deliveryFee  = this._deliveryFee.asReadonly();
  readonly count        = computed(() => this._items().reduce((s, i) => s + i.quantity, 0));
  readonly subtotal     = computed(() => this._items().reduce((s, i) => s + i.price * i.quantity, 0));
  readonly total        = computed(() => this.subtotal() + this._deliveryFee());
  readonly isEmpty      = computed(() => this._items().length === 0);

  // ─── Operaciones ─────────────────────────────────────────────────────────

  addItem(product: MenuProduct, notes?: string): void {
    const current = this._items();
    const idx = current.findIndex((i) => i.id === product.id && i.notes === notes);

    if (idx >= 0) {
      const updated = [...current];
      updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
      this._items.set(updated);
    } else {
      this._items.set([
        ...current,
        { id: product.id, name: product.name, price: product.price, quantity: 1, notes },
      ]);
    }
    this.persist();
  }

  removeItem(itemId: string): void {
    this._items.update((items) => items.filter((i) => i.id !== itemId));
    this.persist();
  }

  updateQuantity(itemId: string, qty: number): void {
    if (qty <= 0) { this.removeItem(itemId); return; }
    this._items.update((items) => items.map((i) => (i.id === itemId ? { ...i, quantity: qty } : i)));
    this.persist();
  }

  clearCart(): void {
    this._items.set([]);
    localStorage.removeItem('ef-cart');
  }

  setDeliveryFee(fee: number): void {
    this._deliveryFee.set(fee);
  }

  // ─── Persistencia ─────────────────────────────────────────────────────────

  private persist(): void {
    localStorage.setItem('ef-cart', JSON.stringify(this._items()));
  }

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem('ef-cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}
