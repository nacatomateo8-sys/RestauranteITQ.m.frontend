import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <!-- HERO -->
    <section class="hero">
      <div class="texto">
        <span class="etiqueta">✨ Bienvenidos al Restaurante ITQ</span>
        <h1>Sabores que <span>enamoran</span> desde el primer bocado</h1>
        <p>Platos preparados al momento con ingredientes frescos. Mira la carta, arma tu pedido y disfruta.</p>

        <div class="acciones">
          <a routerLink="/carta" class="btn">🍴 Ver Carta</a>
          <a routerLink="/pedido" class="btn btn-sec">🛒 Mi Pedido</a>
        </div>

        <div class="stats">
          <div><strong>+50</strong><span>Platos</span></div>
          <div><strong>4.9★</strong><span>Valoración</span></div>
          <div><strong>15 min</strong><span>Entrega</span></div>
        </div>
      </div>

      <div class="visual">
        <div class="circulo">🍝</div>
        <span class="flota f1">🍕</span>
        <span class="flota f2">🥗</span>
        <span class="flota f3">🍰</span>
        <span class="flota f4">🍹</span>
      </div>
    </section>

    <!-- DESTACADOS -->
    <section class="seccion">
      <h2>¿Por qué elegirnos?</h2>
      <div class="rejilla">
        <div class="item"><span>🥘</span><h3>Platos frescos</h3><p>Preparados al momento con buenos ingredientes.</p></div>
        <div class="item"><span>⚡</span><h3>Pedido rápido</h3><p>Elige, confirma y listo en pocos clics.</p></div>
        <div class="item"><span>💛</span><h3>Buen servicio</h3><p>Atención cálida pensada para ti.</p></div>
      </div>
    </section>

    <!-- HORARIOS -->
    <section class="seccion">
      <h2>🕒 Horarios</h2>
      <div class="cajas">
        <div><strong>Lunes a Viernes</strong><span>08:00 – 21:00</span></div>
        <div><strong>Sábados</strong><span>09:00 – 22:00</span></div>
        <div><strong>Domingos</strong><span>10:00 – 18:00</span></div>
      </div>
    </section>

    <!-- LLAMADO FINAL -->
    <section class="cta">
      <h2>¿Listo para pedir?</h2>
      <p>Descubre toda nuestra carta y arma tu pedido ahora.</p>
      <a routerLink="/carta" class="btn btn-claro">Explorar la carta →</a>
    </section>
  `,
  styles: `
    .hero {
      max-width: 1150px;
      margin: 0 auto;
      padding: 4rem 1.5rem 3rem;
      display: grid;
      grid-template-columns: 1.1fr .9fr;
      align-items: center;
      gap: 2rem;
    }
    .etiqueta {
      display: inline-block;
      padding: .4rem 1rem;
      font-size: .9rem;
      font-weight: 600;
      color: var(--naranja-oscuro);
      background: #fff;
      border-radius: 999px;
      box-shadow: var(--sombra);
    }
    h1 {
      margin: 1.2rem 0;
      font-size: clamp(2.3rem, 5vw, 3.8rem);
      line-height: 1.1;
      color: var(--vino);
    }
    h1 span {
      background: var(--degradado);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .texto > p { font-size: 1.1rem; line-height: 1.6; color: var(--gris); max-width: 520px; }
    .acciones { display: flex; gap: 1rem; flex-wrap: wrap; margin: 1.8rem 0; }

    .stats { display: flex; gap: 2rem; flex-wrap: wrap; }
    .stats div { display: flex; flex-direction: column; }
    .stats strong { font-size: 1.6rem; color: var(--naranja-oscuro); }
    .stats span { font-size: .85rem; color: var(--gris); }

    /* Visual derecho */
    .visual { position: relative; display: flex; justify-content: center; }
    .circulo {
      display: flex;
      align-items: center;
      justify-content: center;
      width: min(360px, 80vw);
      aspect-ratio: 1;
      font-size: 9rem;
      background: linear-gradient(135deg, #fed7aa, #fb923c);
      border-radius: 50%;
      box-shadow: 0 30px 60px rgba(234, 88, 12, .35);
      animation: flotar 5s ease-in-out infinite;
    }
    .flota {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px; height: 64px;
      font-size: 2rem;
      background: #fff;
      border-radius: 50%;
      box-shadow: var(--sombra);
      animation: flotar 4s ease-in-out infinite;
    }
    .f1 { top: 5%;  left: 8%;  animation-delay: .3s; }
    .f2 { top: 15%; right: 5%; animation-delay: .8s; }
    .f3 { bottom: 10%; left: 5%; animation-delay: 1.2s; }
    .f4 { bottom: 5%; right: 12%; animation-delay: 1.8s; }

    /* Secciones */
    .seccion { max-width: 1050px; margin: 3rem auto; padding: 0 1.5rem; text-align: center; }
    .seccion h2 { font-size: 2rem; color: var(--vino); margin-bottom: 1.5rem; }

    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; }
    .item {
      padding: 2rem 1.5rem;
      background: #fff;
      border-radius: 20px;
      box-shadow: var(--sombra);
      transition: transform .25s, box-shadow .25s;
    }
    .item:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(124,45,18,.2); }
    .item span { font-size: 2.6rem; }
    .item h3 { margin: .6rem 0 .3rem; color: var(--vino); }
    .item p { margin: 0; color: var(--gris); }

    .cajas { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
    .cajas div {
      display: flex; flex-direction: column; gap: .3rem;
      padding: 1.3rem;
      background: #fff;
      border-left: 6px solid var(--naranja);
      border-radius: 14px;
      box-shadow: var(--sombra);
    }
    .cajas strong { color: var(--vino); }
    .cajas span { color: var(--gris); }

    /* CTA */
    .cta {
      max-width: 1050px;
      margin: 4rem auto 0;
      padding: 3rem 1.5rem;
      text-align: center;
      color: #fff;
      background: linear-gradient(135deg, #ea580c, #7c2d12);
      border-radius: 28px;
      box-shadow: 0 20px 50px rgba(124, 45, 18, .35);
    }
    .cta h2 { margin: 0 0 .5rem; font-size: 2.2rem; }
    .cta p { margin: 0 0 1.5rem; opacity: .9; }
    .btn-claro { background: #fff; color: var(--naranja-oscuro); box-shadow: none; }
    .btn-claro:hover:not(:disabled) { background: var(--crema); }

    @media (max-width: 850px) {
      .hero { grid-template-columns: 1fr; text-align: center; padding-top: 2.5rem; }
      .texto > p { margin: 0 auto; }
      .acciones, .stats { justify-content: center; }
      .circulo { font-size: 6rem; }
    }
  `,
})
export class Inicio {}