<script setup>
import { ref, onMounted } from "vue"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const authStore = useAuthStore()

const customLists = ref([])
const customListItems = ref({})
const isLoading = ref(false)
const nuevaLista = ref("")
const creandoLista = ref(false)

const TMDB_IMG = "https://image.tmdb.org/t/p/w300"

//obtiene las listas personalizadas con sus items
async function obtenerListas() {
  isLoading.value = true
  try {
    const res = await fetch(`${API_URL}/custom-lists`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    customLists.value = data

    //cargamos los items de cada lista
    for (const lista of data) {
      await obtenerItemsLista(lista.id)
    }
  } catch (e) {
    console.error("error al obtener listas:", e)
  } finally {
    isLoading.value = false
  }
}

//obtiene los items de una lista con detalles de tmdb
async function obtenerItemsLista(listaId) {
  try {
    const res = await fetch(`${API_URL}/custom-lists/${listaId}/items`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const items = await res.json()

    const detallados = await Promise.all(
      items.map(async (item) => {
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

    customListItems.value[listaId] = detallados
  } catch (e) {
    console.error("error al obtener items:", e)
  }
}

//crea una nueva lista personalizada
async function crearLista() {
  if (!nuevaLista.value.trim()) return
  creandoLista.value = true
  try {
    const res = await fetch(`${API_URL}/custom-lists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({ name: nuevaLista.value.trim() })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    customLists.value.unshift(data)
    customListItems.value[data.id] = []
    nuevaLista.value = ""
  } catch (e) {
    console.error("error al crear lista:", e)
  } finally {
    creandoLista.value = false
  }
}

//elimina una lista personalizada
async function eliminarLista(id) {
  try {
    await fetch(`${API_URL}/custom-lists/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    customLists.value = customLists.value.filter(l => l.id !== id)
    delete customListItems.value[id]
  } catch (e) {
    console.error("error al eliminar lista:", e)
  }
}

//elimina un item de una lista
async function eliminarItem(listaId, itemId) {
  try {
    await fetch(`${API_URL}/custom-lists/${listaId}/items/${itemId}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    customListItems.value[listaId] = customListItems.value[listaId].filter(i => i.id !== itemId)
  } catch (e) {
    console.error("error al eliminar item:", e)
  }
}

//navega al detalle
function verDetalle(item) {
  if (item.media_type === "movie") {
    router.push({ name: "detallesPeliculas", params: { id: item.tmdb_id } })
  } else {
    router.push({ name: "detallesSeries", params: { id: item.tmdb_id } })
  }
}

onMounted(() => {
  obtenerListas()
})
</script>

<template>
  <div class="perfil-listas">

    <!--formulario para crear nueva lista-->
    <div class="crear-lista-wrapper">
      <div class="crear-lista">
        <input
          type="text"
          v-model="nuevaLista"
          placeholder="Nombre de la nueva lista..."
          @keyup.enter="crearLista"
        />
        <button @click="crearLista" :disabled="creandoLista || !nuevaLista.trim()">
          <i class="bi bi-plus-lg"></i>
          {{ creandoLista ? 'Creando...' : 'Crear lista' }}
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="cargando-contenido">
      <i class="bi bi-hourglass-split"></i> Cargando...
    </div>

    <div v-else-if="customLists.length === 0" class="sin-contenido">
      <i class="bi bi-collection"></i>
      <p>No tienes listas personalizadas todavía.</p>
    </div>

    <div v-else>
      <div v-for="lista in customLists" :key="lista.id" class="lista-seccion">

        <div class="lista-header">
          <h3>
            <i class="bi bi-collection"></i>
            {{ lista.name }}
          </h3>
          <button class="btn-eliminar-lista" @click="eliminarLista(lista.id)">
            <i class="bi bi-trash"></i> Eliminar lista
          </button>
        </div>

        <div v-if="!customListItems[lista.id] || customListItems[lista.id].length === 0" class="sin-contenido-lista">
          <i class="bi bi-inbox"></i>
          <p>Esta lista está vacía.</p>
        </div>

        <div v-else class="items-grid">
          <div
            v-for="item in customListItems[lista.id]"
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
              <button class="btn-eliminar-item" @click="eliminarItem(lista.id, item.id)">
                <i class="bi bi-trash"></i> Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import '../assets/perfil.css';
</style>