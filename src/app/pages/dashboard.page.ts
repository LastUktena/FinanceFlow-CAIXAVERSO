import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndicadoresComponent } from '../components/indicadores/indicadores.component';
import { ProjecaoGastosComponent } from '../components/projecao-gastos/projecao-gastos.component';
import { CalculoMetasService } from '../services/calculo-metas.service';
import { LancamentosService } from '../services/lancamentos.service';
import { PersistenciaService } from '../services/persistencia.service';
import { Indicadores } from '../models/lancamento.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, IndicadoresComponent, ProjecaoGastosComponent],
  template: `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p class="page-intro">Visão geral do mês atual com indicadores financeiros e projeções.</p>
        </div>
      </header>

      <section class="dashboard-grid">
        <app-indicadores
          [totalEntradas]="totalEntradas"
          [totalSaidas]="totalSaidas"
          [totalInvestimentos]="totalInvestimentos"
          [saldo]="saldo"
        ></app-indicadores>

        <app-projecao-gastos [dados]="indicadores"></app-projecao-gastos>
      </section>
    </div>
  `,
  styles: [
    `
      .page-shell {
        display: flex;
        flex-direction: column;
        gap: var(--space-8);
      }

      .page-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: var(--space-4);
      }

      .page-header h1 {
        margin: 0;
        font-size: var(--text-3xl);
      }

      .page-intro {
        margin: 0.5rem 0 0;
        color: var(--cor-texto-muted);
      }

      .dashboard-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--space-6);
      }

      @media (min-width: 900px) {
        .dashboard-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
    `,
  ],
})
export class DashboardPage implements OnInit, OnDestroy {
  totalEntradas = 0;
  totalSaidas = 0;
  totalInvestimentos = 0;
  saldo = 0;
  indicadores: Indicadores | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private lancamentosService: LancamentosService,
    private calculoMetasService: CalculoMetasService,
    private persistencia: PersistenciaService,
  ) {}

  ngOnInit(): void {
    this.persistencia.perfil$.pipe(takeUntil(this.destroy$)).subscribe(() => this.atualizarTela());
    this.lancamentosService.lancamentos.pipe(takeUntil(this.destroy$)).subscribe(() => this.atualizarTela());
    this.atualizarTela();
  }

  private atualizarTela(): void {
    this.totalEntradas = this.lancamentosService.totalEntradas();
    this.totalSaidas = this.lancamentosService.totalSaidas();
    this.totalInvestimentos = this.lancamentosService.totalInvestimentos();
    this.saldo = this.lancamentosService.saldo();
    this.indicadores = this.calculoMetasService.calcularTodos(
      this.totalEntradas,
      this.totalSaidas,
      this.persistencia.perfil$.getValue(),
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
