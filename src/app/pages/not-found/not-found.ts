import { Component } from '@angular/core';

/**
 * Nos dois idiomas de uma vez: o servidor entrega a mesma página de erro para qualquer endereço,
 * por isso os textos não passam pela tradução.
 */
@Component({
  selector: 'app-not-found',
  template: `
    <div class="section container">
      <section lang="en">
        <h1 class="section-title">Page not found</h1>
        <p>The address may be wrong, or the page may have moved.</p>
        <a class="btn btn-primary" href="/">Go to the home page</a>
      </section>
      <section lang="pt-BR">
        <h2 class="section-title">Página não encontrada</h2>
        <p>O endereço pode estar errado, ou a página pode ter mudado de lugar.</p>
        <a class="btn btn-primary" href="/pt-br/">Ir para a página inicial</a>
      </section>
    </div>
  `,
  styles: `
    div {
      display: grid;
      gap: 3.5rem;
    }

    p {
      margin-block: 0.75rem 1.25rem;
      color: var(--text-muted);
    }
  `,
})
export class NotFound {}
