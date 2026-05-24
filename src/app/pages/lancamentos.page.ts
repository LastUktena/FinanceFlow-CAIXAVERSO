import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExtratoComponent } from '../components/extrato/extrato.component';
import { NovoLancamentoComponent } from '../components/novo-lancamento/novo-lancamento.component';
import { IndicadoresComponent } from '../components/indicadores/indicadores.component';
import { LancamentosService } from '../services/lancamentos.service';
import { CalculoMetasService } from '../services/calculo-metas.service';
import { PersistenciaService } from '../services/persistencia.service';
import { Indicadores } from '../models/lancamento.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, IndicadoresComponent, ExtratoComponent, NovoLancamentoComponent],
  template: `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <h1>Lançamentos</h1>
          <p class="page-intro">Registre e gerencie suas receitas, despesas e investimentos.</p>
        </div>
      </header>

      <section class="lancamentos-grid">
        <div class="lancamentos-summary">
          <app-indicadores
            [totalEntradas]="totalEntradas"
            [totalSaidas]="totalSaidas"
            [totalInvestimentos]="totalInvestimentos"
            [saldo]="saldo"
          ></app-indicadores>
        </div>

        <div>
          <section class="filtros-bar" aria-label="Filtros de lançamentos">
            <div class="filtro-item">
              <label for="filtro-mes">Mês</label>
              <select id="filtro-mes" [(ngModel)]="filtroMes" (change)="onFiltroAlterado()">
                <option *ngFor="let mes of mesesDisponiveis" [value]="mes.value">
                  {{ mes.label }}
                </option>
              </select>
            </div>

            <div class="filtro-item">
              <label for="filtro-categoria">Categoria</label>
              <select id="filtro-categoria" [(ngModel)]="filtroCategoria" (change)="onFiltroAlterado()">
                <option value="todos">Todas</option>
                <option *ngFor="let categoria of categoriasDisponiveis" [value]="categoria">
                  {{ categoria }}
                </option>
              </select>
            </div>
          </section>

          <app-extrato [lancamentos]="lancamentos" (excluir)="onExcluir($event)"></app-extrato>
        </div>
      </section>

      <section aria-label="Adicionar novo lançamento">
        <app-novo-lancamento (salvar)="onNovoLancamento($event)"></app-novo-lancamento>
      </section>

      <div *ngIf="modalAberto" class="modal-overlay" role="dialog" aria-modal="true" (click)="fecharModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-icon">🗑️</div>
          <h2 class="modal-title">Excluir lançamento</h2>
          <p class="modal-desc">
            Tem certeza que deseja excluir <strong>"{{ itemParaExcluir?.desc }}"</strong>?
          </p>
          <div class="modal-buttons">
            <button class="btn-cancelar" (click)="fecharModal()">Cancelar</button>
            <button class="btn-excluir" (click)="confirmarExclusao()">Excluir</button>
          </div>
        </div>
      </div>

      <div *ngIf="toastMensagem" [ngClass]="['toast', toastTipo]">
        {{ toastMensagem }}
      </div>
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

      .lancamentos-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-6);
      }

      .lancamentos-summary {
        grid-column: span 2;
      }

      .filtros-bar {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: var(--space-4);
        align-items: end;
        background: var(--cor-superficie);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-lg);
        padding: var(--space-5);
        margin-bottom: var(--space-6);
      }

      .filtro-item {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }

      .filtro-item label {
        font-size: var(--text-sm);
        color: var(--cor-texto-base);
      }

      .filtro-item select {
        padding: var(--space-3);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-md);
        background: var(--cor-fundo);
        color: var(--cor-texto-base);
        font-family: var(--font-corpo);
      }

      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal {
        background: white;
        border-radius: var(--radius-lg);
        padding: var(--space-6);
        width: min(420px, 90%);
        text-align: center;
      }

      .modal-icon {
        font-size: 2.5rem;
        margin-bottom: var(--space-4);
      }

      .modal-title {
        margin: 0 0 var(--space-3) 0;
      }

      .modal-desc {
        margin: 0 0 var(--space-5) 0;
        color: var(--cor-texto-muted);
      }

      .modal-buttons {
        display: flex;
        justify-content: center;
        gap: var(--space-3);
      }

      .btn-cancelar,
      .btn-excluir {
        padding: var(--space-3) var(--space-6);
        border: none;
        border-radius: var(--radius-md);
        font-weight: 600;
        cursor: pointer;
      }

      .btn-cancelar {
        background: var(--cor-borda);
        color: var(--cor-texto-base);
      }

      .btn-excluir {
        background: var(--cor-atencao);
        color: white;
      }

      .toast {
        position: fixed;
        bottom: var(--space-6);
        right: var(--space-6);
        padding: var(--space-4) var(--space-6);
        border-radius: var(--radius-md);
        font-weight: 600;
      }

      .toast.sucesso {
        background: var(--cor-sucesso);
        color: white;
      }

      .toast.erro {
        background: var(--cor-erro);
        color: white;
      }

      @media (max-width: 900px) {
        .lancamentos-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class LancamentosPage implements OnInit, OnDestroy {
  @ViewChild(ExtratoComponent) extratoComponent?: ExtratoComponent;

  lancamentos: any[] = [];
  totalEntradas = 0;
  totalSaidas = 0;
  totalInvestimentos = 0;
  saldo = 0;
  indicadores: Indicadores | null = null;

  filtroMes = '';
  filtroCategoria = 'todos';
  mesesDisponiveis: Array<{ label: string; value: string }> = [];
  categoriasDisponiveis: string[] = [];

  modalAberto = false;
  itemParaExcluir: { id: string; desc: string } | null = null;

  toastMensagem = '';
  toastTipo: 'sucesso' | 'erro' = 'sucesso';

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

  onFiltroAlterado(): void {
    this.lancamentos = this.filtrarLancamentos();
  }

  onNovoLancamento(evento: any): void {
    try {
      this.lancamentosService.adicionar(evento);
      this.exibirToast('Lançamento adicionado com sucesso!', 'sucesso');
    } catch (err: any) {
      this.exibirToast(err.message, 'erro');
    }
  }

  onExcluir(evento: { id: string; desc: string }): void {
    this.itemParaExcluir = evento;
    this.modalAberto = true;
  }

  confirmarExclusao(): void {
    if (!this.itemParaExcluir) return;
    this.lancamentosService.remover(this.itemParaExcluir.id);
    this.extratoComponent?.limparMarcacao();
    this.fecharModal();
    this.exibirToast('Lançamento excluído com sucesso!', 'sucesso');
  }

  fecharModal(): void {
    this.modalAberto = false;
    this.itemParaExcluir = null;
    this.extratoComponent?.limparMarcacao();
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

    this.atualizarFiltros();
    this.lancamentos = this.filtrarLancamentos();
  }

  private atualizarFiltros(): void {
    const todos = this.lancamentosService.listar();
    const mesesMap = new Map<string, string>();

    todos.forEach((item) => {
      const data = new Date(item.data + 'T00:00:00');
      const value = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      const label = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      mesesMap.set(value, label.charAt(0).toUpperCase() + label.slice(1));
    });

    this.mesesDisponiveis = Array.from(mesesMap.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => b.value.localeCompare(a.value));

    if (!this.filtroMes && this.mesesDisponiveis.length > 0) {
      this.filtroMes = this.mesesDisponiveis[0].value;
    }

    const categorias = new Set<string>();
    todos.forEach((item) => categorias.add(item.categoria || 'Geral'));
    this.categoriasDisponiveis = Array.from(categorias).sort();
  }

  private filtrarLancamentos(): any[] {
    const todos = this.lancamentosService.listar();
    return todos.filter((item) => {
      const data = new Date(item.data + 'T00:00:00');
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      const categoriaMatch = this.filtroCategoria === 'todos' || item.categoria === this.filtroCategoria;
      const mesMatch = !this.filtroMes || mes === this.filtroMes;
      return mesMatch && categoriaMatch;
    });
  }

  private exibirToast(msg: string, tipo: 'sucesso' | 'erro'): void {
    this.toastMensagem = msg;
    this.toastTipo = tipo;
    setTimeout(() => {
      this.toastMensagem = '';
    }, 3000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
