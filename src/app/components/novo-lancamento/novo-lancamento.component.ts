import { Component, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-novo-lancamento',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card animate-in">
      <div class="card-header">
        <h2 class="card-title">
          <span class="icon">➕</span>
          Novo Lançamento
        </h2>
      </div>

      <form (ngSubmit)="onSubmit()" #formulario="ngForm" class="formulario">
        <div class="form-grid">
          <div class="form-group">
            <label for="descricao">Descrição *</label>
            <input
              id="descricao"
              type="text"
              name="descricao"
              [(ngModel)]="descricao"
              placeholder="Ex: Almoço"
              required
            />
          </div>

          <div class="form-group">
            <label for="valor">Valor *</label>
            <input
              id="valor"
              type="number"
              name="valor"
              [(ngModel)]="valor"
              placeholder="0,00"
              step="0.01"
              required
            />
          </div>

          <div class="form-group">
            <label for="tipo">Tipo *</label>
            <select id="tipo" name="tipo" [(ngModel)]="tipo" required>
              <option value="saida">Despesa</option>
              <option value="entrada">Receita</option>
              <option value="investimento">Investimento</option>
            </select>
          </div>

          <div class="form-group">
            <label for="data">Data *</label>
            <input id="data" type="date" name="data" [(ngModel)]="data" required />
            <small class="input-helper" *ngIf="dataInvalida">Data não pode ser futura.</small>
          </div>

          <div class="form-group">
            <label for="categoria">Categoria</label>
            <input
              id="categoria"
              type="text"
              name="categoria"
              [(ngModel)]="categoria"
              list="categorias"
              placeholder="Ex: Alimentação"
            />
            <datalist id="categorias">
              <option *ngFor="let item of categoriaSugestoes" [value]="item"></option>
            </datalist>
          </div>
        </div>

        <p class="form-error" *ngIf="erroFormulario">{{ erroFormulario }}</p>

        <button type="submit" class="btn-primario" [disabled]="enviando">
          {{ enviando ? 'Salvando...' : 'Salvar Lançamento' }}
        </button>
      </form>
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

      .formulario {
        display: flex;
        flex-direction: column;
        gap: var(--space-6);
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: var(--space-4);
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }

      label {
        font-size: var(--text-sm);
        font-weight: 600;
        color: var(--cor-texto-base);
      }

      input,
      select {
        padding: var(--space-3);
        border: 1px solid var(--cor-borda);
        border-radius: var(--radius-md);
        font-family: var(--font-corpo);
        font-size: var(--text-sm);
        color: var(--cor-texto-base);
        background: var(--cor-fundo);
        transition:
          border-color var(--transition-fast),
          box-shadow var(--transition-fast);
      }

      input:focus,
      select:focus {
        outline: none;
        border-color: var(--cor-primaria);
        box-shadow: var(--shadow-input);
      }

      input::placeholder {
        color: var(--cor-texto-leve);
      }

      .input-helper,
      .form-error {
        color: var(--cor-atencao);
        font-size: var(--text-xs);
        margin-top: var(--space-1);
      }

      .btn-primario {
        padding: var(--space-3) var(--space-6);
        background: var(--cor-primaria);
        color: white;
        border: none;
        border-radius: var(--radius-md);
        font-weight: 600;
        font-size: var(--text-sm);
        cursor: pointer;
        transition: background-color var(--transition-fast);
        font-family: var(--font-corpo);
      }

      .btn-primario:hover:not(:disabled) {
        background: var(--cor-secundaria);
      }

      .btn-primario:disabled {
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
export class NovoLancamentoComponent {
  @Output() salvar = new EventEmitter<any>();

  descricao = '';
  valor: number | null = null;
  tipo: 'entrada' | 'saida' | 'investimento' = 'saida';
  data = this.obterDataAtual();
  categoria = '';
  enviando = false;
  erroFormulario = '';

  get categoriaSugestoes(): string[] {
    const opcoes = {
      entrada: ['Salário', 'Freelance', 'Bônus', 'Receita extra'],
      saida: ['Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde'],
      investimento: ['Ações', 'Reserva', 'Fundos', 'Previdência'],
    };
    return opcoes[this.tipo] || [];
  }

  get dataInvalida(): boolean {
    if (!this.data) return false;
    const hoje = new Date();
    const selecionada = new Date(this.data + 'T23:59:59');
    return selecionada > hoje;
  }

  onSubmit(): void {
    this.erroFormulario = '';

    if (!this.descricao.trim()) {
      this.erroFormulario = 'A descrição é obrigatória.';
      return;
    }

    if (!this.valor || this.valor <= 0) {
      this.erroFormulario = 'O valor deve ser maior que zero.';
      return;
    }

    if (!this.data || this.dataInvalida) {
      this.erroFormulario = 'Insira uma data válida e não futura.';
      return;
    }

    this.enviando = true;
    this.salvar.emit({
      descricao: this.descricao.trim(),
      valor: this.valor,
      tipo: this.tipo,
      data: this.data,
      categoria: this.categoria.trim(),
    });

    setTimeout(() => {
      this.limpar();
      this.enviando = false;
    }, 300);
  }

  private limpar(): void {
    this.descricao = '';
    this.valor = null;
    this.tipo = 'saida';
    this.data = this.obterDataAtual();
    this.categoria = '';
    this.erroFormulario = '';
  }

  private obterDataAtual(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
