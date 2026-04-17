import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/order.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="cart-page container">
      <h1 class="cart-page__title">🛒 Mi Pedido</h1>

      @if (cart.isEmpty()) {
        <div class="empty-state">
          <span class="empty-state__icon">🌭</span>
          <h2>Tu carrito está vacío</h2>
          <p class="text-muted">Añade algunos frankfurts deliciosos para empezar.</p>
          <a routerLink="/menu" class="btn btn-primary">Ver la carta</a>
        </div>
      } @else {
        <div class="cart-layout">
          <!-- Lista de items -->
          <div class="cart-items">
            @for (item of cart.items(); track item.id) {
              <div class="cart-item">
                <div class="cart-item__info">
                  <h3>{{ item.name }}</h3>
                  @if (item.notes) {
                    <p class="cart-item__notes">📝 {{ item.notes }}</p>
                  }
                  <p class="cart-item__price">{{ item.price.toFixed(2) }}€ / ud.</p>
                </div>

                <div class="cart-item__controls">
                  <button class="qty-btn" (click)="dec(item)">−</button>
                  <span class="qty-val">{{ item.quantity }}</span>
                  <button class="qty-btn" (click)="inc(item)">+</button>
                  <button class="remove-btn" (click)="remove(item)" title="Eliminar">🗑️</button>
                </div>

                <div class="cart-item__subtotal">
                  {{ (item.price * item.quantity).toFixed(2) }}€
                </div>
              </div>
            }
          </div>

          <!-- Resumen -->
          <aside class="cart-summary">
            <h2>Resumen del pedido</h2>

            <div class="cart-summary__row">
              <span>Subtotal</span>
              <span>{{ cart.subtotal().toFixed(2) }}€</span>
            </div>
            <div class="cart-summary__row">
              <span>Gastos de envío</span>
              <span>{{ cart.deliveryFee().toFixed(2) }}€</span>
            </div>
            <div class="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <strong>{{ cart.total().toFixed(2) }}€</strong>
            </div>

            <button class="btn btn-primary btn--full" (click)="goCheckout()">
              Finalizar pedido →
            </button>

            <a routerLink="/menu" class="btn btn-outline btn--full" style="margin-top:.75rem">
              ← Seguir comprando
            </a>

            <button class="clear-btn" (click)="clearCart()">Vaciar carrito</button>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .cart-page {
        padding: 2.5rem 1.5rem;
        &__title { font-size: 2rem; font-weight: 800; margin-bottom: 2rem; }
      }

      .empty-state {
        text-align: center;
        padding: 5rem 1rem;
        &__icon { font-size: 4rem; display: block; margin-bottom: 1rem; }
        h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: .5rem; }
        p  { margin-bottom: 1.5rem; }
      }

      .cart-layout {
        display: grid;
        grid-template-columns: 1fr 360px;
        gap: 2rem;
        align-items: start;
        @media (max-width: 900px) { grid-template-columns: 1fr; }
      }

      .cart-items { display: flex; flex-direction: column; gap: 1rem; }

      .cart-item {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1.25rem;
        display: flex;
        align-items: center;
        gap: 1.5rem;

        &__info {
          flex: 1;
          h3 { font-size: .9375rem; font-weight: 700; margin-bottom: .25rem; }
        }
        &__notes { font-size: .8rem; color: var(--color-text-muted); margin-bottom: .25rem; }
        &__price  { font-size: .8rem; color: var(--color-text-muted); }
        &__subtotal { font-size: 1.0625rem; font-weight: 700; color: var(--color-primary); min-width: 60px; text-align: right; }
      }

      .cart-item__controls {
        display: flex;
        align-items: center;
        gap: .5rem;
      }

      .qty-btn {
        width: 32px; height: 32px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-sm);
        background: var(--color-bg);
        font-size: 1.25rem;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        &:hover { border-color: var(--color-primary); color: var(--color-primary); }
      }
      .qty-val { font-weight: 700; min-width: 24px; text-align: center; }
      .remove-btn { background: none; border: none; cursor: pointer; font-size: 1rem; padding: .25rem; opacity: .6; &:hover { opacity: 1; } }

      .cart-summary {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1.5rem;
        box-shadow: var(--shadow-sm);
        position: sticky;
        top: 80px;

        h2 { font-size: 1.125rem; font-weight: 700; margin-bottom: 1.25rem; }

        &__row {
          display: flex;
          justify-content: space-between;
          font-size: .9375rem;
          padding: .625rem 0;
          border-bottom: 1px solid var(--color-border);
          &:last-of-type { border-bottom: none; }
          &--total { font-size: 1.0625rem; font-weight: 700; padding-top: .875rem; }
        }
      }

      .btn--full { width: 100%; justify-content: center; }
      .clear-btn {
        display: block; width: 100%; margin-top: .75rem;
        background: none; border: none; color: var(--color-text-muted);
        font-size: .8125rem; cursor: pointer; text-align: center;
        &:hover { color: var(--color-error); }
      }
    `,
  ],
})
export class CartComponent {
  readonly cart   = inject(CartService);
  private readonly router = inject(Router);

  inc(item: CartItem): void { this.cart.updateQuantity(item.id, item.quantity + 1); }
  dec(item: CartItem): void { this.cart.updateQuantity(item.id, item.quantity - 1); }
  remove(item: CartItem): void { this.cart.removeItem(item.id); }
  clearCart(): void { if (confirm('¿Vaciar el carrito?')) this.cart.clearCart(); }
  goCheckout(): void { this.router.navigate(['/checkout']); }
}
