import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Registro from '@/views/Registro.vue'
import DetallesPelicula from '@/views/DetallesPeliculas.vue'
import DetallesSeries from '@/views/DetallesSeries.vue'
import Buscar from '@/views/Buscar.vue'
import Admin from '@/views/Admin.vue'

import Perfil from '@/views/Perfil.vue'
import PerfilGeneral from '@/views/PerfilGeneral.vue'
import PerfilFavoritos from '@/views/PerfilFavoritos.vue'
import PerfilViendo from '@/views/PerfilViendo.vue'
import PerfilVistos from '@/views/PerfilVistos.vue'
import PerfilPendientes from '@/views/PerfilPendientes.vue'
import PerfilListas from '@/views/PerfilListas.vue'

import Peliculas from '@/views/Peliculas.vue'
import Series from '@/views/Series.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    },
    {
      path: '/registro',
      name: 'registro',
      component: Registro
    },
    {
      path: '/buscar',
      name: 'buscar',
      component: Buscar
    },
    {
      path: '/pelicula/:id',
      name: 'detallesPeliculas',
      component: DetallesPelicula
    },
    {
      path: '/serie/:id',
      name: 'detallesSeries',
      component: DetallesSeries
    },
    {
      path: '/admin',
      name: 'admin',
      component: Admin
    },
    {
      //ruta padre del perfil con sus rutas hijas
      path: '/perfil',
      component: Perfil,
      children: [
        {
          path: '',
          name: 'perfil',
          component: PerfilGeneral
        },
        {
          path: 'favoritos',
          name: 'perfilFavoritos',
          component: PerfilFavoritos
        },
        {
          path: 'viendo',
          name: 'perfilViendo',
          component: PerfilViendo
        },
        {
          path: 'vistos',
          name: 'perfilVistos',
          component: PerfilVistos
        },
        {
          path: 'pendientes',
          name: 'perfilPendientes',
          component: PerfilPendientes
        },
        {
          path: 'listas',
          name: 'perfilListas',
          component: PerfilListas
        },
      ]
    },
    {
      path: '/peliculas',
      name: 'peliculas',
      component: Peliculas
    },
    {
      path: '/series',
      name: 'series',
      component: Series
    },
  ],
})

export default router