<script setup>
import { ref, onMounted } from "vue"
import { useRoute } from "vue-router"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"

const route = useRoute()
const authStore = useAuthStore()

const serie = ref(null)
const resenias = ref([])
const customLists = ref([])
const mostrarModalListas = ref(false)
const isLoading = ref(false)
const error = ref("")
const contenidoGuardado = ref(null)
const esFavorito = ref(false)

//toast
const toastVisible = ref(false)
const toastMsg = ref("")
const toastTipo = ref("success")

function mostrarToast(msg, tipo = "success") {
  toastMsg.value = msg
  toastTipo.value = tipo
  toastVisible.value = true
  setTimeout(() => { toastVisible.value = false }, 2500)
}

//datos del formulario de reseña
const nuevaResenia = ref({
  rating: 5,
  content: ""
})
const enviandoResenia = ref(false)
const errorResenia = ref("")
const exitoResenia = ref("")

const TMDB_IMG = "https://image.tmdb.org/t/p/w500"
const TMDB_BACKDROP = "https://image.tmdb.org/t/p/w1280"

async function obtenerSerie() {
  isLoading.value = true
  error.value = ""
  try {
    const res = await fetch(`${API_URL}/tmdb/serie/${route.params.id}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    serie.value = data
  } catch (e) {
    error.value = "Error al cargar la serie."
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

//obtiene las reseñas de esta serie
async function obtenerResenias() {
  try {
    const res = await fetch(
      `${API_URL}/reviews?tmdb_id=${route.params.id}&media_type=tv`
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    resenias.value = data
  } catch (e) {
    console.error("error al obtener reseñas:", e)
  }
}

//obtiene las listas personalizadas del usuario
async function obtenerCustomLists() {
  if (!authStore.isLoggedIn) return
  try {
    const res = await fetch(`${API_URL}/custom-lists`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    customLists.value = data
  } catch (e) {
    console.error("error al obtener listas personalizadas:", e)
  }
}

//obtiene el estado actual de esta serie para el usuario
async function obtenerEstadoGuardado() {
  if (!authStore.isLoggedIn) return
  try {
    const res = await fetch(`${API_URL}/lists`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    //buscamos si esta serie ya está guardada
    const encontrado = data.find(
      item => item.tmdb_id === serie.value.id && item.media_type === 'tv'
    )
    if (encontrado) {
      contenidoGuardado.value = encontrado.status
      esFavorito.value = encontrado.is_favorite === 1
    }
  } catch (e) {
    console.error("error al obtener estado guardado:", e)
  }
}

//guarda la serie con el estado seleccionado (no afecta a favoritos)
async function guardarContenido(status) {
  if (!authStore.isLoggedIn) return
  try {
    const res = await fetch(`${API_URL}/lists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        //el token identifica al usuario
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        tmdb_id: serie.value.id,
        media_type: "tv",
        status: status
      })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    //actualizamos el estado local sin recargar
    contenidoGuardado.value = status
  } catch (e) {
    console.error(e)
    mostrarToast("Error al guardar", "error")
  }
}

//toggle de favorito independiente del estado
async function toggleFavorito() {
  if (!authStore.isLoggedIn) return
  try {
    const res = await fetch(`${API_URL}/lists/favorite`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        tmdb_id: serie.value.id,
        media_type: "tv"
      })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    //actualizamos el favorito localmente
    esFavorito.value = data.is_favorite === 1
  } catch (e) {
    console.error(e)
    mostrarToast("Error al actualizar favoritos", "error")
  }
}

//añade la serie a una lista personalizada
async function añadirACustomList(listaId) {
  try {
    const res = await fetch(`${API_URL}/custom-lists/${listaId}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        tmdb_id: serie.value.id,
        media_type: "tv"
      })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    mostrarModalListas.value = false
    mostrarToast("Añadido a la lista correctamente")
  } catch (e) {
    mostrarToast(e.message || "Error al añadir a la lista", "error")
  }
}

//envía una nueva reseña
async function enviarResenia() {
  errorResenia.value = ""
  exitoResenia.value = ""

  //validación mínima del formulario
  if (!nuevaResenia.value.content.trim()) {
    errorResenia.value = "El texto de la reseña es obligatorio"
    return
  }

  enviandoResenia.value = true

  try {
    const res = await fetch(`${API_URL}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        //el token identifica al usuario que escribe la reseña
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        tmdb_id: serie.value.id,
        media_type: "tv",
        rating: nuevaResenia.value.rating,
        content: nuevaResenia.value.content.trim()
      })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    exitoResenia.value = "¡Reseña publicada correctamente!"
    nuevaResenia.value = { rating: 5, content: "" }
    await obtenerResenias()

  } catch (e) {
    errorResenia.value = e.message || "Error al publicar la reseña"
  } finally {
    enviandoResenia.value = false
  }
}

//elimina una reseña propia
async function eliminarResenia(id) {
  try {
    await fetch(`${API_URL}/reviews/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    //eliminamos la reseña localmente sin recargar
    resenias.value = resenias.value.filter(r => r.id !== id)
  } catch (e) {
    console.error("error al eliminar reseña:", e)
  }
}

onMounted(async () => {
  await obtenerSerie()
  await obtenerResenias()
  await obtenerCustomLists()
  await obtenerEstadoGuardado()
})
</script>

<template>
  <div class="detalle-page">

    <!--toast-->
    <div v-if="toastVisible" class="toast-wrapper">
      <div class="toast-msg" :class="toastTipo === 'error' ? 'toast-error' : 'toast-success'">
        <i :class="toastTipo === 'error' ? 'bi bi-exclamation-circle-fill' : 'bi bi-check-circle-fill'"></i>
        {{ toastMsg }}
      </div>
    </div>

    <div v-if="isLoading" class="cargando">Cargando...</div>
    <div v-else-if="error" class="alert-error">{{ error }}</div>

    <div v-else-if="serie">

      <!--backdrop-->
      <div
        class="backdrop"
        :style="serie.backdrop_path ? `background-image: url(${TMDB_BACKDROP + serie.backdrop_path})` : ''"
      >
        <div class="backdrop-overlay"></div>
      </div>

      <!--contenido principal-->
      <div class="detalle-wrapper">
        <div class="detalle-header">

          <!--póster-->
          <div class="poster-wrapper">
            <img
              v-if="serie.poster_path"
              :src="TMDB_IMG + serie.poster_path"
              :alt="serie.name"
              class="poster"
            />
            <div v-else class="poster-placeholder">
              <i class="bi bi-image"></i>
            </div>
          </div>

          <!--info-->
          <div class="detalle-info">
            <h1 class="titulo">{{ serie.name }}</h1>
            <p v-if="serie.tagline" class="tagline">{{ serie.tagline }}</p>

            <!--meta info-->
            <div class="meta">
              <span class="meta-item">
                <i class="bi bi-calendar3"></i>
                {{ serie.first_air_date?.slice(0, 4) }}
              </span>
              <span class="meta-separador">·</span>
              <span class="meta-item">
                <i class="bi bi-collection-play"></i>
                {{ serie.number_of_seasons }} temp · {{ serie.number_of_episodes }} ep
              </span>
              <span class="meta-separador">·</span>
              <span class="meta-item rating">
                <i class="bi bi-star-fill"></i>
                {{ serie.vote_average?.toFixed(1) }}
              </span>
              <span class="meta-separador">·</span>
              <span class="meta-item">
                <i class="bi bi-broadcast"></i>
                {{ serie.status }}
              </span>
            </div>

            <!--géneros-->
            <div class="generos">
              <span
                v-for="genero in serie.genres"
                :key="genero.id"
                class="genero-tag"
              >
                {{ genero.name }}
              </span>
            </div>

            <!--sinopsis-->
            <p class="overview">{{ serie.overview }}</p>

            <!--botones de estado-->
            <div v-if="authStore.isLoggedIn" class="acciones">
              <div class="botones-estado">
                <button
                  @click="guardarContenido('watching')"
                  class="btn-estado"
                  :class="{ 'btn-activo': contenidoGuardado === 'watching' }"
                >
                  <i :class="contenidoGuardado === 'watching' ? 'bi bi-play-circle-fill' : 'bi bi-play-circle'"></i>
                  Viendo
                </button>
                <button
                  @click="guardarContenido('watched')"
                  class="btn-estado"
                  :class="{ 'btn-activo': contenidoGuardado === 'watched' }"
                >
                  <i :class="contenidoGuardado === 'watched' ? 'bi bi-check-circle-fill' : 'bi bi-check-circle'"></i>
                  Vista
                </button>
                <button
                  @click="guardarContenido('pending')"
                  class="btn-estado"
                  :class="{ 'btn-activo': contenidoGuardado === 'pending' }"
                >
                  <i :class="contenidoGuardado === 'pending' ? 'bi bi-clock-fill' : 'bi bi-clock'"></i>
                  Pendiente
                </button>
                <button
                  @click="guardarContenido('abandoned')"
                  class="btn-estado"
                  :class="{ 'btn-activo': contenidoGuardado === 'abandoned' }"
                >
                  <i :class="contenidoGuardado === 'abandoned' ? 'bi bi-x-circle-fill' : 'bi bi-x-circle'"></i>
                  Abandonada
                </button>
                <!--favorito es independiente del estado-->
                <button
                  @click="toggleFavorito"
                  class="btn-estado btn-favorita"
                  :class="{ 'btn-favorita-activo': esFavorito }"
                >
                  <i :class="esFavorito ? 'bi bi-heart-fill' : 'bi bi-heart'"></i>
                  Favorita
                </button>
              </div>

              <!--listas personalizadas-->
              <div class="custom-lists-section">
                <button
                  class="btn-custom-list"
                  @click="mostrarModalListas = !mostrarModalListas"
                >
                  <i class="bi bi-collection"></i>
                  {{ mostrarModalListas ? 'Cerrar' : 'Añadir a lista' }}
                </button>

                <div v-if="mostrarModalListas" class="custom-lists-dropdown">
                  <p v-if="customLists.length === 0" class="sin-listas">
                    No tienes listas personalizadas todavía.
                  </p>
                  <button
                    v-else
                    v-for="lista in customLists"
                    :key="lista.id"
                    class="custom-list-btn"
                    @click="añadirACustomList(lista.id)"
                  >
                    <i class="bi bi-plus"></i> {{ lista.name }}
                  </button>
                </div>
              </div>
            </div>

            <p v-else class="login-hint">
              <router-link to="/login">Inicia sesión</router-link> para guardar esta serie
            </p>
          </div>
        </div>

        <!--sección de reseñas-->
        <div class="resenias-seccion">
          <h2 class="seccion-titulo">
            <i class="bi bi-chat-quote"></i> Reseñas
          </h2>

          <!--formulario-->
          <div v-if="authStore.isLoggedIn" class="formulario-resenia">
            <h3>Escribe tu reseña</h3>

            <div v-if="errorResenia" class="alert-error">{{ errorResenia }}</div>
            <div v-if="exitoResenia" class="alert-success">{{ exitoResenia }}</div>

            <div class="campo">
              <label>Puntuación: <span class="rating-valor">{{ nuevaResenia.rating }}/10</span></label>
              <input
                type="range"
                min="1"
                max="10"
                v-model="nuevaResenia.rating"
                class="rating-slider"
              />
            </div>

            <div class="campo">
              <label>Tu reseña</label>
              <textarea
                v-model="nuevaResenia.content"
                placeholder="¿Qué te pareció esta serie?"
                rows="4"
              ></textarea>
            </div>

            <button class="btn-publicar" @click="enviarResenia" :disabled="enviandoResenia">
              {{ enviandoResenia ? 'Publicando...' : 'Publicar reseña' }}
            </button>
          </div>

          <p v-else class="login-hint">
            <router-link to="/login">Inicia sesión</router-link> para escribir una reseña
          </p>

          <!--lista de reseñas-->
          <div v-if="resenias.length === 0" class="sin-resenias">
            No hay reseñas todavía. ¡Sé el primero!
          </div>

          <div v-else class="lista-resenias">
            <div v-for="resenia in resenias" :key="resenia.id" class="resenia-card">
              <div class="resenia-header">
                <span class="resenia-usuario">{{ resenia.username }}</span>
                <span class="resenia-rating">
                  <i class="bi bi-star-fill"></i> {{ resenia.rating }}/10
                </span>
                <span class="resenia-fecha">
                  {{ new Date(resenia.created_at).toLocaleDateString("es-ES") }}
                </span>
                <button
                  v-if="authStore.username === resenia.username || authStore.isAdmin"
                  class="btn-eliminar"
                  @click="eliminarResenia(resenia.id)"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>
              <p class="resenia-content">{{ resenia.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>