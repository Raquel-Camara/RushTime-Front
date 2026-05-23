<script setup>
import { ref, onMounted } from "vue"
import { API_URL } from "../config.js"
import { useAuthStore } from "../stores/auth.js"
import router from "@/router"

const authStore = useAuthStore()

const usuarios = ref([])
const resenias = ref([])
const estadisticas = ref(null)
const isLoading = ref(false)
const error = ref("")

//sección activa del panel: usuarios, resenias o estadisticas
const seccionActiva = ref("estadisticas")

//obtiene las estadísticas generales de la app
async function obtenerEstadisticas() {
  try {
    const res = await fetch(`${API_URL}/admin/estadisticas`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    estadisticas.value = data
  } catch (e) {
    console.error("error al obtener estadísticas:", e)
  }
}

//obtiene todos los usuarios registrados
async function obtenerUsuarios() {
  try {
    const res = await fetch(`${API_URL}/admin/usuarios`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    usuarios.value = data
  } catch (e) {
    console.error("error al obtener usuarios:", e)
  }
}

//elimina un usuario por su id
async function eliminarUsuario(id) {
  if (!confirm("¿Seguro que quieres eliminar este usuario?")) return
  try {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    //actualizamos la lista localmente sin recargar
    usuarios.value = usuarios.value.filter(u => u.id !== id)
  } catch (e) {
    console.error("error al eliminar usuario:", e)
  }
}

//cambia el rol de un usuario entre 'user' y 'admin'
async function cambiarRol(usuario) {
  const nuevoRol = usuario.role === 'admin' ? 'user' : 'admin'
  try {
    const res = await fetch(`${API_URL}/admin/usuarios/${usuario.id}/rol`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authStore.token}`
      },
      body: JSON.stringify({ role: nuevoRol })
    })
    if (!res.ok) throw new Error()
    //actualizamos el rol localmente
    usuario.role = nuevoRol
  } catch (e) {
    console.error("error al cambiar rol:", e)
  }
}

//obtiene todas las reseñas de todos los usuarios
async function obtenerResenias() {
  try {
    const res = await fetch(`${API_URL}/admin/resenias`, {
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    resenias.value = data
  } catch (e) {
    console.error("error al obtener reseñas:", e)
  }
}

//elimina una reseña por su id
async function eliminarResenia(id) {
  if (!confirm("¿Seguro que quieres eliminar esta reseña?")) return
  try {
    const res = await fetch(`${API_URL}/admin/resenias/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authStore.token}` }
    })
    if (!res.ok) throw new Error()
    resenias.value = resenias.value.filter(r => r.id !== id)
  } catch (e) {
    console.error("error al eliminar reseña:", e)
  }
}

//cambia la sección activa y carga los datos si es necesario
async function cambiarSeccion(seccion) {
  seccionActiva.value = seccion
  if (seccion === "usuarios" && usuarios.value.length === 0) {
    await obtenerUsuarios()
  } else if (seccion === "resenias" && resenias.value.length === 0) {
    await obtenerResenias()
  }
}

onMounted(async () => {
  //si no es admin lo redirigimos al home
  if (!authStore.isAdmin) {
    router.push({ name: "home" })
    return
  }
  await obtenerEstadisticas()
})
</script>

<template>
  <div class="admin-page">
    <div class="admin-wrapper">

      <!--cabecera-->
      <div class="admin-header">
        <h1>
          <i class="bi bi-shield-lock"></i>
          Panel de administración
        </h1>
        <p class="admin-subtitulo">Gestiona usuarios, reseñas y estadísticas</p>
      </div>

      <!--navegación entre secciones-->
      <div class="admin-nav">
        <button
          :class="{ activo: seccionActiva === 'estadisticas' }"
          @click="cambiarSeccion('estadisticas')"
        >
          <i class="bi bi-bar-chart"></i> Estadísticas
        </button>
        <button
          :class="{ activo: seccionActiva === 'usuarios' }"
          @click="cambiarSeccion('usuarios')"
        >
          <i class="bi bi-people"></i> Usuarios
        </button>
        <button
          :class="{ activo: seccionActiva === 'resenias' }"
          @click="cambiarSeccion('resenias')"
        >
          <i class="bi bi-chat-quote"></i> Reseñas
        </button>
      </div>

      <!--sección estadísticas-->
      <div v-if="seccionActiva === 'estadisticas' && estadisticas" class="seccion">
        <div class="stats-grid">
          <div class="stat-card">
            <i class="bi bi-people stat-icono"></i>
            <p class="stat-numero">{{ estadisticas.totalUsuarios }}</p>
            <p class="stat-label">Usuarios registrados</p>
          </div>
          <div class="stat-card">
            <i class="bi bi-chat-quote stat-icono"></i>
            <p class="stat-numero">{{ estadisticas.totalResenias }}</p>
            <p class="stat-label">Reseñas escritas</p>
          </div>
          <div class="stat-card">
            <i class="bi bi-collection stat-icono"></i>
            <p class="stat-numero">{{ estadisticas.totalItems }}</p>
            <p class="stat-label">Items en listas</p>
          </div>
        </div>
      </div>

      <!--sección usuarios-->
      <div v-if="seccionActiva === 'usuarios'" class="seccion">
        <div v-if="usuarios.length === 0" class="sin-datos">
          Cargando usuarios...
        </div>
        <div v-else class="tabla-wrapper">
          <table class="tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="usuario in usuarios" :key="usuario.id">
                <td class="td-id">{{ usuario.id }}</td>
                <td class="td-username">{{ usuario.username }}</td>
                <td class="td-email">{{ usuario.email }}</td>
                <td>
                  <span :class="['badge-rol', usuario.role === 'admin' ? 'badge-admin' : 'badge-user']">
                    {{ usuario.role === 'admin' ? 'Admin' : 'Usuario' }}
                  </span>
                </td>
                <td class="td-fecha">{{ new Date(usuario.created_at).toLocaleDateString("es-ES") }}</td>
                <td class="td-acciones">
                  <button
                    class="btn-accion"
                    @click="cambiarRol(usuario)"
                  >
                    {{ usuario.role === 'admin' ? 'Quitar admin' : 'Hacer admin' }}
                  </button>
                  <button
                    class="btn-eliminar"
                    @click="eliminarUsuario(usuario.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!--sección reseñas-->
      <div v-if="seccionActiva === 'resenias'" class="seccion">
        <div v-if="resenias.length === 0" class="sin-datos">
          No hay reseñas todavía.
        </div>
        <div v-else class="tabla-wrapper">
          <table class="tabla">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Tipo</th>
                <th>TMDB ID</th>
                <th>Puntuación</th>
                <th>Reseña</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="resenia in resenias" :key="resenia.id">
                <td class="td-username">{{ resenia.username }}</td>
                <td>
                  <span class="badge-tipo">
                    <i :class="resenia.media_type === 'movie' ? 'bi bi-camera-reels' : 'bi bi-tv'"></i>
                    {{ resenia.media_type === 'movie' ? 'Película' : 'Serie' }}
                  </span>
                </td>
                <td class="td-id">{{ resenia.tmdb_id }}</td>
                <td>
                  <span class="badge-rating">
                    <i class="bi bi-star-fill"></i> {{ resenia.rating }}/10
                  </span>
                </td>
                <td class="td-resenia">{{ resenia.content }}</td>
                <td class="td-acciones">
                  <button class="btn-eliminar" @click="eliminarResenia(resenia.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.admin-page {
  background: #111111;
  min-height: 100vh;
  color: #ffffff;
  padding: 2rem 0;
}

.admin-wrapper {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 2rem;
}

.admin-header {
  margin-bottom: 2rem;
}

.admin-header h1 {
  font-size: 1.6rem;
  font-weight: 700;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.3rem;
}

.admin-header h1 i {
  color: #CE93D8;
}

.admin-subtitulo {
  font-size: 0.875rem;
  color: #555;
}

/*navegación*/
.admin-nav {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid #1a1a1a;
  padding-bottom: 0;
}

.admin-nav button {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 1.25rem;
  cursor: pointer;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  color: #555;
  font-size: 0.875rem;
  font-family: 'Inter', sans-serif;
  margin-bottom: -1px;
  transition: color 0.2s;
}

.admin-nav button:hover {
  color: #aaaaaa;
}

.admin-nav button.activo {
  color: #ffffff;
  border-bottom-color: #40C4FF;
  font-weight: 600;
}

.admin-nav button i {
  font-size: 0.875rem;
}

/*sección*/
.seccion {
  margin-top: 1.5rem;
}

/*estadísticas*/
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
}

.stat-card {
  background: #161616;
  border: 1px solid #1e1e1e;
  border-radius: 10px;
  padding: 1.75rem;
  text-align: center;
  transition: border-color 0.2s;
}

.stat-card:hover {
  border-color: #252525;
}

.stat-icono {
  font-size: 1.5rem;
  color: #40C4FF;
  margin-bottom: 0.75rem;
  display: block;
}

.stat-numero {
  font-size: 2.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.4rem;
  letter-spacing: -1px;
}

.stat-label {
  font-size: 0.8rem;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/*tabla*/
.tabla-wrapper {
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid #1e1e1e;
}

.tabla {
  width: 100%;
  border-collapse: collapse;
}

.tabla th {
  background: #161616;
  color: #555;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.85rem 1rem;
  text-align: left;
  border-bottom: 1px solid #1e1e1e;
}

.tabla td {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #1a1a1a;
  font-size: 0.875rem;
  color: #aaaaaa;
  vertical-align: middle;
}

.tabla tr:last-child td {
  border-bottom: none;
}

.tabla tr:hover td {
  background: #161616;
}

.td-id {
  color: #444;
  font-size: 0.8rem;
}

.td-username {
  color: #cccccc;
  font-weight: 500;
}

.td-email {
  color: #666;
}

.td-fecha {
  color: #444;
  font-size: 0.8rem;
}

.td-resenia {
  max-width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #666;
}

.td-acciones {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

/*badges*/
.badge-rol {
  font-size: 0.72rem;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.badge-admin {
  background: rgba(206, 147, 216, 0.15);
  color: #CE93D8;
  border: 1px solid rgba(206, 147, 216, 0.2);
}

.badge-user {
  background: rgba(64, 196, 255, 0.1);
  color: #40C4FF;
  border: 1px solid rgba(64, 196, 255, 0.15);
}

.badge-tipo {
  font-size: 0.78rem;
  color: #666;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.badge-rating {
  font-size: 0.78rem;
  color: #FFD700;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.badge-rating i {
  font-size: 0.65rem;
}

/*botones de acción*/
.btn-accion {
  background: none;
  border: 1px solid #2a2a2a;
  border-radius: 4px;
  color: #666;
  font-size: 0.78rem;
  padding: 0.3rem 0.7rem;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: border-color 0.2s, color 0.2s;
  white-space: nowrap;
}

.btn-accion:hover {
  border-color: #40C4FF;
  color: #40C4FF;
}

.btn-eliminar {
  background: none;
  border: 1px solid #2a2a2a;
  border-radius: 4px;
  color: #444;
  font-size: 0.85rem;
  padding: 0.3rem 0.6rem;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.btn-eliminar:hover {
  border-color: #E63946;
  color: #E63946;
}

.sin-datos {
  color: #444;
  font-size: 0.875rem;
  padding: 2rem 0;
  text-align: center;
}
</style>