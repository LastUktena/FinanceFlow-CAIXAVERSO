import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Lancamento } from '../models/lancamento.model';
import { PersistenciaService } from './persistencia.service';

@Injectable({
  providedIn: 'root',
})
export class LancamentosService {
  private lancamentos$ = new BehaviorSubject<Lancamento[]>([]);
  lancamentos = this.lancamentos$.asObservable();

  constructor(private persistencia: PersistenciaService) {
    this.carregarLancamentos();
  }

  private carregarLancamentos(): void {
    const dados = this.persistencia.ler<Lancamento[]>(PersistenciaService.KEYS.LANCAMENTOS, []);
    if (dados.length === 0) {
      const iniciais = this.criarLancamentosMock();
      this.persistencia.salvar(PersistenciaService.KEYS.LANCAMENTOS, iniciais);
      this.lancamentos$.next(iniciais);
      return;
    }
    this.lancamentos$.next(dados);
  }

  private criarLancamentosMock(): Lancamento[] {
    const hoje = new Date().toISOString().slice(0, 10);
    return [
      {
        id: crypto.randomUUID(),
        descricao: 'Salário',
        valor: 5500,
        tipo: 'entrada',
        data: hoje,
        categoria: 'Salário',
        criadoEm: new Date().toISOString(),
      },
      {
        id: crypto.randomUUID(),
        descricao: 'Supermercado',
        valor: 820.05,
        tipo: 'saida',
        data: hoje,
        categoria: 'Alimentação',
        criadoEm: new Date().toISOString(),
      },
      {
        id: crypto.randomUUID(),
        descricao: 'Aporte para reserva',
        valor: 450,
        tipo: 'investimento',
        data: hoje,
        categoria: 'Investimentos',
        criadoEm: new Date().toISOString(),
      },
    ];
  }

  listar(): Lancamento[] {
    return this.lancamentos$.getValue();
  }

  adicionar(dados: Omit<Lancamento, 'id' | 'criadoEm'>): Lancamento {
    const novo: Lancamento = {
      id: crypto.randomUUID(),
      descricao: dados.descricao.trim(),
      valor: Math.abs(Number(dados.valor)),
      tipo: dados.tipo,
      data: dados.data,
      categoria: dados.categoria || 'Geral',
      criadoEm: new Date().toISOString(),
    };

    if (!novo.descricao) throw new Error('A descrição é obrigatória.');
    if (isNaN(novo.valor) || novo.valor <= 0) throw new Error('O valor deve ser maior que zero.');
    if (!novo.data) throw new Error('A data é obrigatória.');
    if (!['entrada', 'saida', 'investimento'].includes(novo.tipo)) throw new Error('Tipo inválido.');

    const atuais = this.listar();
    atuais.push(novo);
    this.persistencia.salvar(PersistenciaService.KEYS.LANCAMENTOS, atuais);
    this.lancamentos$.next(atuais);
    return novo;
  }

  remover(id: string): boolean {
    const atuais = this.listar();
    const idx = atuais.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    atuais.splice(idx, 1);
    this.persistencia.salvar(PersistenciaService.KEYS.LANCAMENTOS, atuais);
    this.lancamentos$.next(atuais);
    return true;
  }

  listarPorMesEAno(mes: number, ano: number): Lancamento[] {
    return this.listar().filter((l) => {
      const d = new Date(l.data + 'T00:00:00');
      return d.getMonth() === mes && d.getFullYear() === ano;
    });
  }

  doMesAtual(): Lancamento[] {
    const agora = new Date();
    return this.listarPorMesEAno(agora.getMonth(), agora.getFullYear());
  }

  totalEntradas(): number {
    return this.doMesAtual()
      .filter((l) => l.tipo === 'entrada')
      .reduce((acc, l) => acc + l.valor, 0);
  }

  totalSaidas(): number {
    return this.doMesAtual()
      .filter((l) => l.tipo === 'saida')
      .reduce((acc, l) => acc + l.valor, 0);
  }

  totalInvestimentos(): number {
    return this.doMesAtual()
      .filter((l) => l.tipo === 'investimento')
      .reduce((acc, l) => acc + l.valor, 0);
  }

  saldo(): number {
    return this.totalEntradas() - this.totalSaidas();
  }
}
