<script setup>
import { ref } from "vue"
import { storeToRefs } from "pinia"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const authStore = useAuthStore()
const { isLoggedIn, isAdmin, username, avatar } = storeToRefs(authStore)

const queryNavbar = ref("")
const dropdownAbierto = ref(false)

function buscarDesdeNavbar() {
  if (!queryNavbar.value.trim()) return
  router.push({ name: "buscar", query: { q: queryNavbar.value.trim() } })
  queryNavbar.value = ""
}

function navegarA(ruta) {
  dropdownAbierto.value = false
  router.push(ruta)
}

function cerrarSesion() {
  dropdownAbierto.value = false
  authStore.logout()
  router.push({ name: "login" })
}
</script>

<template>
  <nav class="navbar navbar-expand-lg">
    <div class="container-fluid px-4">

      <!--logo-->
      <router-link to="/" class="navbar-brand">
        <img src="../assets/logo.svg" alt="RushTime" class="navbar-logo" />

        <span class="brand-text">
          <span class="brand-rush">Rush</span><span class="brand-time">Time</span>
        </span>
      </router-link>

      <!--buscador-->
      <div class="navbar-search mx-auto">
        <div class="input-group">
          <input
            type="text"
            class="form-control search-input"
            v-model="queryNavbar"
            placeholder="Buscar películas o series..."
            @keyup.enter="buscarDesdeNavbar"
          />
          <button class="btn-search" @click="buscarDesdeNavbar">
            <i class="bi bi-search"></i>
          </button>
        </div>
      </div>

      <!--links-->
      <div class="navbar-links">
        <div v-if="isLoggedIn" class="navbar-auth">
          <router-link to="/" class="nav-link">Inicio</router-link>
          <router-link to="/peliculas" class="nav-link">Películas</router-link>
          <router-link to="/series" class="nav-link">Series</router-link>
          <router-link v-if="isAdmin" to="/admin" class="nav-link nav-admin">Admin</router-link>

          <!--dropdown perfil-->
          <div class="dropdown-wrapper">
            <button class="dropdown-trigger" @click="dropdownAbierto = !dropdownAbierto">
              <img v-if="avatar" :src="avatar" class="navbar-avatar" alt="avatar" />
              <div v-else class="navbar-avatar-placeholder">
                {{ username?.charAt(0).toUpperCase() }}
              </div>
              <span class="navbar-username">{{ username }}</span>
              <i class="bi bi-chevron-down flecha" :class="{ 'flecha-abierta': dropdownAbierto }"></i>
            </button>

            <div v-if="dropdownAbierto" class="dropdown-menu-custom">
              <button @click="navegarA('/perfil')">
                <i class="bi bi-person"></i> Mi perfil
              </button>
              <button @click="navegarA('/perfil/favoritos')">
                <i class="bi bi-heart"></i> Favoritos
              </button>
              <button @click="navegarA('/perfil/viendo')">
                <i class="bi bi-play-circle"></i> Viendo
              </button>
              <button @click="navegarA('/perfil/vistos')">
                <i class="bi bi-check-circle"></i> Vistos
              </button>
              <button @click="navegarA('/perfil/pendientes')">
                <i class="bi bi-clock"></i> Pendientes
              </button>
              <button @click="navegarA('/perfil/listas')">
                <i class="bi bi-collection"></i> Mis listas
              </button>
            </div>
          </div>

          <button class="btn-cerrar-sesion" @click="cerrarSesion">
            <i class="bi bi-box-arrow-right"></i> Cerrar sesión
          </button>
        </div>

        <div v-else class="navbar-noauth">
          <router-link to="/" class="nav-link">Inicio</router-link>
          <router-link to="/peliculas" class="nav-link">Películas</router-link>
          <router-link to="/series" class="nav-link">Series</router-link>
          <router-link to="/login" class="btn-outline-gris">Iniciar sesión</router-link>
          <router-link to="/registro" class="btn-verde">Registrarse</router-link>
        </div>
      </div>
    </div>
  </nav>

  <div v-if="dropdownAbierto" class="overlay" @click="dropdownAbierto = false"></div>
</template>

<style scoped>
.navbar {
  background-color: #111111;
  border-bottom: 1px solid #222222;
  padding: 0.75rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.container-fluid {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/*logo*/
.navbar-brand {
  text-decoration: none;
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: -1px;
  white-space: nowrap;
}

.brand-rush {
  color: #40C4FF;
}

.brand-time {
  color: #CE93D8;
}

/*buscador*/
.navbar-search {
  flex: 1;
  max-width: 450px;
}

.input-group {
  display: flex;
}

.navbar .search-input {
  flex: 1;
  background: #1e1e1e;
  border: 1px solid #2e2e2e;
  border-right: none;
  color: #fff;
  padding: 0.45rem 0.85rem;
  border-radius: 6px 0 0 6px;
  font-size: 0.9rem;
  outline: none;
}

.search-input::placeholder {
  color: #555;
}

.search-input:focus {
  border-color: #40C4FF;
  background: #1e1e1e;
}

.btn-search {
  background: #1e1e1e;
  border: 1px solid #2e2e2e;
  border-left: none;
  color: #555;
  padding: 0.45rem 0.85rem;
  border-radius: 0 6px 6px 0;
  cursor: pointer;
  transition: color 0.2s;
}

.btn-search:hover {
  color: #40C4FF;
}

/*links*/
.navbar-links {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.navbar-auth {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.navbar-noauth {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-link {
  color: #aaaaaa;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.2s;
}

.nav-link:hover {
  color: #ffffff;
}

.nav-link.router-link-active {
  color: #40C4FF;
  font-weight: 600;
}

.nav-admin.router-link-active {
  color: #CE93D8;
}

/*dropdown*/
.dropdown-wrapper {
  position: relative;
}

.dropdown-trigger {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  background: #1e1e1e;
  border: 1px solid #2e2e2e;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  color: #fff;
  transition: border-color 0.2s;
}

.dropdown-trigger:hover {
  border-color: #40C4FF;
}

.navbar-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #40C4FF;
}

.navbar-avatar-placeholder {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #40C4FF;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: bold;
}

.navbar-username {
  font-size: 0.875rem;
  color: #e0e0e0;
}

.flecha {
  font-size: 0.65rem;
  color: #555;
  transition: transform 0.2s;
}

.flecha-abierta {
  transform: rotate(180deg);
}

.dropdown-menu-custom {
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  min-width: 200px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  z-index: 200;
  overflow: hidden;
}

.dropdown-menu-custom button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.7rem 1rem;
  text-align: left;
  background: none;
  border: none;
  border-bottom: 1px solid #222;
  cursor: pointer;
  font-size: 0.875rem;
  color: #aaaaaa;
  transition: background 0.15s, color 0.15s;
}

.dropdown-menu-custom button:last-child {
  border-bottom: none;
}

.dropdown-menu-custom button:hover {
  background: #222;
  color: #ffffff;
}

.dropdown-menu-custom i {
  color: #444;
  font-size: 0.9rem;
  width: 16px;
}

.dropdown-menu-custom button:hover i {
  color: #40C4FF;
}

/*botones*/
.btn-cerrar-sesion {
  background: transparent;
  border: 1px solid #2e2e2e;
  color: #aaaaaa;
  font-size: 0.85rem;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.btn-cerrar-sesion:hover {
  border-color: #E63946;
  color: #E63946;
}

.btn-verde {
  background: transparent;
  border: 1px solid #2e2e2e;
  color: #aaaaaa;
  font-size: 0.85rem;
  padding: 0.35rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
  display: inline-flex;
  align-items: center;
}

.btn-verde:hover {
  border-color: #00E676;
  color: #00E676;
}

.btn-outline-gris {
  background: transparent;
  border: 1px solid #2e2e2e;
  color: #aaaaaa;
  font-size: 0.875rem;
  padding: 0.35rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  transition: border-color 0.2s, color 0.2s;
  display: inline-flex;
  align-items: center;
}

.btn-outline-gris:hover {
  border-color: #555;
  color: #ffffff;
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 99;
}

.navbar-logo {
  height: 28px;
  width: auto;
  display: block;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.brand-text {
  display: flex;
  gap: 0; /* importante */
}

</style>