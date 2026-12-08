/* =========================================================
   utils.js — Configuración general y funciones compartidas
   ========================================================= */
'use strict';

const App = {
  tienda: 'Nimbo Store',

  // Ruta base para armar enlaces: "./" en index.html y "../" dentro de /pages
  base: document.body.dataset.base || './',

  // Categorías de la tienda (usadas por navbar, footer y home)
  categorias: [
    { id: 'tecnologia', nombre: 'Tecnología', icono: 'bi-cpu', descripcion: 'Audio, periféricos y gadgets para tu día a día.' },
    { id: 'hogar', nombre: 'Hogar', icono: 'bi-house-heart', descripcion: 'Cocina, iluminación y blanquería para tu casa.' },
    { id: 'deportes', nombre: 'Deportes', icono: 'bi-bicycle', descripcion: 'Todo para entrenar en casa o al aire libre.' },
    { id: 'moda', nombre: 'Moda', icono: 'bi-bag', descripcion: 'Indumentaria y accesorios urbanos.' },
    { id: 'libros', nombre: 'Libros', icono: 'bi-book', descripcion: 'Sagas de fantasía y clásicos del misterio.' }
  ],

  /** Devuelve una ruta relativa a la raíz del sitio. */
  ruta(camino) {
    return this.base + camino;
  },

  /** Ruta de la página de una categoría. */
  rutaCategoria(id) {
    return this.ruta(`pages/${id}.html`);
  },

  /** Imagen de reemplazo si falta una foto. */
  get placeholder() {
    return this.ruta('assets/img/placeholder.svg');
  },

  /** Formatea un número como precio en pesos argentinos. */
  formatoPrecio(valor) {
    const decimales = Number.isInteger(valor) ? 0 : 2; // $ 38.999 o $ 6.299,90
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    }).format(valor);
  },

  /** Redondea a 2 decimales evitando errores de coma flotante. */
  redondear(valor) {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
  },

  /** Escapa texto antes de insertarlo como HTML. */
  escapar(texto) {
    const div = document.createElement('div');
    div.textContent = String(texto);
    return div.innerHTML;
  },

  /** Lee JSON de un Storage sin romper si el dato está corrupto. */
  leerStorage(storage, clave, porDefecto) {
    try {
      const dato = storage.getItem(clave);
      return dato ? JSON.parse(dato) : porDefecto;
    } catch {
      return porDefecto;
    }
  },

  guardarStorage(storage, clave, valor) {
    storage.setItem(clave, JSON.stringify(valor));
  },

  /** Muestra un aviso (toast) accesible en la esquina inferior. */
  aviso(mensaje, tipo = 'success') {
    let contenedor = document.getElementById('avisos');
    if (!contenedor) {
      contenedor = document.createElement('div');
      contenedor.id = 'avisos';
      contenedor.className = 'toast-container position-fixed top-0 start-50 translate-middle-x p-3 contenedor-avisos';
      contenedor.setAttribute('aria-live', 'polite');
      contenedor.setAttribute('aria-atomic', 'true');
      document.body.appendChild(contenedor);
    }

    const iconos = { success: 'bi-check-circle-fill', danger: 'bi-x-circle-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
    const toast = document.createElement('div');
    toast.className = `toast align-items-center border-0 aviso aviso--${tipo}`;
    toast.setAttribute('role', tipo === 'danger' ? 'alert' : 'status');
    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">
          <i class="bi ${iconos[tipo] || iconos.info} me-2" aria-hidden="true"></i>${this.escapar(mensaje)}
        </div>
        <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar aviso"></button>
      </div>`;
    contenedor.appendChild(toast);

    const instancia = bootstrap.Toast.getOrCreateInstance(toast, { delay: 3500 });
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
    instancia.show();
  }
};

/* Si una imagen no existe todavía, se reemplaza por el placeholder. */
document.addEventListener('error', (evento) => {
  const img = evento.target;
  if (img.tagName === 'IMG' && !img.dataset.sinImagen) {
    img.dataset.sinImagen = 'true';
    img.src = App.placeholder;
  }
}, true);
