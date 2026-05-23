<script setup>
import { ref, onMounted } from "vue"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const props = defineProps({
  //estado a filtrar: watching, watched, pending, abandoned
  status: String,
  //si es true filtra por is_favorite en vez de por status
  isFavorite: Boolean
})

const authStore = useAuthStore()
const contenido = ref([])
const isLoading = ref(false)

const TMDB_IMG = "https://image.tmdb.org/t/p/w300"

async function obtenerContenido() {
  isLoading.value = true
  try {
    const res = await fetch(`${API_URL}/lists`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    //filtramos por favorito o por estado según la prop recibida
    const filtrado = props.isFavorite
      ? data.filter(item => item.is_favorite === 1)
      : data.filter(item => item.status === props.status)

    //enriquecemos con datos de tmdb
    const detallados = await Promise.all(
      filtrado.map(async (item) => {
        const endpoint = item.media_type === "movie"
          ? `${API_URL}/tmdb/movie/${item.tmdb_id}`
          : `${API_URL}/tmdb/serie/${item.tmdb_id}`

        const resTmdb = await fetch(endpoint)
        const detalle = await resTmdb.json()

        return {
          ...item,
          titulo: detalle.title || detalle.name,
          poster: detalle.poster_path,
          puntuacion: detalle.vote_average?.toFixed(1)
        }
      })
    )

    contenido.value = detallados
  } catch (e) {
    console.error("error al obtener contenido:", e)
  } finally {
    isLoading.value = false
  }
}

async function eliminarItem(id) {
  try {
    await fetch(`${API_URL}/lists/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    contenido.value = contenido.value.filter(item => item.id !== id)
  } catch (e) {
    console.error("error al eliminar item:", e)
  }
}

function verDetalle(item) {
  if (item.media_type === "movie") {
    router.push({ name: "detallesPeliculas", params: { id: item.tmdb_id } })
  } else {
    router.push({ name: "detallesSeries", params: { id: item.tmdb_id } })
  }
}

onMounted(() => {
  obtenerContenido()
})
</script>

<template>
  <div class="contenido-grid-wrapper">

    <div v-if="isLoading" class="cargando-contenido">
      <i class="bi bi-hourglass-split"></i> Cargando...
    </div>

    <div v-else-if="contenido.length === 0" class="sin-contenido">
      <i class="bi bi-inbox"></i>
      <p>No tienes contenido aquí todavía.</p>
    </div>

    <div v-else class="contenido-grid">
      <div
        v-for="item in contenido"
        :key="item.id"
        class="item-card"
      >
        <div class="item-poster-wrapper" @click="verDetalle(item)">
          <img
            v-if="item.poster"
            :src="TMDB_IMG + item.poster"
            :alt="item.titulo"
            class="item-poster"
          />
          <div v-else class="sin-imagen">
            <i class="bi bi-image"></i>
          </div>
        </div>

        <div class="item-info">
          <p class="item-titulo" @click="verDetalle(item)">{{ item.titulo }}</p>
          <p class="item-tipo">
            <i :class="item.media_type === 'movie' ? 'bi bi-camera-reels' : 'bi bi-tv'"></i>
            {{ item.media_type === 'movie' ? 'Película' : 'Serie' }}
          </p>
          <p class="item-puntuacion">
            <i class="bi bi-star-fill"></i> {{ item.puntuacion }}
          </p>
          <button class="btn-eliminar-item" @click="eliminarItem(item.id)">
            <i class="bi bi-trash"></i> Eliminar
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
@import '../assets/perfil.css';
</style>