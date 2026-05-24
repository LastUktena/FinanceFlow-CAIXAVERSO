import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PersistenciaService } from './services/persistencia.service';
import { capitalizar, nomeMesAtual } from './utils/format';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div *ngIf="carregando" class="loading-overlay" role="status" aria-label="Carregando aplicação">
      <div class="spinner"></div>
    </div>

    <div id="app">
      <header class="app-header" role="banner">
        <div class="header-inner">
          <div class="brand">
            <div class="brand-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span class="brand-name">Finance<span>Flow</span></span>
          </div>

          <nav class="app-nav" aria-label="Menu principal">
            <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
            <a routerLink="/lancamentos" routerLinkActive="active">Lançamentos</a>
            <a routerLink="/metas" routerLinkActive="active">Metas</a>
          </nav>

          <div class="header-meta">
            <span class="mes-badge">{{ mesAtual }}</span>
            <div class="perfil-select-wrap">
              <label for="select-perfil">Perfil:</label>
              <select
                id="select-perfil"
                class="perfil-select"
                aria-label="Selecionar perfil financeiro"
                [(ngModel)]="perfilAtual"
                (change)="onPerfilChange()"
              >
                <option value="conservador">Conservador (60%)</option>
                <option value="moderado">Moderado (75%)</option>
                <option value="arrojado">Arrojado (90%)</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main class="main-content" role="main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      #app {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      .app-header {
        background: var(--cor-superficie);
        border-bottom: 1px solid var(--cor-borda);
        display: flex;
        align-items: center;
        padding: 0 var(--space-6);
        position: sticky;
        top: 0;
        z-index: 100;
        backdrop-filter: blur(8px);
      }

      .header-inner {
        max-width: var(--largura-max);
        width: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: var(--space-3);
      }

      .brand-icon {
        width: 34px;
        height: 34px;
        background: var(--cor-primaria);
        border-radius: var(--radius-md);
        display: grid;
        place-items: center;
      }

      .brand-icon svg {
        color: white;
      }

      .brand-name {
        font-family: var(--font-display);
        font-size: var(--text-md);
        font-weight: 700;
        color: var(--cor-texto-base);
      }

      .brand-name span {
        color: var(--cor-primaria);
      }

      .app-nav {
        display: flex;
        gap: var(--space-4);
        flex-wrap: wrap;
      }

      .app-nav a {
        color: var(--cor-texto-base);
        text-decoration: none;
        padding: var(--space-2) var(--space-3);
        border-radius: var(--radius-sm);
        transition: background-color var(--transition-fast), color var(--transition-fast);
      }

      .app-nav a.active,
      .app-nav a:hover {
        background: var(--cor-primaria-10);
        color: var(--cor-primaria);
      }

      .header-meta {
        display: flex;
        align-items: center;
        gap: var(--space-3);
      }

      .mes-badge {
        background: var(--cor-primaria-10);
        color: var(--cor-primaria);
        font-size: var(--text-sm);
        font-weight: 600;
        padding: var(--space-1) var(--space-3);
        border-radius: var(--radius-pill);
        text-transform: uppercase;
      }

      .perfil-select-wrap {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }

      .perfil-select-wrap label {
        font-size: var(--text-sm);
        color: var(--cor-texto-muted);
      }

      .perfil-select {
        padding: var(--space-1) var(--space-2);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-sm);
        background: var(--cor-fundo);
        font-size: var(--text-sm);
        color: var(--cor-texto-base);
        font-family: var(--font-corpo);
        cursor: pointer;
      }

      .main-content {
        flex: 1;
        max-width: var(--largura-max);
        width: 100%;
        margin: 0 auto;
        padding: var(--space-8) var(--space-6);
      }

      .loading-overlay {
        position: fixed;
        inset: 0;
        background: var(--cor-fundo);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
      }

      .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid var(--cor-borda);
        border-top-color: var(--cor-primaria);
        border-radius: 50%;
        animation: spin 800ms linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 768px) {
        .app-header {
          flex-wrap: wrap;
          gap: var(--space-4);
        }

        .header-inner {
          flex-direction: column;
          align-items: stretch;
        }

        .app-nav {
          justify-content: center;
        }
      }
    `,
  ],
})
export class App implements OnInit {
  carregando = true;
  mesAtual = '';
  perfilAtual = 'moderado';

  constructor(private persistencia: PersistenciaService) {}

  ngOnInit(): void {
    setTimeout(() => {
      this.mesAtual = capitalizar(nomeMesAtual());
      this.perfilAtual = this.persistencia.perfil$.getValue();
      this.carregando = false;
    }, 600);
  }

  onPerfilChange(): void {
    this.persistencia.definirPerfil(this.perfilAtual);
  }
}
