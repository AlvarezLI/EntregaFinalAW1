/* =========================================================
   carrito.js — Carrito de compras
   - Persistencia: sessionStorage (solo durante la sesión)
   - Solo usuarios logueados pueden agregar productos
   - Cálculos: subtotales, cupón de descuento, envío,
     IVA incluido y cuotas
   ========================================================= */
'use strict';

const Carrito = {
  CLAVE: 'nimbo_carrito',
  CLAVE_CUPON: 'nimbo_cupon',

  CUPONES: {
    BIENVENIDA10: 0.10,
    NIMBO15: 0.15
  },
  COSTO_ENVIO: 4500,
  ENVIO_GRATIS_DESDE: 100000,
  IVA: 0.21,
  PLANES_CUOTAS: [
    { cuotas: 1, recargo: 0, texto: '1 pago' },
    { cuotas: 3, recargo: 0, texto: '3 cuotas sin interés' },
    { cuotas: 6, recargo: 0, texto: '6 cuotas sin interés' },
    { cuotas: 12, recargo: 0.20, texto: '12 cuotas (20% de recargo)' }
  ],
  cuotasElegidas: 1,

  /* ------------------------- Datos ------------------------- */

  items() {
    return App.leerStorage(sessionStorage, this.CLAVE, []);
  },

  guardar(items) {
    App.guardarStorage(sessionStorage, this.CLAVE, items);
    this.renderizar();
  },

  cantidadTotal() {
    return this.items().reduce((total, item) => total + item.cantidad, 0);
  },

  agregar(producto, cantidad = 1) {
    if (!Auth.estaLogueado()) {
      App.aviso('Tenés que iniciar sesión para agregar productos al carrito. Te llevamos al login…', 'warning');
      Auth.recordarDestino();
      setTimeout(() => { window.location.href = App.ruta('pages/login.html'); }, 1800);
      return false;
    }

    const items = this.items();
    const existente = items.find((item) => item.id === producto.id);
    const enCarrito = existente ? existente.cantidad : 0;
    const disponible = producto.stock - enCarrito;

    if (disponible <= 0) {
      App.aviso(`Ya tenés en el carrito todo el stock disponible de "${producto.nombre}".`, 'warning');
      return false;
    }

    const aSumar = Math.min(cantidad, disponible);
    if (existente) {
      existente.cantidad += aSumar;
    } else {
      items.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        alt: producto.alt,
        categoria: producto.categoria,
        stock: producto.stock,
        cantidad: aSumar
      });
    }
    this.guardar(items);

    if (aSumar < cantidad) {
      App.aviso(`Solo se agregaron ${aSumar} unidades de "${producto.nombre}" por falta de stock.`, 'warning');
    } else {
      App.aviso(`Agregaste ${aSumar} × "${producto.nombre}" al carrito.`);
    }
    return true;
  },

  cambiarCantidad(id, cantidad) {
    const items = this.items();
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const nueva = Math.max(1, Math.min(item.stock, Math.trunc(Number(cantidad)) || 1));
    if (Number(cantidad) > item.stock) {
      App.aviso(`Stock máximo disponible: ${item.stock} unidades.`, 'warning');
    }
    item.cantidad = nueva;
    this.guardar(items);
  },

  eliminar(id) {
    const items = this.items();
    const item = items.find((i) => i.id === id);
    this.guardar(items.filter((i) => i.id !== id));
    if (item) App.aviso(`Eliminaste "${item.nombre}" del carrito.`, 'info');
  },

  vaciar(renderizar = true) {
    sessionStorage.removeItem(this.CLAVE);
    sessionStorage.removeItem(this.CLAVE_CUPON);
    this.cuotasElegidas = 1;
    if (renderizar) this.renderizar();
  },

  cupon() {
    return sessionStorage.getItem(this.CLAVE_CUPON);
  },

  /** Valida y aplica un cupón. Devuelve el mensaje de error o "". */
  aplicarCupon(codigo) {
    const limpio = codigo.trim().toUpperCase();
    if (!limpio) return 'Escribí un código de cupón.';
    if (!/^[A-Z0-9]{4,15}$/.test(limpio)) return 'El código solo tiene letras y números (4 a 15 caracteres).';
    if (!(limpio in this.CUPONES)) return 'El cupón no existe o está vencido.';
    sessionStorage.setItem(this.CLAVE_CUPON, limpio);
    this.renderizar();
    App.aviso(`Cupón ${limpio} aplicado: ${this.CUPONES[limpio] * 100}% de descuento.`);
    return '';
  },

  quitarCupon() {
    sessionStorage.removeItem(this.CLAVE_CUPON);
    this.renderizar();
  },

  /* ----------------------- Cálculos ----------------------- */

  calcular() {
    const items = this.items();
    const subtotal = items.reduce((total, item) => total + item.precio * item.cantidad, 0);
    const cupon = this.cupon();
    const porcentaje = cupon ? this.CUPONES[cupon] || 0 : 0;
    const descuento = App.redondear(subtotal * porcentaje);
    const neto = subtotal - descuento;
    const envio = items.length === 0 || neto >= this.ENVIO_GRATIS_DESDE ? 0 : this.COSTO_ENVIO;
    const total = App.redondear(neto + envio);
    const ivaIncluido = App.redondear(total - total / (1 + this.IVA));
    const faltaEnvioGratis = Math.max(0, this.ENVIO_GRATIS_DESDE - neto);
    const progresoEnvio = Math.min(100, Math.round((neto / this.ENVIO_GRATIS_DESDE) * 100));

    const plan = this.PLANES_CUOTAS.find((p) => p.cuotas === this.cuotasElegidas) || this.PLANES_CUOTAS[0];
    const totalFinanciado = App.redondear(total * (1 + plan.recargo));
    const valorCuota = App.redondear(totalFinanciado / plan.cuotas);

    return { subtotal, cupon, porcentaje, descuento, envio, total, ivaIncluido, faltaEnvioGratis, progresoEnvio, plan, totalFinanciado, valorCuota };
  },

  /* ----------------------- Interfaz ----------------------- */

  renderizar() {
    Navbar.actualizarContador(this.cantidadTotal());
    const contenedor = document.getElementById('carrito-contenido');
    if (!contenedor) return;

    // Recordar qué control tenía el foco para devolverlo tras redibujar
    const activo = document.activeElement;
    const foco = activo && contenedor.contains(activo)
      ? { id: activo.closest('[data-id]')?.dataset.id, accion: activo.dataset.accion || activo.id }
      : null;

    if (!Auth.estaLogueado()) {
      contenedor.innerHTML = `
        <div class="carrito-vacio">
          <i class="bi bi-person-lock" aria-hidden="true"></i>
          <p>Iniciá sesión para agregar productos y finalizar tu compra.</p>
          <a class="btn btn-primary" href="${App.ruta('pages/login.html')}" id="carrito-ir-login">Iniciar sesión</a>
        </div>`;
      contenedor.querySelector('#carrito-ir-login').addEventListener('click', () => Auth.recordarDestino());
      return;
    }

    const items = this.items();
    if (items.length === 0) {
      contenedor.innerHTML = `
        <div class="carrito-vacio">
          <i class="bi bi-cart-x" aria-hidden="true"></i>
          <p>Tu carrito está vacío.</p>
          <a class="btn btn-primary" href="${App.ruta('index.html#categorias')}">Ver categorías</a>
        </div>`;
      return;
    }

    const c = this.calcular();
    const filas = items.map((item) => `
      <li class="item-carrito" data-id="${item.id}">
        <img src="${App.ruta(item.imagen)}" alt="${App.escapar(item.alt)}" width="64" height="64" loading="lazy">
        <div class="item-carrito__info">
          <h3 class="h6 mb-1">${App.escapar(item.nombre)}</h3>
          <p class="small text-body-secondary mb-2">${App.formatoPrecio(item.precio)} c/u</p>
          <div class="cantidad cantidad--chica" role="group" aria-label="Cantidad de ${App.escapar(item.nombre)}">
            <button type="button" class="btn btn-outline-secondary" data-accion="restar"
                    aria-label="Restar una unidad" ${item.cantidad <= 1 ? 'disabled' : ''}>−</button>
            <label class="visually-hidden" for="carrito-cant-${item.id}">Cantidad</label>
            <input type="number" class="form-control" id="carrito-cant-${item.id}" data-accion="cantidad"
                   min="1" max="${item.stock}" value="${item.cantidad}" inputmode="numeric">
            <button type="button" class="btn btn-outline-secondary" data-accion="sumar"
                    aria-label="Sumar una unidad" ${item.cantidad >= item.stock ? 'disabled' : ''}>+</button>
          </div>
        </div>
        <div class="item-carrito__lado">
          <strong>${App.formatoPrecio(item.precio * item.cantidad)}</strong>
          <button type="button" class="btn btn-sm btn-outline-danger" data-accion="eliminar"
                  aria-label="Eliminar ${App.escapar(item.nombre)} del carrito">
            <i class="bi bi-trash3" aria-hidden="true"></i>
          </button>
        </div>
      </li>`).join('');

    const opcionesCuotas = this.PLANES_CUOTAS.map((p) => `
      <option value="${p.cuotas}" ${p.cuotas === c.plan.cuotas ? 'selected' : ''}>${p.texto}</option>`).join('');

    contenedor.innerHTML = `
      <ul class="lista-carrito" aria-label="Productos en el carrito">${filas}</ul>

      <div class="envio-gratis mb-3">
        <p class="small mb-1">${c.faltaEnvioGratis > 0
          ? `Te faltan <strong>${App.formatoPrecio(c.faltaEnvioGratis)}</strong> para el envío gratis.`
          : '<i class="bi bi-truck me-1" aria-hidden="true"></i>¡Tenés <strong>envío gratis</strong>!'}</p>
        <div class="progress" role="progressbar" aria-label="Progreso hacia el envío gratis"
             aria-valuenow="${c.progresoEnvio}" aria-valuemin="0" aria-valuemax="100" style="height: .5rem">
          <div class="progress-bar bg-success" style="width: ${c.progresoEnvio}%"></div>
        </div>
      </div>

      <form class="mb-3" id="form-cupon" novalidate>
        <label for="cupon" class="form-label small fw-semibold">Cupón de descuento</label>
        ${c.cupon
          ? `<div class="d-flex justify-content-between align-items-center cupon-aplicado">
               <span><i class="bi bi-ticket-perforated me-1" aria-hidden="true"></i>${c.cupon} (−${c.porcentaje * 100}%)</span>
               <button type="button" class="btn btn-link btn-sm text-danger" data-accion="quitar-cupon">Quitar</button>
             </div>`
          : `<div class="d-flex gap-2">
               <input type="text" id="cupon" class="form-control form-control-sm" placeholder="Ej.: BIENVENIDA10"
                      aria-describedby="cupon-error cupon-ayuda" autocomplete="off">
               <button type="submit" class="btn btn-outline-primary btn-sm">Aplicar</button>
             </div>
             <div class="invalid-feedback d-block" id="cupon-error" aria-live="polite"></div>
             <div class="form-text" id="cupon-ayuda">Probá con BIENVENIDA10 o NIMBO15.</div>`}
      </form>

      <dl class="resumen">
        <div><dt>Subtotal</dt><dd>${App.formatoPrecio(c.subtotal)}</dd></div>
        ${c.descuento > 0 ? `<div class="text-success"><dt>Descuento (${c.porcentaje * 100}%)</dt><dd>−${App.formatoPrecio(c.descuento)}</dd></div>` : ''}
        <div><dt>Envío</dt><dd>${c.envio === 0 ? 'Gratis' : App.formatoPrecio(c.envio)}</dd></div>
        <div class="resumen__total"><dt>Total</dt><dd>${App.formatoPrecio(c.total)}</dd></div>
        <div class="small text-body-secondary"><dt>IVA incluido (21%)</dt><dd>${App.formatoPrecio(c.ivaIncluido)}</dd></div>
      </dl>

      <div class="mb-3">
        <label for="cuotas" class="form-label small fw-semibold">Medio de pago</label>
        <select id="cuotas" class="form-select form-select-sm" data-accion="cuotas">${opcionesCuotas}</select>
        <p class="small mt-2 mb-0" aria-live="polite">
          ${c.plan.cuotas === 1
            ? `Pagás <strong>${App.formatoPrecio(c.total)}</strong> en un solo pago.`
            : `${c.plan.cuotas} cuotas de <strong>${App.formatoPrecio(c.valorCuota)}</strong> — total ${App.formatoPrecio(c.totalFinanciado)}.`}
        </p>
      </div>

      <div class="d-grid gap-2">
        <button type="button" class="btn btn-success" data-accion="finalizar">
          <i class="bi bi-bag-check me-1" aria-hidden="true"></i>Finalizar compra
        </button>
        <button type="button" class="btn btn-outline-secondary btn-sm" data-accion="vaciar">Vaciar carrito</button>
      </div>`;

    if (foco && foco.accion) {
      const selector = foco.id
        ? `[data-id="${foco.id}"] [data-accion="${foco.accion}"]`
        : `#${foco.accion}, [data-accion="${foco.accion}"]`;
      const elemento = contenedor.querySelector(selector);
      if (elemento && !elemento.disabled) elemento.focus();
    }
  },

  finalizarCompra() {
    const c = this.calcular();
    const unidades = this.cantidadTotal();
    const numero = `NIM-${Date.now().toString().slice(-6)}`;
    const sesion = Auth.sesion();

    const pedidos = App.leerStorage(localStorage, 'nimbo_pedidos', []);
    pedidos.push({ numero, email: sesion.email, fecha: new Date().toISOString(), items: this.items(), total: c.totalFinanciado, cuotas: c.plan.cuotas });
    App.guardarStorage(localStorage, 'nimbo_pedidos', pedidos);

    document.getElementById('modal-compra-cuerpo').innerHTML = `
      <p>Gracias, <strong>${App.escapar(sesion.nombre)}</strong>. Registramos tu pedido <strong>${numero}</strong>.</p>
      <ul class="list-unstyled small mb-0">
        <li>Productos: ${unidades} ${unidades === 1 ? 'unidad' : 'unidades'}</li>
        <li>Total: ${App.formatoPrecio(c.totalFinanciado)}</li>
        <li>Forma de pago: ${c.plan.cuotas === 1 ? '1 pago' : `${c.plan.cuotas} cuotas de ${App.formatoPrecio(c.valorCuota)}`}</li>
        <li>Envío: ${c.envio === 0 ? 'gratis' : App.formatoPrecio(c.envio)}</li>
      </ul>
      <p class="small text-body-secondary mt-3 mb-0">Esta es una compra simulada con fines académicos.</p>`;

    this.vaciar();
    bootstrap.Offcanvas.getOrCreateInstance('#carrito').hide();
    bootstrap.Modal.getOrCreateInstance('#modal-compra').show();
  },

  eventos() {
    const contenedor = document.getElementById('carrito-contenido');
    if (!contenedor) return;

    contenedor.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-accion]');
      if (!boton) return;
      const id = boton.closest('[data-id]')?.dataset.id;
      const item = this.items().find((i) => i.id === id);

      switch (boton.dataset.accion) {
        case 'sumar': this.cambiarCantidad(id, item.cantidad + 1); break;
        case 'restar': this.cambiarCantidad(id, item.cantidad - 1); break;
        case 'eliminar': this.eliminar(id); break;
        case 'quitar-cupon': this.quitarCupon(); break;
        case 'vaciar':
          if (confirm('¿Querés vaciar el carrito?')) { this.vaciar(); App.aviso('Vaciaste el carrito.', 'info'); }
          break;
        case 'finalizar': this.finalizarCompra(); break;
        default: break;
      }
    });

    contenedor.addEventListener('change', (e) => {
      if (e.target.dataset.accion === 'cantidad') {
        this.cambiarCantidad(e.target.closest('[data-id]').dataset.id, e.target.value);
      }
      if (e.target.dataset.accion === 'cuotas') {
        this.cuotasElegidas = Number(e.target.value);
        this.renderizar();
      }
    });

    contenedor.addEventListener('submit', (e) => {
      if (e.target.id !== 'form-cupon') return;
      e.preventDefault();
      const input = e.target.querySelector('#cupon');
      const error = this.aplicarCupon(input.value);
      if (error) {
        Validaciones.marcar(input, error);
        input.focus();
      }
    });
  }
};

Carrito.eventos();
Carrito.renderizar();
