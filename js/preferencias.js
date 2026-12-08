/* =========================================================
   preferencias.js — Preferencias del usuario en localStorage
   Persisten entre sesiones (cerrar y abrir el navegador).
   Se carga en el <head> para aplicar el tema antes de pintar
   la página y evitar el "parpadeo" de colores.
   ========================================================= */
'use strict';

const Preferencias = {
  CLAVE: 'nimbo_preferencias',

  porDefecto() {
    const prefiereOscuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return {
      tema: prefiereOscuro ? 'dark' : 'light', // tema claro / oscuro
      orden: 'relevancia'                      // orden de productos en las categorías
    };
  },

  leer() {
    try {
      const guardadas = JSON.parse(localStorage.getItem(this.CLAVE)) || {};
      return { ...this.porDefecto(), ...guardadas };
    } catch {
      return this.porDefecto();
    }
  },

  guardar(cambios) {
    const nuevas = { ...this.leer(), ...cambios };
    localStorage.setItem(this.CLAVE, JSON.stringify(nuevas));
    return nuevas;
  },

  aplicarTema() {
    document.documentElement.setAttribute('data-bs-theme', this.leer().tema);
  },

  alternarTema() {
    const tema = this.leer().tema === 'dark' ? 'light' : 'dark';
    this.guardar({ tema });
    this.aplicarTema();
    document.dispatchEvent(new CustomEvent('preferencias:tema', { detail: { tema } }));
    return tema;
  }
};

Preferencias.aplicarTema();
