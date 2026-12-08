/* =========================================================
   productos.js — Carga dinámica de productos con fetch
   - Páginas de categoría: <body data-categoria="...">
   - Home: productos destacados en #destacados
   Maneja los estados de carga y de error.
   ========================================================= */
'use strict';

const Productos = {
  URL: App.ruta('data/productos.json'),
  lista: [],

  async obtener() {
    const respuesta = await fetch(this.URL);
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió ${respuesta.status} (${respuesta.statusText}).`);
    }
    const datos = await respuesta.json();
    if (!Array.isArray(datos.productos)) throw new Error('El archivo de productos tiene un formato inválido.');
    return datos.productos;
  },

  mostrarCargando(contenedor) {
    contenedor.setAttribute('aria-busy', 'true');
    contenedor.innerHTML = `
      <div class="estado" role="status">
        <div class="spinner-border text-primary" aria-hidden="true"></div>
        <p class="mt-2 mb-0">Cargando productos…</p>
      </div>`;
  },

  mostrarError(contenedor, error, reintentar) {
    contenedor.removeAttribute('aria-busy');
    contenedor.innerHTML = `
      <div class="estado alert alert-danger" role="alert">
        <i class="bi bi-wifi-off fs-2" aria-hidden="true"></i>
        <p class="fw-semibold mb-1">No pudimos cargar los productos.</p>
        <p class="small mb-3">${App.escapar(error.message)}</p>
        <button type="button" class="btn btn-outline-danger btn-sm">
          <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Reintentar
        </button>
      </div>`;
    contenedor.querySelector('button').addEventListener('click', reintentar);
  },

  ordenar(productos, criterio) {
    const copia = [...productos];
    switch (criterio) {
      case 'precio-asc': return copia.sort((a, b) => a.precio - b.precio);
      case 'precio-desc': return copia.sort((a, b) => b.precio - a.precio);
      case 'nombre': return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      default: return copia;
    }
  },

  /** HTML de una card de producto. */
  card(p) {
    const cuota = App.redondear(p.precio / 6);
    return `
      <article class="card producto" data-id="${p.id}">
        <div class="producto__imagen">
          <img src="${App.ruta(p.imagen)}" alt="${App.escapar(p.alt)}" loading="lazy" width="400" height="400">
          ${p.destacado ? '<span class="badge producto__etiqueta">Destacado</span>' : ''}
        </div>
        <div class="card-body producto__cuerpo">
          <h3 class="h6 producto__nombre">${App.escapar(p.nombre)}</h3>
          <p class="producto__descripcion">${App.escapar(p.descripcion)}</p>
          <p class="producto__precio mb-0">${App.formatoPrecio(p.precio)}</p>
          <p class="producto__cuotas">6 cuotas sin interés de ${App.formatoPrecio(cuota)}</p>

          <div class="producto__compra">
            <div class="cantidad" role="group" aria-label="Cantidad de ${App.escapar(p.nombre)}">
              <button type="button" class="btn btn-outline-secondary" data-accion="restar" aria-label="Restar una unidad" disabled>−</button>
              <label class="visually-hidden" for="cant-${p.id}">Cantidad</label>
              <input type="number" class="form-control" id="cant-${p.id}" min="1" max="${p.stock}" value="1" inputmode="numeric">
              <button type="button" class="btn btn-outline-secondary" data-accion="sumar" aria-label="Sumar una unidad">+</button>
            </div>
            <p class="producto__subtotal small mb-0" aria-live="polite">
              Subtotal: <strong data-subtotal>${App.formatoPrecio(p.precio)}</strong>
            </p>
            <p class="producto__stock small mb-0">Stock disponible: ${p.stock}</p>
            <button type="button" class="btn btn-primary w-100" data-accion="agregar">
              <i class="bi bi-cart-plus me-1" aria-hidden="true"></i>Agregar al carrito
            </button>
          </div>
        </div>
      </article>`;
  },

  renderizar(contenedor, productos) {
    contenedor.removeAttribute('aria-busy');
    if (productos.length === 0) {
      contenedor.innerHTML = '<p class="estado">No hay productos en esta categoría por el momento.</p>';
      return;
    }
    contenedor.innerHTML = productos.map((p) => this.card(p)).join('');
  },

  /** Actualiza cantidad, botones y subtotal de una card (cálculo dinámico). */
  actualizarCard(card, cantidad) {
    const producto = this.lista.find((p) => p.id === card.dataset.id);
    const input = card.querySelector('input[type="number"]');
    const valor = Math.max(1, Math.min(producto.stock, Math.trunc(Number(cantidad)) || 1));
    input.value = valor;
    card.querySelector('[data-accion="restar"]').disabled = valor <= 1;
    card.querySelector('[data-accion="sumar"]').disabled = valor >= producto.stock;
    card.querySelector('[data-subtotal]').textContent = App.formatoPrecio(producto.precio * valor);
    return valor;
  },

  /** Eventos de las cards (delegación sobre el contenedor). */
  conectar(contenedor) {
    contenedor.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-accion]');
      const card = e.target.closest('.producto');
      if (!boton || !card) return;
      const input = card.querySelector('input[type="number"]');
      const actual = Number(input.value);

      if (boton.dataset.accion === 'sumar') this.actualizarCard(card, actual + 1);
      if (boton.dataset.accion === 'restar') this.actualizarCard(card, actual - 1);
      if (boton.dataset.accion === 'agregar') {
        const producto = this.lista.find((p) => p.id === card.dataset.id);
        if (Carrito.agregar(producto, actual)) this.actualizarCard(card, 1);
      }
    });

    contenedor.addEventListener('change', (e) => {
      const card = e.target.closest('.producto');
      if (!card || e.target.type !== 'number') return;
      const producto = this.lista.find((p) => p.id === card.dataset.id);
      if (Number(e.target.value) > producto.stock) {
        App.aviso(`Stock máximo disponible: ${producto.stock} unidades.`, 'warning');
      }
      this.actualizarCard(card, e.target.value);
    });
  },

  /* ---------------- Página de categoría ---------------- */

  async iniciarCategoria(categoria) {
    const contenedor = document.getElementById('productos');
    const selectOrden = document.getElementById('orden');
    const contador = document.getElementById('cantidad-productos');
    this.conectar(contenedor);

    // Preferencia guardada en localStorage
    selectOrden.value = Preferencias.leer().orden;

    const cargar = async () => {
      this.mostrarCargando(contenedor);
      try {
        this.lista = (await this.obtener()).filter((p) => p.categoria === categoria);
        contador.textContent = `${this.lista.length} productos`;
        this.renderizar(contenedor, this.ordenar(this.lista, selectOrden.value));
      } catch (error) {
        contador.textContent = '';
        this.mostrarError(contenedor, error, cargar);
      }
    };

    selectOrden.addEventListener('change', () => {
      Preferencias.guardar({ orden: selectOrden.value });
      this.renderizar(contenedor, this.ordenar(this.lista, selectOrden.value));
    });

    await cargar();
  },

  /* ---------------------- Home ---------------------- */

  async iniciarDestacados() {
    const contenedor = document.getElementById('destacados');
    this.conectar(contenedor);

    const cargar = async () => {
      this.mostrarCargando(contenedor);
      try {
        this.lista = (await this.obtener()).filter((p) => p.destacado);
        this.renderizar(contenedor, this.lista);
      } catch (error) {
        this.mostrarError(contenedor, error, cargar);
      }
    };
    await cargar();
  }
};

if (document.body.dataset.categoria) {
  Productos.iniciarCategoria(document.body.dataset.categoria);
} else if (document.getElementById('destacados')) {
  Productos.iniciarDestacados();
}
