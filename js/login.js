/* =========================================================
   login.js — Formulario de inicio de sesión
   ========================================================= */
'use strict';

(() => {
  const form = document.getElementById('form-login');
  if (!form) return;

  // Si ya hay una sesión activa no tiene sentido volver a loguearse
  if (Auth.estaLogueado()) {
    document.getElementById('ya-logueado').hidden = false;
    form.hidden = true;
    return;
  }

  const errorGeneral = document.getElementById('login-error-general');

  // Si viene del registro, se completa el email automáticamente
  const emailRegistrado = new URLSearchParams(window.location.search).get('email');
  if (emailRegistrado) form['login-email'].value = emailRegistrado;
  const botonVer = document.getElementById('ver-password');
  const inputPassword = document.getElementById('login-password');

  botonVer.addEventListener('click', () => {
    const mostrar = inputPassword.type === 'password';
    inputPassword.type = mostrar ? 'text' : 'password';
    botonVer.setAttribute('aria-pressed', String(mostrar));
    botonVer.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
    botonVer.querySelector('i').className = `bi ${mostrar ? 'bi-eye-slash' : 'bi-eye'}`;
  });

  const validar = Validaciones.conectar(form, {
    'login-email': (v) => Validaciones.email(v),
    'login-password': (v) => (v ? '' : 'Completá la contraseña.')
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorGeneral.hidden = true;
    if (!validar()) return;

    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;
    try {
      const sesion = await Auth.login(form['login-email'].value, inputPassword.value);
      Auth.dejarMensaje(`¡Hola, ${sesion.nombre}! Iniciaste sesión correctamente.`);
      window.location.href = Auth.tomarDestino();
    } catch (error) {
      errorGeneral.textContent = error.message;
      errorGeneral.hidden = false;
      inputPassword.value = '';
      inputPassword.focus();
      boton.disabled = false;
    }
  });
})();
