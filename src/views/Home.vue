<script setup>
import { ref, onMounted } from "vue"
import { API_URL } from "../config.js"
import router from "@/router"

const trending = ref([])
const popularMovies = ref([])
const popularSeries = ref([])
const recentReviews = ref([])
const isLoading = ref(false)
const queryHero = ref("")

const TMDB_IMG = "https://image.tmdb.org/t/p/w500"

async function obtenerTrending() {
  try {
    const res = await fetch(`${API_URL}/tmdb/trending`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    trending.value = data.results.slice(0, 12)
  } catch (e) {
    console.error("error al obtener tendencias:", e)
  }
}

async function obtenerPopularMovies() {
  try {
    const res = await fetch(`${API_URL}/tmdb/popular/movies`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    popularMovies.value = data.results.slice(0, 12)
  } catch (e) {
    console.error("error al obtener películas populares:", e)
  }
}

async function obtenerPopularSeries() {
  try {
    const res = await fetch(`${API_URL}/tmdb/popular/series`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    popularSeries.value = data.results.slice(0, 12)
  } catch (e) {
    console.error("error al obtener series populares:", e)
  }
}

//obtiene las reseñas recientes y las enriquece con el título de tmdb
async function obtenerRecentReviews() {
  try {
    const res = await fetch(`${API_URL}/reviews/recent`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    //para cada reseña obtenemos el título del contenido desde tmdb
    const enriquecidas = await Promise.all(
      data.map(async (resenia) => {
        try {
          const endpoint = resenia.media_type === "movie"
            ? `${API_URL}/tmdb/movie/${resenia.tmdb_id}`
            : `${API_URL}/tmdb/serie/${resenia.tmdb_id}`
          const resTmdb = await fetch(endpoint)
          const detalle = await resTmdb.json()
          return {
            ...resenia,
            titulo: detalle.title || detalle.name || null,
            poster: detalle.poster_path || null
          }
        } catch {
          //si falla la llamada a tmdb devolvemos la reseña sin título
          return { ...resenia, titulo: null, poster: null }
        }
      })
    )

    recentReviews.value = enriquecidas
  } catch (e) {
    console.error("error al obtener reseñas recientes:", e)
  }
}

function buscarDesdeHero() {
  if (!queryHero.value.trim()) return
  router.push({ name: "buscar", query: { q: queryHero.value.trim() } })
}

function verDetalle(item) {
  if (item.media_type === "movie" || item.title) {
    router.push({ name: "detallesPeliculas", params: { id: item.id } })
  } else {
    router.push({ name: "detallesSeries", params: { id: item.id } })
  }
}

//navega al detalle desde una reseña
function verDetalleResenia(resenia) {
  if (resenia.media_type === "movie") {
    router.push({ name: "detallesPeliculas", params: { id: resenia.tmdb_id } })
  } else {
    router.push({ name: "detallesSeries", params: { id: resenia.tmdb_id } })
  }
}

onMounted(async () => {
  isLoading.value = true
  await Promise.all([
    obtenerTrending(),
    obtenerPopularMovies(),
    obtenerPopularSeries(),
    obtenerRecentReviews()
  ])
  isLoading.value = false
})
</script>

<template>
  <div class="home">

    <!--hero-->
    <div class="hero">
      <div class="hero-content">
        <h1 class="hero-title">
          Descubre tu próxima<br>
          <span class="hero-accent">película o serie</span>
        </h1>
        <p class="hero-subtitle">Guarda, organiza y comparte lo que ves</p>
        <div class="hero-search">
          <input
            type="text"
            v-model="queryHero"
            placeholder="¿Qué quieres ver hoy?"
            @keyup.enter="buscarDesdeHero"
          />
          <button @click="buscarDesdeHero">
            <i class="bi bi-search"></i> Buscar
          </button>
        </div>
      </div>
    </div>

    <div class="secciones">

      <!--tendencias-->
      <section class="seccion">
        <div class="seccion-header">
          <h2><i class="bi bi-fire"></i> En tendencia</h2>
          <span class="seccion-sub">Esta semana</span>
        </div>
        <div v-if="isLoading" class="cargando">Cargando...</div>
        <div v-else class="carrusel-wrapper">
          <div class="carrusel">
            <div
              v-for="item in trending"
              :key="item.id"
              class="card"
              @click="verDetalle(item)"
            >
              <div class="card-img-wrapper">
                <img
                  v-if="item.poster_path"
                  :src="TMDB_IMG + item.poster_path"
                  :alt="item.title || item.name"
                />
                <div v-else class="sin-imagen">
                  <i class="bi bi-image"></i>
                </div>
                <div class="card-overlay">
                  <span class="card-tipo">
                    {{ item.media_type === 'movie' ? 'Película' : 'Serie' }}
                  </span>
                  <span class="card-rating">
                    <i class="bi bi-star-fill"></i>
                    {{ item.vote_average?.toFixed(1) }}
                  </span>
                </div>
              </div>
              <div class="card-body">
                <p class="card-titulo">{{ item.title || item.name }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!--películas populares-->
      <section class="seccion">
        <div class="seccion-header">
          <h2><i class="bi bi-camera-reels"></i> Películas populares</h2>
          <router-link to="/peliculas" class="ver-mas">
            Ver todas <i class="bi bi-arrow-right"></i>
          </router-link>
        </div>
        <div v-if="isLoading" class="cargando">Cargando...</div>
        <div v-else class="carrusel-wrapper">
          <div class="carrusel">
            <div
              v-for="item in popularMovies"
              :key="item.id"
              class="card"
              @click="router.push({ name: 'detallesPeliculas', params: { id: item.id } })"
            >
              <div class="card-img-wrapper">
                <img
                  v-if="item.poster_path"
                  :src="TMDB_IMG + item.poster_path"
                  :alt="item.title"
                />
                <div v-else class="sin-imagen">
                  <i class="bi bi-image"></i>
                </div>
                <div class="card-overlay">
                  <span class="card-rating">
                    <i class="bi bi-star-fill"></i>
                    {{ item.vote_average?.toFixed(1) }}
                  </span>
                </div>
              </div>
              <div class="card-body">
                <p class="card-titulo">{{ item.title }}</p>
                <p class="card-anio">{{ item.release_date?.slice(0, 4) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!--series populares-->
      <section class="seccion">
        <div class="seccion-header">
          <h2><i class="bi bi-tv"></i> Series populares</h2>
          <router-link to="/series" class="ver-mas">
            Ver todas <i class="bi bi-arrow-right"></i>
          </router-link>
        </div>
        <div v-if="isLoading" class="cargando">Cargando...</div>
        <div v-else class="carrusel-wrapper">
          <div class="carrusel">
            <div
              v-for="item in popularSeries"
              :key="item.id"
              class="card"
              @click="router.push({ name: 'detallesSeries', params: { id: item.id } })"
            >
              <div class="card-img-wrapper">
                <img
                  v-if="item.poster_path"
                  :src="TMDB_IMG + item.poster_path"
                  :alt="item.name"
                />
                <div v-else class="sin-imagen">
                  <i class="bi bi-image"></i>
                </div>
                <div class="card-overlay">
                  <span class="card-rating">
                    <i class="bi bi-star-fill"></i>
                    {{ item.vote_average?.toFixed(1) }}
                  </span>
                </div>
              </div>
              <div class="card-body">
                <p class="card-titulo">{{ item.name }}</p>
                <p class="card-anio">{{ item.first_air_date?.slice(0, 4) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!--reseñas recientes-->
      <section class="seccion" v-if="recentReviews.length > 0">
        <div class="seccion-header">
          <h2><i class="bi bi-chat-quote"></i> Reseñas recientes</h2>
        </div>
        <div class="resenias-grid">
          <div
            v-for="resenia in recentReviews"
            :key="resenia.id"
            class="resenia-card"
          >
            <div class="resenia-header">
              <!--avatar del usuario-->
              <div class="resenia-avatar">
                <img
                  v-if="resenia.avatar"
                  :src="resenia.avatar"
                  :alt="resenia.username"
                />
                <div v-else class="resenia-avatar-placeholder">
                  {{ resenia.username?.charAt(0).toUpperCase() }}
                </div>
              </div>
              <div class="resenia-meta">
                <span class="resenia-usuario">{{ resenia.username }}</span>
                <span class="resenia-fecha">
                  {{ new Date(resenia.created_at).toLocaleDateString("es-ES") }}
                </span>
              </div>
              <div class="resenia-rating">
                <i class="bi bi-star-fill"></i>
                {{ resenia.rating }}/10
              </div>
            </div>

            <p class="resenia-content">{{ resenia.content }}</p>

            <!--título del contenido clickable-->
            <div class="resenia-tipo" @click="verDetalleResenia(resenia)">
              <i :class="resenia.media_type === 'movie' ? 'bi bi-camera-reels' : 'bi bi-tv'"></i>
              <span class="resenia-titulo-link">
                {{ resenia.titulo || (resenia.media_type === 'movie' ? 'Película' : 'Serie') }}
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  </div>
</template>

<style scoped>
@import '../assets/home.css';
</style>