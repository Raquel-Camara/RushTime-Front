<script setup>
import { ref, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const usuario = ref(null)
const isLoading = ref(false)

//pestañas del perfil
const pestañas = [
  { name: 'perfil', label: 'General', path: '/perfil', icon: 'bi-person' },
  { name: 'perfilFavoritos', label: 'Favoritos', path: '/perfil/favoritos', icon: 'bi-heart' },
  { name: 'perfilViendo', label: 'Viendo', path: '/perfil/viendo', icon: 'bi-play-circle' },
  { name: 'perfilVistos', label: 'Vistos', path: '/perfil/vistos', icon: 'bi-check-circle' },
  { name: 'perfilPendientes', label: 'Pendientes', path: '/perfil/pendientes', icon: 'bi-clock' },
  { name: 'perfilListas', label: 'Mis listas', path: '/perfil/listas', icon: 'bi-collection' },
]

//comprueba si la pestaña está activa según la ruta actual
function estaActiva(path) {
  if (path === '/perfil') {
    return route.path === '/perfil'
  }
  return route.path.startsWith(path)
}

async function obtenerPerfil() {
  isLoading.value = true
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    usuario.value = data
  } catch (e) {
    console.error("error al obtener perfil:", e)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  if (!authStore.isLoggedIn) {
    router.push({ name: 'login' })
    return
  }
  obtenerPerfil()
})
</script>

<template>
  <div class="perfil-page">

    <div v-if="isLoading" class="cargando">Cargando...</div>

    <div v-else-if="usuario">

      <!--cabecera del perfil-->
      <div class="perfil-hero">
        <div class="perfil-hero-inner">
          <div class="avatar-wrapper">
            <img
              v-if="usuario.avatar"
              :src="usuario.avatar"
              :alt="usuario.username"
              class="avatar"
            />
            <div v-else class="avatar-placeholder">
              {{ usuario.username.charAt(0).toUpperCase() }}
            </div>
          </div>

          <div class="perfil-hero-info">
            <h1 class="perfil-username">{{ usuario.username }}</h1>
            <p class="perfil-miembro">
              <i class="bi bi-calendar3"></i>
              Miembro desde {{ new Date(usuario.created_at).toLocaleDateString("es-ES") }}
            </p>
            <span v-if="usuario.role === 'admin'" class="badge-admin">
              <i class="bi bi-shield-lock"></i> Administrador
            </span>
          </div>
        </div>
      </div>

      <!--pestañas de navegación-->
      <div class="perfil-nav-wrapper">
        <div class="perfil-nav">
          <router-link
            v-for="pestaña in pestañas"
            :key="pestaña.name"
            :to="pestaña.path"
            :class="{ activa: estaActiva(pestaña.path) }"
            class="pestaña"
          >
            <i :class="`bi ${pestaña.icon}`"></i>
            {{ pestaña.label }}
          </router-link>
        </div>
      </div>

      <!--subvista activa-->
      <div class="perfil-contenido">
        <router-view :usuario="usuario" @perfil-actualizado="obtenerPerfil" />
      </div>
    </div>
  </div>
</template>

<style scoped>
@import '../assets/perfil.css';
</style>