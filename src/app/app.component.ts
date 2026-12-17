import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavegacionComponent } from './components/navegacion/navegacion.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavegacionComponent],
  template: `
    <a class="skip-link" href="#contenido" (click)="saltar($event)">Saltar al contenido</a>
    <app-navegacion />
    <main class="contenido" id="contenido" tabindex="-1">
      <div class="contenedor">
        <router-outlet />
      </div>
    </main>
    <footer class="pie-app">
      <div class="contenedor">
        🐾 RescatApp · Sistema de Control de Rescate de Animales · Universidad Técnica de Manabí · {{ anio }}
      </div>
    </footer>
  `
})
export class AppComponent {
  readonly anio = new Date().getFullYear();

  // Con rutas "#", el enlace de accesibilidad mueve el foco sin cambiar la ruta
  saltar(evento: Event): void {
    evento.preventDefault();
    document.getElementById('contenido')?.focus();
  }
}
