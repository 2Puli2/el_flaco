import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="confirmation container">
      <div class="confirmation__card">
        <span class="confirmation__icon">🎉</span>
        <h1>¡Pedido confirmado!</h1>
        <p class="confirmation__sub">
          Tu pedido ha sido recibido y está siendo preparado.
          Recibirás una confirmación en tu email en breve.
        </p>

        <div class="confirmation__steps">
          @for (step of steps; track step.icon) {
            <div class="step">
              <span class="step__icon">{{ step.icon }}</span>
              <p class="step__label">{{ step.label }}</p>
            </div>
          }
        </div>

        <div class="confirmation__info">
          <p>⏱️ Tiempo estimado de entrega: <strong>30 – 45 minutos</strong></p>
          <p>📞 Cualquier duda llámanos: <strong>+34 91 234 56 78</strong></p>
        </div>

        <a routerLink="/" class="btn btn-primary">Volver al inicio</a>
        <a routerLink="/menu" class="btn btn-outline" style="margin-left:.75rem">Hacer otro pedido</a>
      </div>
    </div>
  `,
  styles: [
    `
      .confirmation {
        min-height: 70vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 3rem 1.5rem;
      }

      .confirmation__card {
        background: var(--color-surface);
        border-radius: var(--radius-xl);
        padding: 3rem;
        text-align: center;
        max-width: 560px;
        width: 100%;
        box-shadow: var(--shadow-lg);
        border: 1px solid var(--color-border);
      }

      .confirmation__icon {
        font-size: 4rem;
        display: block;
        margin-bottom: 1rem;
      }

      h1 {
        font-size: 2rem;
        font-weight: 800;
        margin-bottom: .75rem;
      }

      .confirmation__sub {
        color: var(--color-text-muted);
        margin-bottom: 2rem;
        line-height: 1.7;
      }

      .confirmation__steps {
        display: flex;
        justify-content: center;
        gap: 1.5rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
      }

      .step {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: .375rem;
        &__icon { font-size: 1.75rem; }
        &__label { font-size: .75rem; color: var(--color-text-muted); font-weight: 600; }
      }

      .confirmation__info {
        background: var(--color-bg);
        border-radius: var(--radius-md);
        padding: 1rem 1.5rem;
        margin-bottom: 2rem;
        p { font-size: .9rem; margin-bottom: .375rem; color: var(--color-text-muted); }
      }
    `,
  ],
})
export class OrderConfirmationComponent {
  readonly steps = [
    { icon: '✅', label: 'Pedido recibido' },
    { icon: '🖨️', label: 'Impreso en cocina' },
    { icon: '👨‍🍳', label: 'Preparando' },
    { icon: '🚚', label: 'En camino' },
  ];
}
