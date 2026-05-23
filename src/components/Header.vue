<script setup>
import router from "@/router"

const props = defineProps({
  usuarioAutenticado: Object  //null si no hay sesión, objeto si está logueado
})

const emit = defineEmits(["sesionCerrada"])

//cierra la sesión y redirige al home
function cerrarSesion() {
  localStorage.removeItem("usuario")
  localStorage.removeItem("usuarioLogueado")
  emit("sesionCerrada")
  router.push({ name: "home" })
}

//va a la página de login
function irALogin() {
  router.push({ name: "login" })
}
</script>

<template>
  <header class="bg-dark text-white px-4 py-3 d-flex align-items-center justify-content-between">

    <!--LADO IZQUIERDO: Logo-->
    <div class="logo" @click="router.push({ name: 'home' })">
      <i class="bi bi-geo-alt-fill me-2 text-warning"></i>
      <span class="fw-bold fs-4">Free Tours</span>
    </div>

    <!--LADO DERECHO: Sesión-->
    <div>

      <!--si hay usuario logueado: muestra nombre + rol + botón cerrar sesión-->
      <div v-if="usuarioAutenticado" class="d-flex align-items-center gap-3">
        <span class="text-secondary">
          {{ usuarioAutenticado.usuario }}
          <span class="badge bg-warning text-dark ms-1">{{ usuarioAutenticado.rol }}</span>
        </span>
        <button class="btn btn-outline-danger btn-sm" @click="cerrarSesion">
          <i class="bi bi-box-arrow-right me-1"></i>Cerrar sesión
        </button>
      </div>

      <!--si NO hay usuario logueado: botón iniciar sesión-->
      <div v-else>
        <button class="btn btn-outline-light btn-sm" @click="irALogin">
          <i class="bi bi-box-arrow-in-right me-1"></i>Iniciar sesión
        </button>
      </div>

    </div>
  </header>
</template>

<style scoped>
</style>