<script setup>
import NavBar from "./components/NavBar.vue"
import Footer from "./components/Footer.vue"
</script>

<template>
  <div class="app">
    <!--NavBar visible en todas las páginas-->
    <NavBar />

    <!--renderiza la vista según la ruta-->
    <main class="contenido-principal">
      <router-view />
    </main>

    <!--footer visible en todas las páginas-->
    <Footer />
  </div>
</template>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', sans-serif;
  background: #111111;
  color: #ffffff;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.contenido-principal {
  flex: 1;
}
</style>