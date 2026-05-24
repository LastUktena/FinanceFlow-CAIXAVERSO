import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PersistenciaService {
  static readonly KEYS = {
    LANCAMENTOS: 'ff_lancamentos',
    PERFIL: 'ff_perfil',
  };

  perfil$ = new BehaviorSubject<string>('moderado');

  constructor() {
    const perfil = this.ler(PersistenciaService.KEYS.PERFIL, 'moderado');
    this.perfil$.next(perfil);
  }

  /**
   * Lê um valor do localStorage.
   */
  ler<T = any>(chave: string, padrao: T): T {
    try {
      const valor = localStorage.getItem(chave);
      return valor ? JSON.parse(valor) : padrao;
    } catch {
      return padrao;
    }
  }

  /**
   * Salva um valor no localStorage.
   */
  salvar(chave: string, valor: any): void {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (err) {
      console.error('Erro ao salvar no localStorage:', err);
    }
  }

  definirPerfil(perfil: string): void {
    this.salvar(PersistenciaService.KEYS.PERFIL, perfil);
    this.perfil$.next(perfil);
  }
}
