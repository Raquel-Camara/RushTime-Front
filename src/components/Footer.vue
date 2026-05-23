<script setup>
const anio = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="footer-wrapper">

      <!--columna izquierda - marca-->
      <div class="footer-marca">
        <p class="footer-logo">RushTime</p>
        <p class="footer-desc">
          Tu plataforma para descubrir, guardar y organizar tus películas y series favoritas.
        </p>
        <!--iconos redes sociales de placeholder-->
        <div class="footer-social">
          <a href="#" class="social-icon" title="Twitter/X">
            <i class="bi bi-twitter-x"></i>
          </a>
          <a href="#" class="social-icon" title="Instagram">
            <i class="bi bi-instagram"></i>
          </a>
          <a href="#" class="social-icon" title="Facebook">
            <i class="bi bi-facebook"></i>
          </a>
          <a href="#" class="social-icon" title="GitHub">
            <i class="bi bi-github"></i>
          </a>
        </div>
      </div>

      <!--columna centro - navegación-->
      <div class="footer-col">
        <h4 class="footer-col-titulo">Explorar</h4>
        <ul class="footer-links">
          <li><router-link to="/">Inicio</router-link></li>
          <li><router-link to="/peliculas">Películas</router-link></li>
          <li><router-link to="/series">Series</router-link></li>
        </ul>
      </div>

      <!--columna derecha - cuenta-->
      <div class="footer-col">
        <h4 class="footer-col-titulo">Mi cuenta</h4>
        <ul class="footer-links">
          <li><router-link to="/perfil">Mi perfil</router-link></li>
          <li><router-link to="/perfil/favoritos">Favoritos</router-link></li>
          <li><router-link to="/perfil/listas">Mis listas</router-link></li>
        </ul>
      </div>

    </div>

    <!--línea inferior-->
    <div class="footer-bottom">
      <p class="footer-copy">© {{ anio }} RushTime — Todos los derechos reservados</p>
      <p class="footer-tmdb">
        <i class="bi bi-database"></i>
        Datos proporcionados por
        <a href="https://www.themoviedb.org" target="_blank">TMDB</a>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: #0d0d0d;
  border-top: 1px solid #1a1a1a;
  padding: 3rem 0 0;
  margin-top: auto;
  font-family: 'Inter', sans-serif;
}

.footer-wrapper {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 2rem 3rem;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 3rem;
}

/*marca*/
.footer-logo {
  font-size: 1.3rem;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 0.75rem;
  letter-spacing: -0.5px;
}

.footer-desc {
  font-size: 0.825rem;
  color: #444;
  line-height: 1.6;
  margin-bottom: 1.25rem;
  max-width: 280px;
}

.footer-social {
  display: flex;
  gap: 0.75rem;
}

.social-icon {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: #1a1a1a;
  border: 1px solid #222;
  color: #555;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  font-size: 0.9rem;
  transition: border-color 0.2s, color 0.2s;
}

.social-icon:hover {
  border-color: #40C4FF;
  color: #40C4FF;
}

/*columnas*/
.footer-col-titulo {
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 1rem;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.footer-links a {
  font-size: 0.85rem;
  color: #555;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-links a:hover {
  color: #ffffff;
}

/*línea inferior*/
.footer-bottom {
  border-top: 1px solid #1a1a1a;
  padding: 1.25rem 2rem;
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.footer-copy {
  font-size: 0.775rem;
  color: #333;
  margin: 0;
}

.footer-tmdb {
  font-size: 0.775rem;
  color: #333;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.footer-tmdb a {
  color: #444;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-tmdb a:hover {
  color: #ffffff;
}

.footer-tmdb i {
  font-size: 0.75rem;
}
</style>