import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { RegistroRescateComponent } from './components/registro-rescate/registro-rescate.component';
import { ListadoCasosComponent } from './components/listado-casos/listado-casos.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard | RescatApp' },
  { path: 'registrar', component: RegistroRescateComponent, title: 'Registrar rescate | RescatApp' },
  { path: 'editar/:id', component: RegistroRescateComponent, title: 'Editar rescate | RescatApp' },
  { path: 'casos', component: ListadoCasosComponent, title: 'Casos | RescatApp' },
  { path: '**', redirectTo: '' }
];
