# RushTime — Frontend

Aplicación web desarrollada con Vue 3 para el seguimiento de películas y series. Permite descubrir contenido mediante la integración con la API de TMDB, guardar títulos con estados de seguimiento, marcar favoritos, crear listas personalizadas y escribir reseñas.

## Repositorio backend

https://github.com/Raquel-Camara/RushTime-Back

## Tecnologías

- Vue 3 + Composition API
- Pinia (gestión de estado global)
- Vue Router
- Bootstrap + Bootstrap Icons
- Vite

## Requisitos previos

El backend debe estar corriendo en `http://localhost:3000` antes de arrancar el frontend.

## Entorno de desarrollo recomendado

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (desactiva Vetur si lo tienes instalado).

**Extensión de navegador recomendada:**
- Chrome/Edge/Brave: [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- Firefox: [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)

## Instalación

Clona el repositorio e instala las dependencias:

```sh
npm install
```

Comprueba que `src/config.js` apunta a `http://localhost:3000/api`.

## Arrancar en desarrollo

```sh
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

## Build para producción

```sh
npm run build
```

## Configuración de Vite

[Vite Configuration Reference](https://vite.dev/config/)