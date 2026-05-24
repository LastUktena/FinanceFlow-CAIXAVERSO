import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard.page';
import { LancamentosPage } from './pages/lancamentos.page';
import { MetasPage } from './pages/metas.page';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardPage },
  { path: 'lancamentos', component: LancamentosPage },
  { path: 'metas', component: MetasPage },
  { path: '**', redirectTo: 'dashboard' },
];
