import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Lancamento } from '../../models/lancamento.model';
import { formatarMoeda, formatarData } from '../../utils/format';

@Component({
  selector: 'app-extrato',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card animate-in">
      <div class="card-header">
        <h2 class="card-title">
          <span class="icon">📋</span>
          Extrato
        </h2>
      </div>

      <div class="extrato-body" *ngIf="lancamentos.length > 0; else vazio">
        <table class="extrato-tabela">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Data</th>
              <th>Categoria</th>
              <th>Tipo</th>
              <th class="valor-coluna">Valor</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr
              *ngFor="let item of lancamentos"
              [ngClass]="{
                entrada: item.tipo === 'entrada',
                saida: item.tipo === 'saida',
                investimento: item.tipo === 'investimento',
                'marcado-exclusao': itemEmExclusao === item.id
              }"
            >
              <td>
                <strong>{{ item.descricao }}</strong>
                <div class="extrato-meta">{{ formatarData(item.data) }} • {{ item.categoria }}</div>
              </td>
              <td>{{ formatarData(item.data) }}</td>
              <td>{{ item.categoria }}</td>
              <td class="tipo-coluna">{{ item.tipo | titlecase }}</td>
              <td class="valor-coluna">
                <span [ngClass]="['extrato-valor', item.tipo]">
                  {{ item.tipo === 'entrada' ? '+' : item.tipo === 'saida' ? '−' : '★' }} {{ formatarMoeda(item.valor) }}
                </span>
              </td>
              <td>
                <button
                  class="btn-excluir"
                  (click)="onExcluir(item.id, item.descricao)"
                  aria-label="Excluir lançamento"
                  [disabled]="itemEmExclusao === item.id"
                >
                  🗑️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ng-template #vazio>
        <div style="text-align: center; padding: var(--space-6) 0; color: var(--cor-texto-muted);">
          <p style="font-size: var(--text-sm);">Nenhum lançamento registrado neste mês.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [
    `
      .card {
        background: var(--cor-superficie);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-lg);
        padding: var(--space-6);
        box-shadow: var(--shadow-card);
        animation: slideUp var(--transition-base);
      }

      .card-header {
        margin-bottom: var(--space-6);
      }

      .card-title {
        font-size: var(--text-lg);
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin: 0;
      }

      .icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        background: var(--cor-primaria-10);
        color: var(--cor-primaria);
        border-radius: var(--radius-md);
        font-size: 16px;
      }

      .extrato-tabela {
        width: 100%;
        border-collapse: collapse;
        background: var(--cor-superficie);
      }

      .extrato-tabela thead {
        background: var(--cor-borda);
      }

      .extrato-tabela th,
      .extrato-tabela td {
        padding: var(--space-4);
        text-align: left;
        border-bottom: 1px solid var(--cor-borda);
      }

      .extrato-tabela th {
        font-size: var(--text-xs);
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--cor-texto-leve);
      }

      .tipo-coluna {
        text-transform: capitalize;
      }

      .valor-coluna {
        text-align: right;
        white-space: nowrap;
      }

      .extrato-tabela tbody tr:hover {
        background: var(--cor-zebra);
      }

      .extrato-tabela tbody tr.marcado-exclusao {
        opacity: 0.5;
        pointer-events: none;
      }

      .extrato-desc {
        font-weight: 600;
        color: var(--cor-texto-base);
        margin: 0 0 var(--space-1) 0;
        font-size: var(--text-sm);
      }

      .extrato-meta {
        font-size: var(--text-xs);
        color: var(--cor-texto-muted);
        margin: 0;
      }

      .extrato-valor-grupo {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin-left: var(--space-4);
      }

      .extrato-valor {
        font-weight: 700;
        font-size: var(--text-md);
        white-space: nowrap;
        min-width: 100px;
        text-align: right;
        font-family: var(--font-display);
      }

      .extrato-valor.entrada {
        color: var(--cor-primaria);
      }

      .extrato-valor.saida {
        color: var(--cor-atencao);
      }

      .btn-excluir {
        background: transparent;
        border: none;
        cursor: pointer;
        font-size: 18px;
        padding: var(--space-2);
        border-radius: var(--radius-md);
        transition: background-color var(--transition-fast);
      }

      .btn-excluir:hover:not(:disabled) {
        background-color: var(--cor-atencao-10);
      }

      .btn-excluir:disabled {
        opacity: 0.6;
        cursor: not-allowed;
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
export class ExtratoComponent {
  @Input() lancamentos: Lancamento[] = [];
  @Output() excluir = new EventEmitter<{ id: string; desc: string }>();

  itemEmExclusao: string | null = null;

  formatarMoeda = formatarMoeda;
  formatarData = formatarData;

  onExcluir(id: string, desc: string): void {
    this.itemEmExclusao = id;
    this.excluir.emit({ id, desc });
  }

  marcarExcluindo(id: string): void {
    this.itemEmExclusao = id;
  }

  limparMarcacao(): void {
    this.itemEmExclusao = null;
  }
}
