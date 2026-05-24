import { Injectable } from '@angular/core';
import { Indicadores } from '../models/lancamento.model';

@Injectable({
  providedIn: 'root',
})
export class CalculoMetasService {
  static readonly PERFIS = {
    conservador: { label: 'Conservador', percentual: 60 },
    moderado: { label: 'Moderado', percentual: 75 },
    arrojado: { label: 'Arrojado', percentual: 90 },
  };

  /**
   * Calcula o teto de gastos com base no perfil.
   */
  calcularTeto(totalEntradas: number, perfil: string = 'moderado'): number {
    const config =
      (CalculoMetasService.PERFIS as any)[perfil] || (CalculoMetasService.PERFIS as any).moderado;
    return totalEntradas * (config.percentual / 100);
  }

  /**
   * Calcula a margem diária disponível.
   */
  calcularMargemDiaria(tetoGastos: number, totalSaidas: number): number {
    const diasRestantes = this.diasRestantesNoMes();
    if (diasRestantes <= 0) return 0;
    return (tetoGastos - totalSaidas) / diasRestantes;
  }

  /**
   * Calcula quantos dias restam no mês atual.
   */
  diasRestantesNoMes(): number {
    const agora = new Date();
    const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate();
    return ultimoDia - agora.getDate() + 1;
  }

  /**
   * Calcula o percentual consumido em relação ao teto.
   */
  calcularPercentualConsumido(totalSaidas: number, tetoGastos: number): number {
    if (!tetoGastos || tetoGastos <= 0) return 0;
    return Math.min((totalSaidas / tetoGastos) * 100, 100);
  }

  /**
   * Retorna se o consumo está em zona de atenção (≥ 80%).
   */
  emZonaAtencao(percentual: number): boolean {
    return percentual >= 80;
  }

  /**
   * Calcula todos os indicadores.
   */
  calcularTodos(entradas: number, saidas: number, perfil: string = 'moderado'): Indicadores {
    const saldo = entradas - saidas;
    const teto = this.calcularTeto(entradas, perfil);
    const margemDiaria = this.calcularMargemDiaria(teto, saidas);
    const pctConsumido = this.calcularPercentualConsumido(saidas, teto);
    const diasRestantes = this.diasRestantesNoMes();
    const config =
      (CalculoMetasService.PERFIS as any)[perfil] || (CalculoMetasService.PERFIS as any).moderado;

    return {
      saldo,
      totalEntradas: entradas,
      totalSaidas: saidas,
      totalInvestimentos: 0,
      tetoGastos: teto,
      margemDiaria,
      pctConsumido,
      diasRestantes,
      emAtencao: this.emZonaAtencao(pctConsumido),
      percentualPerfil: config.percentual,
    };
  }
}
