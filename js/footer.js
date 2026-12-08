/* =========================================================
   footer.js — Pie de página reutilizable
   Se inyecta en <footer id="footer"> de todas las páginas.
   ========================================================= */
'use strict';

const Footer = {
  renderizar() {
    const footer = document.getElementById('footer');
    if (!footer) return;

    const categorias = App.categorias
      .map((c) => `<li><a href="${App.rutaCategoria(c.id)}">${c.nombre}</a></li>`)
      .join('');

    footer.className = 'pie';
    footer.innerHTML = `
      <div class="container pie__grilla">
        <section aria-labelledby="pie-marca">
          <h2 class="h5 pie__marca" id="pie-marca">
            <img src="${App.ruta('assets/img/logo.svg')}" alt="Logo de Nimbo Store" width="28" height="28">
            ${App.tienda}
          </h2>
          <p class="small">Tu tienda online de tecnología, hogar, deportes, moda y libros.
            Envíos a todo el país y hasta 6 cuotas sin interés.</p>
          <ul class="pie__redes" aria-label="Redes sociales">
            <li><a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram (se abre en otra pestaña)"><i class="bi bi-instagram" aria-hidden="true"></i></a></li>
            <li><a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook (se abre en otra pestaña)"><i class="bi bi-facebook" aria-hidden="true"></i></a></li>
            <li><a href="https://x.com/" target="_blank" rel="noopener" aria-label="X (se abre en otra pestaña)"><i class="bi bi-twitter-x" aria-hidden="true"></i></a></li>
            <li><a href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube (se abre en otra pestaña)"><i class="bi bi-youtube" aria-hidden="true"></i></a></li>
          </ul>
        </section>

        <nav aria-labelledby="pie-categorias">
          <h2 class="h6" id="pie-categorias">Categorías</h2>
          <ul class="pie__lista">${categorias}</ul>
        </nav>

        <section aria-labelledby="pie-contacto">
          <h2 class="h6" id="pie-contacto">Contacto</h2>
          <address class="pie__lista small">
            <span><i class="bi bi-geo-alt me-2" aria-hidden="true"></i>Bv. Ficticio 1234, Córdoba</span>
            <a href="mailto:hola@nimbostore.com"><i class="bi bi-envelope me-2" aria-hidden="true"></i>hola@nimbostore.com</a>
            <a href="tel:+543515550000"><i class="bi bi-telephone me-2" aria-hidden="true"></i>(351) 555-0000</a>
            <span><i class="bi bi-clock me-2" aria-hidden="true"></i>Lun. a vie. de 9 a 18 h</span>
          </address>
        </section>

        <section aria-labelledby="pie-newsletter">
          <h2 class="h6" id="pie-newsletter">Newsletter</h2>
          <p class="small">Recibí ofertas y novedades antes que nadie.</p>
          <form id="form-newsletter" novalidate>
            <label for="newsletter-email" class="form-label small">Tu email</label>
            <div class="pie__newsletter">
              <input type="email" id="newsletter-email" class="form-control form-control-sm"
                     placeholder="nombre@correo.com" autocomplete="email" aria-describedby="newsletter-email-error">
              <button type="submit" class="btn btn-primary btn-sm">Suscribirme</button>
            </div>
            <div class="invalid-feedback d-block small" id="newsletter-email-error" aria-live="polite"></div>
          </form>
        </section>
      </div>

      <div class="pie__legales">
        <div class="container pie__legales-fila small">
          <p class="mb-0">© ${new Date().getFullYear()} ${App.tienda}. Proyecto académico — Aplicaciones Web I.</p>
          <ul class="pie__links-legales">
            <li><a href="#" data-legal="terminos">Términos y condiciones</a></li>
            <li><a href="#" data-legal="privacidad">Política de privacidad</a></li>
            <li><a href="#" data-legal="arrepentimiento">Botón de arrepentimiento</a></li>
          </ul>
        </div>
      </div>`;

    this.eventos(footer);
  },

  eventos(footer) {
    const form = footer.querySelector('#form-newsletter');
    const input = footer.querySelector('#newsletter-email');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const error = Validaciones.email(input.value);
      if (!Validaciones.marcar(input, error)) {
        input.focus();
        return;
      }
      const suscriptos = App.leerStorage(localStorage, 'nimbo_newsletter', []);
      const email = input.value.trim().toLowerCase();
      if (suscriptos.includes(email)) {
        App.aviso('Ese email ya está suscripto a nuestro newsletter.', 'info');
      } else {
        suscriptos.push(email);
        App.guardarStorage(localStorage, 'nimbo_newsletter', suscriptos);
        App.aviso('¡Listo! Te suscribiste al newsletter.');
      }
      form.reset();
      Validaciones.limpiar(input);
    });

    footer.querySelectorAll('[data-legal]').forEach((enlace) => {
      enlace.addEventListener('click', (e) => {
        e.preventDefault();
        App.aviso('Sección informativa de ejemplo: este es un proyecto académico.', 'info');
      });
    });
  }
};

Footer.renderizar();
