import { defineStore } from 'pinia'
import { API_URL } from '../config.js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    username: localStorage.getItem('username') || null,
    //recuperamos el rol del localStorage al recargar la página
    role: localStorage.getItem('role') || null,
    //recuperamos el avatar del localStorage al recargar la página
    avatar: localStorage.getItem('avatar') || null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    //comprueba si el usuario logueado es admin
    isAdmin: (state) => state.role === 'admin',
  },

  actions: {
    async login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    const data = await response.json()
    if (!response.ok) throw new Error(data.error)

    this.token = data.token
    this.username = data.username
    this.role = data.role
    this.avatar = data.avatar
    localStorage.setItem('token', data.token)
    localStorage.setItem('username', data.username)
    localStorage.setItem('role', data.role)
    //guardamos el avatar al hacer login
    if (data.avatar) {
      localStorage.setItem('avatar', data.avatar)
    } else {
      localStorage.removeItem('avatar')
    }
  },

    async register(username, email, password) {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      this.token = data.token
      this.username = data.username
      this.role = data.role
      localStorage.setItem('token', data.token)
      localStorage.setItem('username', data.username)
      localStorage.setItem('role', data.role)
    },

    //actualiza el avatar en el store y en localStorage
    updateAvatar(newAvatar) {
      this.avatar = newAvatar
      if (newAvatar) {
        localStorage.setItem('avatar', newAvatar)
      } else {
        localStorage.removeItem('avatar')
      }
    },

    //actualiza el username en el store y en localStorage
    updateUsername(newUsername) {
      this.username = newUsername
      localStorage.setItem('username', newUsername)
    },

    logout() {
      this.token = null
      this.username = null
      this.role = null
      this.avatar = null
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      //limpiamos también el rol y el avatar al cerrar sesión
      localStorage.removeItem('role')
      localStorage.removeItem('avatar')
    }
  }
})