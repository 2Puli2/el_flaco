import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- HERO ────────────────────────────────────── -->
    <section class="hero">
      <div class="hero__content container">
        <p class="hero__kicker">🌭 Los mejores frankfurts de Madrid</p>
        <h1 class="hero__title">El Flaco</h1>
        <p class="hero__sub">
          Frankfurts artesanales, ingredientes frescos y sabores que no se olvidan.
          Pide a domicilio o recoge en local.
        </p>
        <div class="hero__ctas">
          <a routerLink="/menu" class="btn btn-primary btn--lg">Ver la carta</a>
          <a routerLink="/carrito" class="btn btn-outline btn--lg">Mi pedido</a>
        </div>
      </div>
      <div class="hero__badge">
        <span>Entrega estimada</span>
        <strong>30 – 45 min</strong>
      </div>
    </section>

    <!-- POR QUÉ ELEGIRNOS ───────────────────────── -->
    <section class="features container">
      <div class="features__grid">
        @for (f of features; track f.icon) {
          <div class="feature-card">
            <span class="feature-card__icon">{{ f.icon }}</span>
            <h3>{{ f.title }}</h3>
            <p>{{ f.desc }}</p>
          </div>
        }
      </div>
    </section>

    <!-- QUIÉNES SOMOS ───────────────────────────── -->
    <section class="about container">
      <div class="about__text">
        <h2>Quiénes somos</h2>
        <p>
          El Flaco nació en 2019 con una idea sencilla: hacer el mejor frankfurt de
          Madrid. Nuestro fundador, Carlos — apodado «El Flaco» por sus compañeros —
          lleva más de 15 años experimentando con masas, ahumados y salsas artesanales.
        </p>
        <p>
          Hoy ofrecemos más de 5 variedades de frankfurts, desde el clásico con
          mostaza hasta versiones veganas, picantes y al estilo Nueva York.
          Todo con ingredientes frescos, pan recién horneado y amor por el oficio.
        </p>
        <a routerLink="/menu" class="btn btn-primary">Ver la carta completa</a>
      </div>
      <div class="about__visual">
        <div class="about__emoji-wall">
          <span>🌭</span><span>🍟</span><span>🥤</span>
          <span>🧅</span><span>🧀</span><span>🌶️</span>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      /* ── Hero ──────────────────────────────────── */
      .hero {
        position: relative;
        background: linear-gradient(135deg, #C0392B 0%, #96281B 100%);
        color: #fff;
        padding: 6rem 0 5rem;
        overflow: hidden;

        &::before {
          content: '🌭🌭🌭🌭🌭🌭🌭🌭🌭🌭';
          position: absolute;
          font-size: 4rem;
          opacity: .05;
          letter-spacing: 2rem;
          top: -1rem;
          white-space: nowrap;
          animation: slide 20s linear infinite;
        }
      }

      @keyframes slide {
        from { transform: translateX(0); }
        to   { transform: translateX(-50%); }
      }

      .hero__content {
        position: relative;
        max-width: 680px;
      }

      .hero__kicker {
        font-size: .875rem;
        font-weight: 600;
        letter-spacing: .1em;
        text-transform: uppercase;
        opacity: .85;
        margin-bottom: .75rem;
      }

      .hero__title {
        font-size: clamp(3rem, 8vw, 5.5rem);
        font-weight: 800;
        line-height: 1;
        margin-bottom: 1.25rem;
        letter-spacing: -2px;
      }

      .hero__sub {
        font-size: 1.125rem;
        opacity: .88;
        max-width: 520px;
        margin-bottom: 2rem;
        line-height: 1.7;
      }

      .hero__ctas {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;

        .btn-primary {
          background: #fff;
          color: var(--color-primary);
          &:hover { background: #f5f5f5; }
        }
        .btn-outline {
          border-color: rgba(255,255,255,.6);
          color: #fff;
          &:hover { background: rgba(255,255,255,.15); }
        }
      }

      .btn--lg { padding: .875rem 1.75rem; font-size: 1rem; }

      .hero__badge {
        position: absolute;
        bottom: 2rem;
        right: 2rem;
        background: rgba(255,255,255,.15);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255,255,255,.25);
        border-radius: var(--radius-lg);
        padding: 1rem 1.5rem;
        text-align: center;
        color: #fff;
        span { font-size: .8rem; opacity: .8; display: block; }
        strong { font-size: 1.25rem; }
      }

      /* ── Features ──────────────────────────────── */
      .features {
        padding: 5rem 1.5rem;
      }

      .features__grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1.5rem;
      }

      .feature-card {
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        padding: 2rem 1.5rem;
        text-align: center;
        border: 1px solid var(--color-border);
        box-shadow: var(--shadow-sm);
        transition: box-shadow .2s, transform .2s;
        &:hover { box-shadow: var(--shadow-md); transform: translateY(-3px); }

        &__icon { font-size: 2.5rem; display: block; margin-bottom: 1rem; }
        h3 { font-size: 1rem; font-weight: 700; margin-bottom: .5rem; }
        p  { font-size: .875rem; color: var(--color-text-muted); }
      }

      /* ── About ──────────────────────────────────── */
      .about {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
        align-items: center;
        padding: 5rem 1.5rem;

        @media (max-width: 768px) { grid-template-columns: 1fr; }
      }

      .about__text {
        h2 { font-size: 2rem; font-weight: 800; margin-bottom: 1.25rem; }
        p  { color: var(--color-text-muted); line-height: 1.75; margin-bottom: 1rem; }
        .btn { margin-top: 1rem; }
      }

      .about__emoji-wall {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        span {
          font-size: 3.5rem;
          background: var(--color-surface);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: center;
          aspect-ratio: 1;
          box-shadow: var(--shadow-sm);
        }
      }
    `,
  ],
})
export class HomeComponent {
  readonly features = [
    { icon: '🌭', title: 'Frankfurts artesanales', desc: 'Recetas propias con ingredientes seleccionados y salsas caseras.' },
    { icon: '🚚', title: 'Entrega rápida', desc: 'Recibe tu pedido en casa en menos de 45 minutos.' },
    { icon: '💳', title: 'Pago online seguro', desc: 'Paga con tarjeta Visa de forma segura a través de GloriaFood.' },
    { icon: '🌱', title: 'Opción vegana', desc: 'Tenemos opciones veganas y sin gluten para todos.' },
  ];
}
