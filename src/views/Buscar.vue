<script setup>
import { ref, onMounted, watch } from "vue"
import { useRoute } from "vue-router"
import { API_URL } from "../config.js"
import router from "@/router"

const route = useRoute()

const query = ref("")
const resultados = ref([])
const isLoading = ref(false)
const error = ref("")
const buscado = ref(false)

const TMDB_IMG = "https://image.tmdb.org/t/p/w500"

async function buscar() {
  if (!query.value.trim()) return

  isLoading.value = true
  error.value = ""
  buscado.value = false
  resultados.value = []

  try {
    const res = await fetch(`${API_URL}/tmdb/search?q=${encodeURIComponent(query.value.trim())}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    //filtramos resultados que no sean películas ni series
    resultados.value = data.results.filter(
      item => item.media_type === "movie" || item.media_type === "tv"
    )
    buscado.value = true
  } catch (e) {
    error.value = "Error al realizar la búsqueda."
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

//navega al detalle según el tipo de contenido
function verDetalle(item) {
  if (item.media_type === "movie") {
    router.push({ name: "detallesPeliculas", params: { id: item.id } })
  } else {
    router.push({ name: "detallesSeries", params: { id: item.id } })
  }
}

//si viene con query en la url busca automáticamente
onMounted(() => {
  if (route.query.q) {
    query.value = route.query.q
    buscar()
  }
})

//si cambia el query en la url vuelve a buscar
watch(() => route.query.q, (nuevoQ) => {
  if (nuevoQ) {
    query.value = nuevoQ
    buscar()
  }
})
</script>

<template>
  <div class="buscar-page">
    <div class="buscar-wrapper">

      <!--cabecera-->
      <div class="buscar-header">
        <h1>
          <i class="bi bi-search"></i>
          Buscar
        </h1>
        <p class="buscar-subtitulo">Encuentra películas y series</p>
      </div>

      <!--buscador-->
      <div class="buscar-input-wrapper">
        <div class="buscar-input-group">
          <i class="bi bi-search buscar-icono"></i>
          <input
            type="text"
            v-model="query"
            placeholder="Busca una película o serie..."
            @keyup.enter="buscar"
            class="buscar-input"
          />
          <button @click="buscar" :disabled="isLoading" class="buscar-btn">
            <span v-if="isLoading" class="spinner"></span>
            <i v-else class="bi bi-search"></i>
            {{ isLoading ? 'Buscando...' : 'Buscar' }}
          </button>
        </div>
      </div>

      <!--error-->
      <div v-if="error" class="buscar-error">
        <i class="bi bi-exclamation-circle"></i> {{ error }}
      </div>

      <!--sin resultados-->
      <div v-if="buscado && resultados.length === 0" class="sin-resultados">
        <i class="bi bi-search"></i>
        <p>No se encontraron resultados para "<strong>{{ query }}</strong>"</p>
      </div>

      <!--resultados-->
      <div v-if="resultados.length > 0">
        <p class="resultados-info">
          {{ resultados.length }} resultados para "<strong>{{ query }}</strong>"
        </p>
        <div class="resultados-grid">
          <div
            v-for="item in resultados"
            :key="item.id"
            class="resultado-card"
            @click="verDetalle(item)"
          >
            <div class="resultado-img-wrapper">
              <img
                v-if="item.poster_path"
                :src="TMDB_IMG + item.poster_path"
                :alt="item.title || item.name"
              />
              <div v-else class="sin-imagen">
                <i class="bi bi-image"></i>
              </div>
              <div class="resultado-overlay">
                <span class="resultado-tipo">
                  <i :class="item.media_type === 'movie' ? 'bi bi-camera-reels' : 'bi bi-tv'"></i>
                  {{ item.media_type === 'movie' ? 'Película' : 'Serie' }}
                </span>
                <span class="resultado-rating">
                  <i class="bi bi-star-fill"></i>
                  {{ item.vote_average?.toFixed(1) }}
                </span>
              </div>
            </div>
            <div class="resultado-info">
              <p class="resultado-titulo">{{ item.title || item.name }}</p>
              <p class="resultado-anio">
                {{ (item.release_date || item.first_air_date)?.slice(0, 4) }}
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@import '../assets/buscar.css';
</style>