import { Component, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { formatarMoeda } from '../../utils/format';
import { Indicadores } from '../../models/lancamento.model';

@Component({
  selector: 'app-projecao-gastos',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="card animate-in" *ngIf="dados">
      <div class="card-header">
        <h2 class="card-title">
          <span class="icon">📊</span>
          Projeção de Gastos
        </h2>
        <span class="mes-badge atencao" *ngIf="dados.diasRestantes > 0">
          {{ dados.diasRestantes }} dia{{ dados.diasRestantes !== 1 ? 's' : '' }} restante{{
            dados.diasRestantes !== 1 ? 's' : ''
          }}
        </span>
      </div>

      <div class="projecao-body" *ngIf="dados.totalEntradas > 0; else semEntradas">
        <div class="projecao-header-info">
          <div class="projecao-teto">
            Teto de gastos ({{ dados.percentualPerfil }}% das entradas):<br />
            <strong>{{ formatarMoeda(dados.tetoGastos) }}</strong>
          </div>
          <div [ngClass]="['projecao-pct', dados.emAtencao ? 'atencao' : 'seguro']">
            {{ dados.pctConsumido.toFixed(1) }}%
          </div>
        </div>

        <!-- Gráfico de Pizza -->
        <div class="chart-container">
          <canvas
            baseChart
            [data]="chartData"
            [options]="chartOptions"
            [type]="'doughnut'"
          ></canvas>
        </div>

        <!-- Alerta -->
        <div class="microcopy-alerta" *ngIf="dados.emAtencao" role="alert">
          ⚠️
          <span>
            <strong>Atenção:</strong> Seu ritmo de gastos está alto para os dias restantes.
            Considere reduzir despesas para não ultrapassar seu perfil
            <em>{{ dados.percentualPerfil }}%</em>.
          </span>
        </div>

        <!-- Margem Diária -->
        <div class="margem-diaria-grid">
          <div class="margem-item">
            <span class="margem-label">Margem diária disponível</span>
            <span
              [style.color]="dados.margemDiaria >= 0 ? 'var(--cor-primaria)' : 'var(--cor-atencao)'"
              class="margem-valor"
            >
              {{
                dados.margemDiaria >= 0
                  ? formatarMoeda(dados.margemDiaria)
                  : '− ' + formatarMoeda(Math.abs(dados.margemDiaria))
              }}
            </span>
          </div>
          <div class="margem-item">
            <span class="margem-label">Saldo até o fim do teto</span>
            <span
              [style.color]="
                dados.tetoGastos - dados.totalSaidas >= 0
                  ? 'var(--cor-primaria)'
                  : 'var(--cor-atencao)'
              "
              class="margem-valor"
            >
              {{
                dados.tetoGastos - dados.totalSaidas >= 0
                  ? formatarMoeda(dados.tetoGastos - dados.totalSaidas)
                  : '− ' + formatarMoeda(Math.abs(dados.tetoGastos - dados.totalSaidas))
              }}
            </span>
          </div>
        </div>
      </div>

      <ng-template #semEntradas>
        <div style="text-align: center; padding: var(--space-6) 0; color: var(--cor-texto-muted);">
          <p style="font-size: var(--text-sm);">
            ℹ️ Adicione uma <strong>entrada</strong> para ativar a projeção de gastos.
          </p>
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
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: var(--space-6);
        gap: var(--space-4);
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

      .mes-badge {
        background: var(--cor-atencao-10);
        color: var(--cor-atencao);
        font-size: var(--text-sm);
        font-weight: 600;
        padding: var(--space-1) var(--space-3);
        border-radius: var(--radius-pill);
        text-transform: uppercase;
        letter-spacing: 0.02em;
      }

      .projecao-header-info {
        display: flex;
        justify-content: space-between;
        margin-bottom: var(--space-6);
        gap: var(--space-4);
      }

      .projecao-teto {
        flex: 1;
        font-size: var(--text-sm);
        color: var(--cor-texto-base);
      }

      .projecao-pct {
        font-size: var(--text-2xl);
        font-weight: 700;
        padding: var(--space-3);
        border-radius: var(--radius-md);
        min-width: 80px;
        text-align: center;
        font-family: var(--font-display);
      }

      .projecao-pct.seguro {
        background: var(--cor-primaria-10);
        color: var(--cor-primaria);
      }

      .projecao-pct.atencao {
        background: var(--cor-atencao-10);
        color: var(--cor-atencao);
      }

      .chart-container {
        max-width: 300px;
        margin: var(--space-6) auto;
      }

      .microcopy-alerta {
        display: flex;
        align-items: flex-start;
        gap: var(--space-3);
        background: var(--cor-atencao-10);
        padding: var(--space-4);
        border-radius: var(--radius-md);
        margin: var(--space-6) 0;
        font-size: var(--text-sm);
        color: var(--cor-texto-base);
      }

      .margem-diaria-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-4);
        margin-top: var(--space-6);
        padding-top: var(--space-4);
        border-top: 1px solid var(--cor-borda);
      }

      .margem-item {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }

      .margem-label {
        font-size: var(--text-xs);
        color: var(--cor-texto-muted);
        font-weight: 500;
      }

      .margem-valor {
        font-size: var(--text-md);
        font-weight: 700;
        font-family: var(--font-display);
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
export class ProjecaoGastosComponent {
  @Input() dados: Indicadores | null = null;
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  formatarMoeda = formatarMoeda;
  Math = Math;

  chartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [],
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: 'var(--font-corpo)' },
          color: 'var(--cor-texto-base)',
          padding: 15,
        },
      },
    },
  };

  ngOnInit() {
    this.atualizarChart();
  }

  ngOnChanges() {
    this.atualizarChart();
  }

  private atualizarChart(): void {
    if (!this.dados) return;

    const disponivel = Math.max(this.dados.tetoGastos - this.dados.totalSaidas, 0);

    this.chartData = {
      labels: ['Gastos', 'Disponível'],
      datasets: [
        {
          data: [this.dados.totalSaidas, disponivel],
          backgroundColor: ['#F39200', '#005CA9'],
          borderColor: ['#ffffff', '#ffffff'],
          borderWidth: 2,
          borderRadius: 4,
        },
      ],
    };

    if (this.chart) {
      this.chart.update();
    }
  }
}
