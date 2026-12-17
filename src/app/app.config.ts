import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Rutas con "#" para que el hosting estático (Vercel/Netlify/GitHub Pages) no devuelva 404 al recargar
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withFetch())
  ]
};
