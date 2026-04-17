import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="footer__inner container">
        <div class="footer__brand">
          <span>🌭</span>
          <strong>El Flaco</strong>
        </div>

        <div class="footer__info">
          <p>📍 Calle Mayor 42, 28001 Madrid</p>
          <p>📞 +34 91 234 56 78</p>
          <p>✉️ info&#64;elflacomadrid.com</p>
        </div>

        <div class="footer__hours">
          <p><strong>Horario</strong></p>
          <p>Lunes — Viernes: 12:00 – 22:00</p>
          <p>Sábado — Domingo: 12:00 – 23:00</p>
        </div>

        <div class="footer__links">
          <a routerLink="/menu">Carta</a>
          <a routerLink="/admin/login">Administración</a>
        </div>
      </div>

      <div class="footer__copy">
        <p>© 2026 El Flaco · Todos los derechos reservados</p>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        background: #1a1a1a;
        color: #ccc;
        margin-top: auto;
      }

      .footer__inner {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 2rem;
        padding-top: 2.5rem;
        padding-bottom: 2rem;
      }

      .footer__brand {
        display: flex;
        align-items: center;
        gap: .5rem;
        font-size: 1.25rem;
        color: #fff;
        span { font-size: 1.75rem; }
      }

      .footer__info p,
      .footer__hours p {
        font-size: .875rem;
        margin-bottom: .375rem;
        color: #aaa;
      }

      .footer__links {
        display: flex;
        flex-direction: column;
        gap: .5rem;
        a {
          color: #aaa;
          font-size: .875rem;
          text-decoration: none;
          transition: color .15s;
          &:hover { color: var(--color-accent); text-decoration: none; }
        }
      }

      .footer__copy {
        border-top: 1px solid #333;
        text-align: center;
        padding: 1rem;
        font-size: .75rem;
        color: #666;
      }
    `,
  ],
})
export class FooterComponent {}
