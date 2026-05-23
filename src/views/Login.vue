<script setup>
import { ref } from "vue"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const email = ref("")
const password = ref("")
const error = ref("")
const errors = ref({})
const isLoading = ref(false)

function validarEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

function validarFormulario() {
  errors.value = {}

  if (!email.value.trim()) {
    errors.value.email = "El email es obligatorio"
  } else if (!validarEmail(email.value)) {
    errors.value.email = "Formato del email no es válido"
  }

  if (!password.value) {
    errors.value.password = "La contraseña es obligatoria"
  } else if (password.value.length < 6) {
    errors.value.password = "La contraseña debe tener al menos 6 caracteres"
  }

  return Object.keys(errors.value).length === 0
}

async function login() {
  error.value = ""
  if (!validarFormulario()) return
  isLoading.value = true

  try {
    const authStore = useAuthStore()
    await authStore.login(email.value.trim(), password.value)
    router.push({ name: "home" })
  } catch (e) {
    error.value = e.message || "Credenciales incorrectas"
  } finally {
    isLoading.value = false
  }
}

function irARegistro() {
  router.push({ name: "registro" })
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">

      <!--cabecera-->
      <div class="auth-header">
        <h1 class="auth-titulo">Iniciar sesión</h1>
        <p class="auth-subtitulo">Bienvenido de nuevo</p>
      </div>

      <!--error global-->
      <div v-if="error" class="auth-error">
        <i class="bi bi-exclamation-circle"></i> {{ error }}
      </div>

      <form @submit.prevent="login" class="auth-form">

        <div class="campo">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            v-model="email"
            placeholder="tucorreo@ejemplo.com"
            :class="{ 'campo-error': errors.email }"
            autocomplete="email"
          />
          <span v-if="errors.email" class="campo-error-msg">{{ errors.email }}</span>
        </div>

        <div class="campo">
          <label for="password">Contraseña</label>
          <input
            id="password"
            type="password"
            v-model="password"
            placeholder="••••••••"
            :class="{ 'campo-error': errors.password }"
            autocomplete="current-password"
          />
          <span v-if="errors.password" class="campo-error-msg">{{ errors.password }}</span>
        </div>

        <button type="submit" class="btn-auth" :disabled="isLoading">
          <span v-if="isLoading" class="spinner"></span>
          {{ isLoading ? 'Iniciando sesión...' : 'Entrar' }}
        </button>

      </form>

      <div class="auth-footer">
        <p>¿No tienes cuenta?
          <button type="button" class="btn-link" @click="irARegistro">
            Regístrate
          </button>
        </p>
      </div>

    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background: #161616;
  border: 1px solid #1e1e1e;
  border-radius: 12px;
  padding: 2.5rem;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}


.auth-titulo {
  font-size: 1.4rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.3rem;
}

.auth-subtitulo {
  font-size: 0.875rem;
  color: #555;
}

.auth-error {
  background: rgba(230, 57, 70, 0.1);
  border: 1px solid rgba(230, 57, 70, 0.2);
  border-radius: 6px;
  color: #E63946;
  font-size: 0.85rem;
  padding: 0.75rem 1rem;
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.campo label {
  font-size: 0.8rem;
  color: #666;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.campo input {
  background: #111111;
  border: 1px solid #2a2a2a;
  border-radius: 6px;
  color: #ffffff;
  padding: 0.7rem 0.9rem;
  font-size: 0.9rem;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.2s;
}

.campo input::placeholder {
  color: #333;
}

.campo input:focus {
  border-color: #3a3a3a;
}

.campo input.campo-error {
  border-color: rgba(230, 57, 70, 0.4);
}

.campo-error-msg {
  font-size: 0.78rem;
  color: #E63946;
}

.btn-auth {
  background: #40C4FF;
  border: none;
  border-radius: 6px;
  color: #111;
  padding: 0.75rem;
  font-size: 0.9rem;
  font-weight: 700;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-auth:hover {
  background: #29b6f6;
}

.btn-auth:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(0,0,0,0.2);
  border-top-color: #111;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.auth-footer {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: #555;
}

.btn-link {
  background: none;
  border: none;
  color: #40C4FF;
  cursor: pointer;
  font-size: 0.875rem;
  font-family: 'Inter', sans-serif;
  padding: 0;
  transition: color 0.2s;
}

.btn-link:hover {
  color: #29b6f6;
}
</style>