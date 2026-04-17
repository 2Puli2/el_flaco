import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="checkout-page container">
      <h1 class="checkout-page__title">Finalizar pedido</h1>

      @if (cart.isEmpty()) {
        <p>Tu carrito está vacío. <a (click)="goMenu()" style="cursor:pointer;color:var(--color-primary)">Ver carta →</a></p>
      } @else {
        <div class="checkout-layout">
          <!-- FORMULARIO ───────────────────────────── -->
          <form [formGroup]="form" (ngSubmit)="placeOrder()" class="checkout-form">

            <!-- Tipo de pedido -->
            <section class="form-section">
              <h2>Tipo de entrega</h2>
              <div class="order-type-toggle">
                <button type="button"
                  [class.active]="form.get('orderType')?.value === 'delivery'"
                  (click)="form.get('orderType')?.setValue('delivery')">
                  🚚 A domicilio
                </button>
                <button type="button"
                  [class.active]="form.get('orderType')?.value === 'pickup'"
                  (click)="form.get('orderType')?.setValue('pickup')">
                  🏪 Recoger en local
                </button>
              </div>
            </section>

            <!-- Datos personales -->
            <section class="form-section">
              <h2>Tus datos</h2>
              <div class="form-grid">
                <div class="form-field">
                  <label>Nombre completo *</label>
                  <input formControlName="name" type="text" placeholder="María García" />
                </div>
                <div class="form-field">
                  <label>Teléfono *</label>
                  <input formControlName="phone" type="tel" placeholder="600 123 456" />
                </div>
                <div class="form-field form-field--full">
                  <label>Email *</label>
                  <input formControlName="email" type="email" placeholder="tu@email.com" />
                </div>
              </div>
            </section>

            <!-- Dirección de envío (solo delivery) -->
            @if (form.get('orderType')?.value === 'delivery') {
              <section class="form-section">
                <h2>Dirección de entrega</h2>
                <div class="form-grid">
                  <div class="form-field form-field--full">
                    <label>Dirección *</label>
                    <input formControlName="address" type="text" placeholder="Calle Gran Vía 15, 2ºA" />
                  </div>
                  <div class="form-field">
                    <label>Ciudad *</label>
                    <input formControlName="city" type="text" placeholder="Madrid" />
                  </div>
                  <div class="form-field">
                    <label>Código postal *</label>
                    <input formControlName="postalCode" type="text" placeholder="28013" />
                  </div>
                </div>
              </section>
            }

            <!-- Notas -->
            <section class="form-section">
              <h2>Notas adicionales</h2>
              <div class="form-field">
                <textarea formControlName="notes" rows="3"
                  placeholder="Sin mostaza, sin cebolla, etc."></textarea>
              </div>
            </section>

            <!-- Pago -->
            <section class="form-section">
              <h2>💳 Pago con tarjeta Visa</h2>
              <div class="payment-info">
                <p>
                  El pago se procesará de forma segura a través de
                  <strong>GloriaFood</strong> con encriptación SSL.
                  Aceptamos Visa, Mastercard y tarjetas de débito.
                </p>
                <div class="payment-icons">
                  <span class="payment-icon">VISA</span>
                  <span class="payment-icon">MC</span>
                  <span class="payment-icon">🔒 SSL</span>
                </div>
              </div>
            </section>

            <button type="submit" class="btn btn-primary btn--full btn--lg"
              [disabled]="form.invalid || submitting()">
              @if (submitting()) { Procesando... } @else { Confirmar y pagar {{ cart.total().toFixed(2) }}€ }
            </button>

            @if (errorMsg()) {
              <p class="error-msg">⚠️ {{ errorMsg() }}</p>
            }
          </form>

          <!-- RESUMEN ──────────────────────────────── -->
          <aside class="checkout-summary">
            <h2>Tu pedido</h2>
            @for (item of cart.items(); track item.id) {
              <div class="summary-item">
                <span>{{ item.quantity }}× {{ item.name }}</span>
                <span>{{ (item.price * item.quantity).toFixed(2) }}€</span>
              </div>
            }
            <hr />
            <div class="summary-item">
              <span>Subtotal</span>
              <span>{{ cart.subtotal().toFixed(2) }}€</span>
            </div>
            @if (form.get('orderType')?.value === 'delivery') {
              <div class="summary-item">
                <span>Envío</span>
                <span>{{ cart.deliveryFee().toFixed(2) }}€</span>
              </div>
            }
            <div class="summary-item summary-item--total">
              <span>Total</span>
              <strong>{{ getTotal() }}€</strong>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .checkout-page {
        padding: 2.5rem 1.5rem 4rem;
        &__title { font-size: 2rem; font-weight: 800; margin-bottom: 2rem; }
      }

      .checkout-layout {
        display: grid;
        grid-template-columns: 1fr 340px;
        gap: 2rem;
        align-items: start;
        @media (max-width: 900px) { grid-template-columns: 1fr; }
      }

      .form-section {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1.5rem;
        margin-bottom: 1.25rem;
        h2 { font-size: 1rem; font-weight: 700; margin-bottom: 1rem; }
      }

      .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        @media (max-width: 600px) { grid-template-columns: 1fr; }
      }

      .form-field {
        display: flex;
        flex-direction: column;
        gap: .375rem;
        &--full { grid-column: 1 / -1; }

        label { font-size: .8125rem; font-weight: 600; color: var(--color-text-muted); }
        input, textarea {
          padding: .625rem .875rem;
          border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md);
          font-size: .9375rem;
          font-family: inherit;
          background: var(--color-bg);
          transition: border-color .15s;
          &:focus { outline: none; border-color: var(--color-primary); }
        }
        textarea { resize: vertical; min-height: 80px; }
      }

      .order-type-toggle {
        display: flex;
        gap: .75rem;
        button {
          flex: 1; padding: .75rem; border: 2px solid var(--color-border);
          border-radius: var(--radius-md); background: var(--color-bg);
          font-size: .9375rem; font-weight: 600; cursor: pointer;
          transition: all .15s;
          &.active { border-color: var(--color-primary); background: rgba(192,57,43,.06); color: var(--color-primary); }
          &:hover:not(.active) { border-color: #ccc; }
        }
      }

      .payment-info {
        background: #F0FDF4;
        border: 1px solid #BBF7D0;
        border-radius: var(--radius-md);
        padding: 1rem;
        p { font-size: .875rem; color: #166534; margin-bottom: .75rem; }
      }
      .payment-icons { display: flex; gap: .5rem; }
      .payment-icon {
        padding: .25rem .625rem;
        background: #fff;
        border: 1px solid #BBF7D0;
        border-radius: var(--radius-sm);
        font-size: .75rem;
        font-weight: 700;
        color: #166534;
      }

      .btn--full { width: 100%; justify-content: center; margin-top: .5rem; }
      .btn--lg   { padding: .875rem 1.75rem; font-size: 1rem; }

      .error-msg {
        color: var(--color-error);
        font-size: .875rem;
        margin-top: .75rem;
        text-align: center;
      }

      .checkout-summary {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1.5rem;
        position: sticky;
        top: 80px;
        h2 { font-size: 1rem; font-weight: 700; margin-bottom: 1rem; }
      }

      .summary-item {
        display: flex;
        justify-content: space-between;
        font-size: .875rem;
        padding: .375rem 0;
        color: var(--color-text-muted);
        &--total { font-size: 1rem; font-weight: 700; color: var(--color-text); padding-top: .75rem; }
      }
      hr { border: none; border-top: 1px solid var(--color-border); margin: .625rem 0; }
    `,
  ],
})
export class CheckoutComponent implements OnInit {
  readonly cart = inject(CartService);
  private readonly fb     = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMsg   = signal('');

  form = this.fb.group({
    orderType:  ['delivery'],
    name:       ['', Validators.required],
    phone:      ['', Validators.required],
    email:      ['', [Validators.required, Validators.email]],
    address:    [''],
    city:       [''],
    postalCode: [''],
    notes:      [''],
  });

  ngOnInit(): void {
    if (this.cart.isEmpty()) this.router.navigate(['/menu']);
  }

  getTotal(): string {
    const type = this.form.get('orderType')?.value;
    const fee  = type === 'delivery' ? this.cart.deliveryFee() : 0;
    return (this.cart.subtotal() + fee).toFixed(2);
  }

  placeOrder(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.submitting.set(true);
    this.errorMsg.set('');

    // En producción aquí se llama a GloriaFood checkout API.
    // Para la demo, simulamos un delay y redirigimos a confirmación.
    setTimeout(() => {
      this.cart.clearCart();
      this.submitting.set(false);
      this.router.navigate(['/pedido-confirmado']);
    }, 1800);
  }

  goMenu(): void { this.router.navigate(['/menu']); }
}
