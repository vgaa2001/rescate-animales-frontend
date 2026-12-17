# RescatApp – Frontend (Angular)

SPA del **Sistema de Control de Rescate de Animales**. Consume la API REST del backend
([rescate-animales-api](https://github.com/vgaa2001/rescate-animales-api)) y reutiliza el UI Kit CSS de la Unidad 3.

## Tecnologías
- Angular 19 (componentes standalone, signals, Reactive Forms, HttpClient)
- CSS3 propio (UI Kit de la Unidad 3) con diseño adaptable (responsive)
- Despliegue: Vercel (frontend) · Render (backend) · MongoDB Atlas (base de datos)

## Componentes
| Componente | Ruta | Función |
|---|---|---|
| `NavegacionComponent` | (todas) | Barra de navegación con menú responsive |
| `DashboardComponent` | `#/` | Indicadores, casos por estado y categoría, urgencia alta y recientes |
| `RegistroRescateComponent` | `#/registrar`, `#/editar/:id` | Formulario (titulo, descripcion, categoria, urgencia, estado) para crear (POST) y editar (PUT) |
| `ListadoCasosComponent` | `#/casos` | Lista, filtros (estado, categoría, urgencia), cambio de estado (PUT) y eliminación (DELETE) |

`RescateService` (`src/app/services`) centraliza las peticiones HTTP asíncronas (async/await).

## Seguridad (XSS)
- Angular escapa automáticamente todo lo que se muestra con `{{ }}` (no se usa `innerHTML`).
- `src/app/utils/sanitizar.ts` desinfecta los textos antes de enviarlos (quita etiquetas HTML, `javascript:` y `on...=`).
- El backend vuelve a sanitizar cada petición (defensa en profundidad).

## Ejecutar en local (desde cero)
```bash
npm install
npm start          # abre http://localhost:4200 (usa la API en http://localhost:3000/api)
```
El backend debe estar corriendo (`npm run dev` en el proyecto de la API).

## Desplegar en Vercel
1. En `src/environments/environment.ts` pon la URL de tu API en Render, por ejemplo
   `https://rescate-animales-api.onrender.com/api`.
2. Sube los cambios a GitHub.
3. En [vercel.com](https://vercel.com) → **Add New → Project** → importa este repositorio → **Deploy**.
   (`vercel.json` ya indica el comando `npm run build` y la carpeta `dist/rescate-animales-frontend/browser`).
4. Copia la URL que te da Vercel y colócala como `CORS_ORIGIN` en el backend (Render).
