/**
 * Formata um número como moeda BRL.
 */
export function formatarMoeda(valor: number): string {
  return (valor ?? 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
}

/**
 * Formata uma data ISO (YYYY-MM-DD) para exibição legível.
 */
export function formatarData(dataIso: string): string {
  if (!dataIso) return '—';
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano}`;
}

/**
 * Retorna o nome do mês atual em português.
 */
export function nomeMesAtual(): string {
  return new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

/**
 * Capitaliza a primeira letra de uma string.
 */
export function capitalizar(str: string | null | undefined): string {
  if (!str || typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
