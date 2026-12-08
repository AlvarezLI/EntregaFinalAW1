/* =========================================================
   registro.js — Alta de clientes nuevos
   ========================================================= */
'use strict';

(() => {
  const form = document.getElementById('form-registro');
  if (!form) return;

  const campo = (id) => form.querySelector(`#${id}`);
  const errorGeneral = document.getElementById('registro-error-general');

  /* Medidor de fortaleza de la contraseña (cálculo dinámico) */
  const medidor = document.getElementById('fortaleza');
  const textoFortaleza = document.getElementById('fortaleza-texto');
  const niveles = [
    { texto: 'Muy débil', clase: 'bg-danger' },
    { texto: 'Débil', clase: 'bg-danger' },
    { texto: 'Aceptable', clase: 'bg-warning' },
    { texto: 'Buena', clase: 'bg-info' },
    { texto: 'Muy buena', clase: 'bg-success' }
  ];
  campo('reg-password').addEventListener('input', (e) => {
    const puntaje = e.target.value ? Validaciones.fortalezaPassword(e.target.value) : 0;
    const nivel = niveles[puntaje];
    medidor.style.width = `${(puntaje / 4) * 100}%`;
    medidor.className = `progress-bar ${nivel.clase}`;
    medidor.parentElement.setAttribute('aria-valuenow', String(puntaje));
    textoFortaleza.textContent = e.target.value ? `Seguridad: ${nivel.texto}` : '';
  });

  /* Muestra la edad calculada al elegir la fecha */
  campo('reg-fecha').max = new Date().toISOString().split('T')[0];
  campo('reg-fecha').addEventListener('change', (e) => {
    const ayuda = document.getElementById('reg-fecha-ayuda');
    ayuda.textContent = e.target.value && !Validaciones.fechaNacimiento(e.target.value)
      ? `Edad: ${Validaciones.calcularEdad(e.target.value)} años.`
      : 'Debés ser mayor de 18 años.';
  });

  const validar = Validaciones.conectar(form, {
    'reg-nombre': (v) => Validaciones.nombre(v, 'el nombre'),
    'reg-apellido': (v) => Validaciones.nombre(v, 'el apellido'),
    'reg-dni': (v) => Validaciones.dni(v),
    'reg-fecha': (v) => Validaciones.fechaNacimiento(v),
    'reg-email': (v) => Validaciones.email(v) || (Auth.existeEmail(v) ? 'Ya existe una cuenta con ese email.' : ''),
    'reg-telefono': (v) => Validaciones.telefono(v),
    'reg-direccion': (v) => Validaciones.direccion(v),
    'reg-ciudad': (v) => Validaciones.nombre(v, 'la ciudad'),
    'reg-provincia': (v) => Validaciones.requerido(v, 'la provincia'),
    'reg-cp': (v) => Validaciones.codigoPostal(v),
    'reg-password': (v) => Validaciones.password(v),
    'reg-confirmar': (v, f) => Validaciones.confirmarPassword(v, f.querySelector('#reg-password').value),
    'reg-terminos': (v) => (v ? '' : 'Tenés que aceptar los términos y condiciones.')
  });

  // Si cambia la contraseña, se revalida la confirmación
  campo('reg-password').addEventListener('input', () => {
    const confirmar = campo('reg-confirmar');
    if (confirmar.dataset.tocado) {
      Validaciones.marcar(confirmar, Validaciones.confirmarPassword(confirmar.value, campo('reg-password').value));
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorGeneral.hidden = true;
    if (!validar()) return;

    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;
    try {
      const usuario = await Auth.registrar({
        nombre: campo('reg-nombre').value.trim(),
        apellido: campo('reg-apellido').value.trim(),
        dni: campo('reg-dni').value.trim(),
        fechaNacimiento: campo('reg-fecha').value,
        email: campo('reg-email').value,
        telefono: campo('reg-telefono').value.trim(),
        direccion: campo('reg-direccion').value.trim(),
        ciudad: campo('reg-ciudad').value.trim(),
        provincia: campo('reg-provincia').value,
        codigoPostal: campo('reg-cp').value.trim().toUpperCase(),
        newsletter: campo('reg-newsletter').checked,
        password: campo('reg-password').value
      });
      Auth.dejarMensaje(`¡Bienvenido/a, ${usuario.nombre}! Tu cuenta fue creada. Ya podés iniciar sesión.`);
      window.location.href = `login.html?email=${encodeURIComponent(usuario.email)}`;
    } catch (error) {
      errorGeneral.textContent = error.message;
      errorGeneral.hidden = false;
      errorGeneral.focus();
      boton.disabled = false;
    }
  });
})();
