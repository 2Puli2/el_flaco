import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { CartService } from '../../core/services/cart.service';
import { MenuCategory, MenuProduct } from '../../core/models/product.model';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="menu-page container">
      <header class="menu-page__header">
        <h1>🌭 Nuestra Carta</h1>
        <p class="text-muted">Todos los frankfurts se sirven en pan artesanal recién horneado</p>
      </header>

      @if (loading()) {
        <div class="loading">
          <span>Cargando carta...</span>
        </div>
      } @else {
        @for (category of menu(); track category.id) {
          <section class="menu-section">
            <h2 class="menu-section__title">{{ category.name }}</h2>
            <div class="products-grid">
              @for (product of category.items; track product.id) {
                <article class="product-card" [class.product-card--unavailable]="product.available === false">
                  <div class="product-card__body">
                    <div class="product-card__badges">
                      @if (product.isVegan) {
                        <span class="badge-tag badge-tag--vegan">🌱 Vegano</span>
                      }
                      @if (product.isSpicy) {
                        <span class="badge-tag badge-tag--spicy">🌶️ Picante</span>
                      }
                    </div>
                    <h3 class="product-card__name">{{ product.name }}</h3>
                    <p class="product-card__desc">{{ product.description }}</p>
                    @if (product.allergens?.length) {
                      <p class="product-card__allergens">
                        ⚠️ Alérgenos: {{ product.allergens!.join(', ') }}
                      </p>
                    }
                  </div>

                  <div class="product-card__footer">
                    <span class="product-card__price">{{ product.price.toFixed(2) }}€</span>
                    <button
                      class="btn btn-primary btn--sm"
                      (click)="addToCart(product)"
                      [disabled]="product.available === false"
                    >
                      {{ getQty(product.id) > 0 ? '+ Añadir (' + getQty(product.id) + ')' : 'Añadir' }}
                    </button>
                  </div>
                </article>
              }
            </div>
          </section>
        }
      }

      <!-- Flotante: ir al carrito -->
      @if (cart.count() > 0) {
        <div class="cart-float">
          <a routerLink="/carrito" class="cart-float__btn">
            🛒 Ver pedido ({{ cart.count() }} items) —
            <strong>{{ cart.total().toFixed(2) }}€</strong>
          </a>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .menu-page {
        padding: 2.5rem 1.5rem 8rem;
      }

      .menu-page__header {
        margin-bottom: 2.5rem;
        h1 { font-size: 2.25rem; font-weight: 800; margin-bottom: .5rem; }
      }

      .loading {
        text-align: center;
        padding: 4rem;
        color: var(--color-text-muted);
        font-size: 1.125rem;
      }

      .menu-section {
        margin-bottom: 3rem;

        &__title {
          font-size: 1.375rem;
          font-weight: 700;
          margin-bottom: 1.25rem;
          padding-bottom: .625rem;
          border-bottom: 2px solid var(--color-border);
        }
      }

      .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }

      .product-card {
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        border: 1px solid var(--color-border);
        box-shadow: var(--shadow-sm);
        display: flex;
        flex-direction: column;
        transition: box-shadow .2s, transform .2s;

        &:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
        &--unavailable { opacity: .5; pointer-events: none; }

        &__body {
          padding: 1.25rem;
          flex: 1;
        }

        &__badges {
          display: flex;
          gap: .375rem;
          margin-bottom: .625rem;
        }

        &__name {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: .375rem;
        }

        &__desc {
          font-size: .875rem;
          color: var(--color-text-muted);
          line-height: 1.55;
          margin-bottom: .5rem;
        }

        &__allergens {
          font-size: .75rem;
          color: var(--color-warning);
        }

        &__footer {
          padding: 1rem 1.25rem;
          border-top: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: .75rem;
        }

        &__price {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--color-primary);
        }
      }

      .badge-tag {
        font-size: .7rem;
        font-weight: 600;
        padding: .2rem .5rem;
        border-radius: 999px;
        &--vegan { background: #D1FAE5; color: #065F46; }
        &--spicy { background: #FEE2E2; color: #991B1B; }
      }

      .btn--sm { padding: .4rem .875rem; font-size: .875rem; }

      .cart-float {
        position: fixed;
        bottom: 1.5rem;
        left: 50%;
        transform: translateX(-50%);
        z-index: 50;

        &__btn {
          display: flex;
          align-items: center;
          gap: .5rem;
          background: var(--color-primary);
          color: #fff;
          padding: 1rem 2rem;
          border-radius: 999px;
          font-size: .9375rem;
          font-weight: 600;
          box-shadow: 0 8px 24px rgba(192,57,43,.35);
          text-decoration: none;
          white-space: nowrap;
          transition: background .15s, transform .15s;
          &:hover { background: var(--color-primary-dark); transform: translateY(-2px); text-decoration: none; }
        }
      }
    `,
  ],
})
export class MenuComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  readonly cart = inject(CartService);

  readonly menu    = signal<MenuCategory[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.orderService.getMenu().subscribe({
      next: (data) => { this.menu.set(data); this.loading.set(false); },
      error: ()     => this.loading.set(false),
    });
  }

  addToCart(product: MenuProduct): void {
    this.cart.addItem(product);
  }

  getQty(productId: string): number {
    return this.cart.items().find((i) => i.id === productId)?.quantity ?? 0;
  }
}
