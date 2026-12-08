/* =========================================================
   navbar.js — Barra de navegación reutilizable
   Se inyecta en <header id="navbar"> de todas las páginas,
   junto con el panel lateral del carrito.
   ========================================================= */
'use strict';

const Navbar = {
  renderizar() {
    const header = document.getElementById('navbar');
    if (!header) return;

    const pagina = document.body.dataset.pagina || '';
    const sesion = Auth.sesion();
    const tema = Preferencias.leer().tema;

    const enlaceActivo = (id) => (pagina === id ? ' active" aria-current="page' : '');

    const enlacesCategorias = App.categorias.map((c) => `
      <li class="nav-item">
        <a class="nav-link${enlaceActivo(c.id)}" href="${App.rutaCategoria(c.id)}">
          <i class="bi ${c.icono} me-1" aria-hidden="true"></i>${c.nombre}
        </a>
      </li>`).join('');

    const zonaSesion = sesion
      ? `<span class="navbar-text small me-lg-2">Hola, <strong>${App.escapar(sesion.nombre)}</strong></span>
         <button type="button" class="btn btn-outline-danger btn-sm" id="btn-logout">
           <i class="bi bi-box-arrow-right me-1" aria-hidden="true"></i>Cerrar sesión
         </button>`
      : `<a class="btn btn-primary btn-sm" href="${App.ruta('pages/login.html')}">
           <i class="bi bi-person me-1" aria-hidden="true"></i>Iniciar sesión
         </a>
         <a class="btn btn-outline-primary btn-sm" href="${App.ruta('pages/registro.html')}">Registrarse</a>`;

    header.innerHTML = `
      <nav class="navbar navbar-expand-xl barra sticky-top" aria-label="Navegación principal">
        <div class="container">
          <a class="navbar-brand marca" href="${App.ruta('index.html')}">
            <img src="${App.ruta('assets/img/logo.svg')}" alt="Logo de Nimbo Store: una nube violeta" width="36" height="36">
            <span>${App.tienda}</span>
          </a>

          <div class="barra__acciones order-xl-last">
            <button type="button" class="btn btn-icono" id="btn-tema"
                    aria-label="${tema === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro'}">
              <i class="bi ${tema === 'dark' ? 'bi-sun' : 'bi-moon-stars'}" aria-hidden="true"></i>
            </button>
            <button type="button" class="btn btn-icono position-relative" data-bs-toggle="offcanvas"
                    data-bs-target="#carrito" aria-controls="carrito" id="btn-carrito" aria-label="Abrir carrito, 0 productos">
              <i class="bi bi-cart3" aria-hidden="true"></i>
              <span class="badge rounded-pill badge-carrito" id="contador-carrito" aria-hidden="true">0</span>
            </button>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu-principal"
                    aria-controls="menu-principal" aria-expanded="false" aria-label="Mostrar u ocultar el menú">
              <span class="navbar-toggler-icon"></span>
            </button>
          </div>

          <div class="collapse navbar-collapse" id="menu-principal">
            <ul class="navbar-nav me-auto">
              <li class="nav-item">
                <a class="nav-link${enlaceActivo('inicio')}" href="${App.ruta('index.html')}">
                  <i class="bi bi-house me-1" aria-hidden="true"></i>Inicio
                </a>
              </li>
              ${enlacesCategorias}
            </ul>
            <div class="barra__sesion">${zonaSesion}</div>
          </div>
        </div>
      </nav>`;

    this.renderizarPaneles();
    this.eventos();
  },

  /** Panel lateral del carrito y modal de compra confirmada. */
  renderizarPaneles() {
    const paneles = document.createElement('div');
    paneles.innerHTML = `
      <aside class="offcanvas offcanvas-end panel-carrito" tabindex="-1" id="carrito" aria-labelledby="carrito-titulo">
        <div class="offcanvas-header border-bottom">
          <h2 class="offcanvas-title h5" id="carrito-titulo">
            <i class="bi bi-cart3 me-2" aria-hidden="true"></i>Tu carrito
          </h2>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar carrito"></button>
        </div>
        <div class="offcanvas-body" id="carrito-contenido"></div>
      </aside>

      <div class="modal fade" id="modal-compra" tabindex="-1" aria-labelledby="modal-compra-titulo" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title h5" id="modal-compra-titulo">¡Compra confirmada!</h2>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
            </div>
            <div class="modal-body" id="modal-compra-cuerpo"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-primary" data-bs-dismiss="modal">Seguir comprando</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.append(...paneles.children);
  },

  eventos() {
    document.getElementById('btn-tema').addEventListener('click', (e) => {
      const tema = Preferencias.alternarTema();
      const boton = e.currentTarget;
      boton.setAttribute('aria-label', tema === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro');
      boton.querySelector('i').className = `bi ${tema === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`;
      App.aviso(`Tema ${tema === 'dark' ? 'oscuro' : 'claro'} activado. Se recordará la próxima vez.`, 'info');
    });

    const logout = document.getElementById('btn-logout');
    if (logout) logout.addEventListener('click', () => Auth.logout());
  },

  /** Actualiza el contador (badge) del carrito. */
  actualizarContador(cantidad) {
    const badge = document.getElementById('contador-carrito');
    const boton = document.getElementById('btn-carrito');
    if (!badge || !boton) return;
    badge.textContent = cantidad > 99 ? '99+' : cantidad;
    badge.classList.toggle('badge-carrito--vacio', cantidad === 0);
    boton.setAttribute('aria-label', `Abrir carrito, ${cantidad} ${cantidad === 1 ? 'producto' : 'productos'}`);
    badge.classList.remove('badge-carrito--salto');
    void badge.offsetWidth; // reinicia la animación
    badge.classList.add('badge-carrito--salto');
  }
};

Navbar.renderizar();

// Mensajes pendientes (por ejemplo, "Cerraste sesión")
const mensajePendiente = Auth.tomarMensaje();
if (mensajePendiente) App.aviso(mensajePendiente.texto, mensajePendiente.tipo);
