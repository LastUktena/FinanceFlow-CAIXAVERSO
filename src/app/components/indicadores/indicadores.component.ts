import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { formatarMoeda } from '../../utils/format';

@Component({
  selector: 'app-indicadores',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="indicadores-grid">
      <article class="indicador-card positivo animate-in" aria-label="Total de Entradas">
        <p class="indicador-label">↑ Entradas</p>
        <p class="indicador-valor positivo">{{ formatarMoeda(totalEntradas) }}</p>
        <p class="indicador-meta">Receitas do mês atual</p>
      </article>

      <article class="indicador-card negativo animate-in" aria-label="Total de Saídas">
        <p class="indicador-label">↓ Saídas</p>
        <p class="indicador-valor negativo">{{ formatarMoeda(totalSaidas) }}</p>
        <p class="indicador-meta">Despesas do mês atual</p>
      </article>

      <article class="indicador-card investimento animate-in" aria-label="Total de Investimentos">
        <p class="indicador-label">★ Investimentos</p>
        <p class="indicador-valor investimento">{{ formatarMoeda(totalInvestimentos) }}</p>
        <p class="indicador-meta">Aportes do mês atual</p>
      </article>

      <article
        [ngClass]="['indicador-card', saldo >= 0 ? 'positivo' : 'negativo', 'animate-in']"
        aria-label="Saldo do Mês"
      >
        <p class="indicador-label">≡ Saldo</p>
        <p [ngClass]="['indicador-valor', saldo >= 0 ? 'positivo' : 'negativo']">
          {{ saldo >= 0 ? '' : '−' }} {{ formatarMoeda(Math.abs(saldo)) }}
        </p>
        <p class="indicador-meta">Resultado do período</p>
      </article>
    </div>
  `,
  styles: [
    `
      .indicadores-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: var(--space-6);
        margin-bottom: var(--space-8);
      }

      .indicador-card {
        background: var(--cor-superficie);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-lg);
        padding: var(--space-6);
        box-shadow: var(--shadow-card);
        animation: slideUp var(--transition-base);
      }

      .indicador-label {
        font-size: var(--text-sm);
        color: var(--cor-texto-muted);
        margin-bottom: var(--space-2);
        font-weight: 500;
      }

      .indicador-valor {
        font-size: var(--text-2xl);
        font-weight: 700;
        margin: var(--space-2) 0;
        font-family: var(--font-display);
      }

      .indicador-valor.positivo {
        color: var(--cor-primaria);
      }

      .indicador-valor.negativo {
        color: var(--cor-atencao);
      }

      .indicador-card.investimento {
        border-color: hsl(210 80% 85%);
      }

      .indicador-valor.investimento {
        color: hsl(210 75% 35%);
      }

      .indicador-meta {
        font-size: var(--text-xs);
        color: var(--cor-texto-leve);
        margin-top: var(--space-3);
      }

      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class IndicadoresComponent {
  @Input() totalEntradas = 0;
  @Input() totalSaidas = 0;
  @Input() totalInvestimentos = 0;
  @Input() saldo = 0;

  formatarMoeda = formatarMoeda;
  Math = Math;
}
