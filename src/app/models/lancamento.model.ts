export interface Lancamento {
  id: string;
  descricao: string;
  valor: number;
  tipo: 'entrada' | 'saida' | 'investimento';
  data: string;
  categoria: string;
  criadoEm: string;
}

export interface Indicadores {
  saldo: number;
  totalEntradas: number;
  totalSaidas: number;
  totalInvestimentos: number;
  tetoGastos: number;
  margemDiaria: number;
  pctConsumido: number;
  diasRestantes: number;
  emAtencao: boolean;
  percentualPerfil: number;
}
