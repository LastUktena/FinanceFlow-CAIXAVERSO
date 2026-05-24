import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjecaoGastosComponent } from '../components/projecao-gastos/projecao-gastos.component';
import { LancamentosService } from '../services/lancamentos.service';
import { CalculoMetasService } from '../services/calculo-metas.service';
import { PersistenciaService } from '../services/persistencia.service';
import { Indicadores } from '../models/lancamento.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, ProjecaoGastosComponent],
  template: `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <h1>Metas</h1>
          <p class="page-intro">Acompanhe seu perfil financeiro e a margem diária disponível até o fim do mês.</p>
        </div>
        <div class="meta-badge">Perfil atual: {{ perfilAtual | titlecase }}</div>
      </header>

      <section class="meta-card">
        <p class="meta-copy">
          Com o perfil <strong>{{ perfilAtual | titlecase }}</strong>, seu teto de gastos é calculado
          com base nas entradas do mês atual.
        </p>
      </section>

      <app-projecao-gastos [dados]="indicadores"></app-projecao-gastos>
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
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--space-4);
        align-items: baseline;
      }

      .page-header h1 {
        margin: 0;
        font-size: var(--text-3xl);
      }

      .page-intro {
        margin: 0.5rem 0 0;
        color: var(--cor-texto-muted);
      }

      .meta-badge {
        background: var(--cor-superficie);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-lg);
        padding: var(--space-3) var(--space-4);
        font-weight: 600;
      }

      .meta-card {
        background: var(--cor-superficie);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-lg);
        padding: var(--space-6);
      }

      .meta-copy {
        margin: 0;
        color: var(--cor-texto-base);
      }
    `,
  ],
})
export class MetasPage implements OnInit, OnDestroy {
  perfilAtual = 'moderado';
  indicadores: Indicadores | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private lancamentosService: LancamentosService,
    private calculoMetasService: CalculoMetasService,
    private persistencia: PersistenciaService,
  ) {}

  ngOnInit(): void {
    this.persistencia.perfil$.pipe(takeUntil(this.destroy$)).subscribe((perfil) => {
      this.perfilAtual = perfil;
      this.atualizarTela();
    });
    this.lancamentosService.lancamentos.pipe(takeUntil(this.destroy$)).subscribe(() => this.atualizarTela());
    this.atualizarTela();
  }

  private atualizarTela(): void {
    const totalEntradas = this.lancamentosService.totalEntradas();
    const totalSaidas = this.lancamentosService.totalSaidas();
    this.indicadores = this.calculoMetasService.calcularTodos(
      totalEntradas,
      totalSaidas,
      this.persistencia.perfil$.getValue(),
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
