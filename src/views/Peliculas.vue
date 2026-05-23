<script setup>
import { ref, onMounted } from "vue"
import { API_URL } from "../config.js"
import router from "@/router"

const peliculas = ref([])
const generos = ref([])
const isLoading = ref(false)
const paginaActual = ref(1)
const totalPaginas = ref(1)

//filtros
const filtros = ref({
  genero: "",
  anio: "",
  valoracion: ""
})

const TMDB_IMG = "https://image.tmdb.org/t/p/w500"

//genera los años desde 1950 hasta el actual
const anios = Array.from(
  { length: new Date().getFullYear() - 1950 + 1 },
  (_, i) => new Date().getFullYear() - i
)

//obtiene los géneros de películas
async function obtenerGeneros() {
  try {
    const res = await fetch(`${API_URL}/tmdb/generos/movies`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    generos.value = data.genres
  } catch (e) {
    console.error("error al obtener géneros:", e)
  }
}

//obtiene películas con los filtros aplicados
async function obtenerPeliculas() {
  isLoading.value = true
  try {
    const params = new URLSearchParams()
    params.append('pagina', paginaActual.value)
    if (filtros.value.genero) params.append('genero', filtros.value.genero)
    if (filtros.value.anio) params.append('anio', filtros.value.anio)
    if (filtros.value.valoracion) params.append('valoracion', filtros.value.valoracion)

    const res = await fetch(`${API_URL}/tmdb/movies?${params}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    peliculas.value = data.results
    totalPaginas.value = Math.min(data.total_pages, 500)
  } catch (e) {
    console.error("error al obtener películas:", e)
  } finally {
    isLoading.value = false
  }
}

//aplica los filtros y vuelve a la primera página
async function aplicarFiltros() {
  paginaActual.value = 1
  await obtenerPeliculas()
}

//limpia todos los filtros
async function limpiarFiltros() {
  filtros.value = { genero: "", anio: "", valoracion: "" }
  paginaActual.value = 1
  await obtenerPeliculas()
}

//cambia de página
async function cambiarPagina(pagina) {
  paginaActual.value = pagina
  await obtenerPeliculas()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  await obtenerGeneros()
  await obtenerPeliculas()
})
</script>

<template>
  <div class="pagina">
    <div class="contenido-wrapper">

      <div class="pagina-header">
        <h1><i class="bi bi-camera-reels"></i> Películas</h1>
      </div>

      <!--filtros-->
      <div class="filtros-wrapper">
        <div class="filtros">

          <div class="filtro-grupo">
            <label>Género</label>
            <select v-model="filtros.genero" @change="aplicarFiltros">
              <option value="">Todos</option>
              <option
                v-for="genero in generos"
                :key="genero.id"
                :value="genero.id"
              >
                {{ genero.name }}
              </option>
            </select>
          </div>

          <div class="filtro-grupo">
            <label>Año</label>
            <select v-model="filtros.anio" @change="aplicarFiltros">
              <option value="">Todos</option>
              <option v-for="anio in anios" :key="anio" :value="anio">
                {{ anio }}
              </option>
            </select>
          </div>

          <div class="filtro-grupo">
            <label>Valoración mínima</label>
            <select v-model="filtros.valoracion" @change="aplicarFiltros">
              <option value="">Cualquiera</option>
              <option value="9">9+</option>
              <option value="8">8+</option>
              <option value="7">7+</option>
              <option value="6">6+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <button class="btn-limpiar" @click="limpiarFiltros">
            <i class="bi bi-x-circle"></i> Limpiar
          </button>
        </div>
      </div>

      <!--grid de películas-->
      <div v-if="isLoading" class="cargando">Cargando...</div>

      <div v-else-if="peliculas.length === 0" class="sin-resultados">
        No se encontraron películas con estos filtros.
      </div>

      <div v-else class="grid">
        <div
          v-for="item in peliculas"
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

      <!--paginación-->
      <div v-if="!isLoading && totalPaginas > 1" class="paginacion">
        <button
          :disabled="paginaActual === 1"
          @click="cambiarPagina(paginaActual - 1)"
          class="btn-pagina"
        >
          <i class="bi bi-chevron-left"></i>
        </button>

        <span class="pagina-info">{{ paginaActual }} / {{ totalPaginas }}</span>

        <button
          :disabled="paginaActual === totalPaginas"
          @click="cambiarPagina(paginaActual + 1)"
          class="btn-pagina"
        >
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
@import '../assets/peliculas.css'; 
</style> 