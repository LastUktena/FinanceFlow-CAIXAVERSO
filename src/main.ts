import { bootstrapApplication } from '@angular/platform-browser';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, ChartOptions } from 'chart.js';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Registrar componentes do Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

bootstrapApplication(App, appConfig)
  .catch((err: any) => console.error(err));
