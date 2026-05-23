<script setup>
import { ref } from "vue"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const props = defineProps({
  usuario: Object
})

const emit = defineEmits(['perfil-actualizado'])
const authStore = useAuthStore()

const editando = ref(false)
const form = ref({
  username: '',
  avatar: ''
})
const guardando = ref(false)
const error = ref("")
const success = ref("")

//activa el modo edición con los datos actuales
function activarEdicion() {
  form.value.username = props.usuario.username
  form.value.avatar = props.usuario.avatar || ''
  editando.value = true
  error.value = ""
  success.value = ""
}

//guarda los cambios del perfil
async function guardarPerfil() {
  if (!form.value.username.trim()) {
    error.value = "El nombre de usuario es obligatorio"
    return
  }

  guardando.value = true
  error.value = ""
  success.value = ""

  try {
    const res = await fetch(`${API_URL}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        username: form.value.username.trim(),
        avatar: form.value.avatar.trim() || null
      })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    success.value = "Perfil actualizado correctamente"
    editando.value = false

    //actualizamos el username en el store si cambió
    if (form.value.username !== authStore.username) {
      authStore.updateUsername(form.value.username.trim())
    }

    //actualizamos el avatar en el store para que se refleje en el navbar
    authStore.updateAvatar(form.value.avatar.trim() || null)

    //notificamos al padre para que recargue los datos
    emit('perfil-actualizado')

  } catch (e) {
    error.value = e.message || "Error al actualizar el perfil"
  } finally {
    guardando.value = false
  }
}

function cerrarSesion() {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="perfil-general">

    <!--alertas-->
    <div v-if="success" class="alerta alerta-success">
      <i class="bi bi-check-circle"></i> {{ success }}
    </div>
    <div v-if="error" class="alerta alerta-error">
      <i class="bi bi-exclamation-circle"></i> {{ error }}
    </div>

    <!--modo edición-->
    <div v-if="editando" class="seccion-card">
      <h2 class="seccion-titulo">Editar perfil</h2>

      <div class="campo">
        <label for="username">Nombre de usuario</label>
        <input
          id="username"
          type="text"
          v-model="form.username"
          placeholder="tunombre"
        />
      </div>

      <div class="campo">
        <label for="avatar">URL de la foto de perfil</label>
        <input
          id="avatar"
          type="url"
          v-model="form.avatar"
          placeholder="https://ejemplo.com/foto.jpg"
        />
        <!--preview de la imagen si hay url-->
        <div v-if="form.avatar" class="avatar-preview">
          <img :src="form.avatar" alt="preview" />
          <span class="preview-label">Vista previa</span>
        </div>
      </div>

      <div class="botones-edicion">
        <button class="btn-guardar" @click="guardarPerfil" :disabled="guardando">
          <span v-if="guardando" class="spinner"></span>
          <i v-else class="bi bi-check-lg"></i>
          {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
        </button>
        <button class="btn-cancelar" @click="editando = false">
          Cancelar
        </button>
      </div>
    </div>

    <!--modo vista-->
    <div v-else>
      <div class="seccion-card">
        <div class="seccion-card-header">
          <h2 class="seccion-titulo">Información de la cuenta</h2>
          <button class="btn-editar" @click="activarEdicion">
            <i class="bi bi-pencil"></i> Editar
          </button>
        </div>

        <div class="dato">
          <span class="dato-label">
            <i class="bi bi-person"></i> Usuario
          </span>
          <span class="dato-valor">{{ usuario.username }}</span>
        </div>

        <div class="dato">
          <span class="dato-label">
            <i class="bi bi-envelope"></i> Email
          </span>
          <span class="dato-valor">{{ usuario.email }}</span>
        </div>

        <div class="dato">
          <span class="dato-label">
            <i class="bi bi-shield"></i> Rol
          </span>
          <span class="dato-valor">{{ usuario.role === 'admin' ? 'Administrador' : 'Usuario' }}</span>
        </div>

        <div class="dato">
          <span class="dato-label">
            <i class="bi bi-calendar3"></i> Miembro desde
          </span>
          <span class="dato-valor">
            {{ new Date(usuario.created_at).toLocaleDateString("es-ES") }}
          </span>
        </div>
      </div>

      <!--zona de peligro-->
      <div class="seccion-card zona-peligro">
        <h2 class="seccion-titulo">Sesión</h2>
        <p class="zona-desc">Cierra tu sesión en este dispositivo.</p>
        <button class="btn-cerrar-sesion" @click="cerrarSesion">
          <i class="bi bi-box-arrow-right"></i> Cerrar sesión
        </button>
      </div>
    </div>

  </div>
</template>

<style scoped>
@import '../assets/perfil.css';
</style>