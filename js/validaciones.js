/* =========================================================
   validaciones.js — Validaciones personalizadas
   Cada función devuelve "" si el valor es válido o el
   mensaje de error a mostrar si no lo es.
   ========================================================= */
'use strict';

const Validaciones = {
  REGEX: {
    nombre: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{2,40}$/,
    email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i,
    dni: /^\d{7,8}$/,
    telefono: /^\+?[\d\s-]{8,18}$/,
    codigoPostal: /^(\d{4}|[A-Z]\d{4}[A-Z]{3})$/i,
    direccion: /^(?=.*[A-Za-zÁÉÍÓÚÑáéíóúñ])(?=.*\d).{5,80}$/
  },

  requerido(valor, campo) {
    return String(valor).trim() === '' ? `Completá ${campo}.` : '';
  },

  nombre(valor, campo = 'el nombre') {
    const v = valor.trim();
    if (!v) return `Completá ${campo}.`;
    if (!this.REGEX.nombre.test(v)) return 'Usá solo letras y espacios (entre 2 y 40 caracteres).';
    return '';
  },

  email(valor) {
    const v = valor.trim();
    if (!v) return 'Completá el email.';
    if (!this.REGEX.email.test(v)) return 'Ingresá un email válido, por ejemplo: nombre@correo.com.';
    return '';
  },

  dni(valor) {
    const v = valor.replace(/\./g, '').trim();
    if (!v) return 'Completá el DNI.';
    if (!this.REGEX.dni.test(v)) return 'El DNI debe tener 7 u 8 números, sin puntos ni letras.';
    return '';
  },

  telefono(valor) {
    const v = valor.trim();
    if (!v) return 'Completá el teléfono.';
    const digitos = v.replace(/\D/g, '');
    if (!this.REGEX.telefono.test(v) || digitos.length < 8 || digitos.length > 15) {
      return 'Ingresá un teléfono válido (entre 8 y 15 números, con código de área).';
    }
    return '';
  },

  /** Calcula la edad exacta a partir de una fecha AAAA-MM-DD. */
  calcularEdad(fechaTexto) {
    const nacimiento = new Date(`${fechaTexto}T00:00:00`);
    const hoy = new Date();
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad;
  },

  fechaNacimiento(valor) {
    if (!valor) return 'Completá la fecha de nacimiento.';
    const fecha = new Date(`${valor}T00:00:00`);
    if (Number.isNaN(fecha.getTime())) return 'La fecha no es válida.';
    if (fecha > new Date()) return 'La fecha no puede ser futura.';
    const edad = this.calcularEdad(valor);
    if (edad < 18) return 'Tenés que ser mayor de 18 años para registrarte.';
    if (edad > 110) return 'Revisá el año de nacimiento.';
    return '';
  },

  direccion(valor) {
    const v = valor.trim();
    if (!v) return 'Completá la dirección.';
    if (!this.REGEX.direccion.test(v)) return 'Incluí calle y número (por ejemplo: Av. Siempre Viva 742).';
    return '';
  },

  codigoPostal(valor) {
    const v = valor.trim();
    if (!v) return 'Completá el código postal.';
    if (!this.REGEX.codigoPostal.test(v)) return 'Usá 4 números (5000) o el formato CPA (X5000ABC).';
    return '';
  },

  /** Devuelve un puntaje de 0 a 4 según la fortaleza de la contraseña. */
  fortalezaPassword(valor) {
    let puntaje = 0;
    if (valor.length >= 8) puntaje++;
    if (/[A-Z]/.test(valor) && /[a-z]/.test(valor)) puntaje++;
    if (/\d/.test(valor)) puntaje++;
    if (/[^A-Za-z0-9]/.test(valor) || valor.length >= 12) puntaje++;
    return puntaje;
  },

  password(valor) {
    if (!valor) return 'Completá la contraseña.';
    if (valor.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (!/[A-Z]/.test(valor)) return 'Agregá al menos una letra mayúscula.';
    if (!/[a-z]/.test(valor)) return 'Agregá al menos una letra minúscula.';
    if (!/\d/.test(valor)) return 'Agregá al menos un número.';
    if (/\s/.test(valor)) return 'La contraseña no puede tener espacios.';
    return '';
  },

  confirmarPassword(valor, original) {
    if (!valor) return 'Repetí la contraseña.';
    if (valor !== original) return 'Las contraseñas no coinciden.';
    return '';
  },

  /* ---------- Ayudas para mostrar los errores en el formulario ---------- */

  /** Marca un campo como válido o inválido y escribe el mensaje. */
  marcar(input, mensaje) {
    const feedback = document.getElementById(`${input.id}-error`);
    input.classList.toggle('is-invalid', Boolean(mensaje));
    input.classList.toggle('is-valid', !mensaje);
    input.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    if (feedback) feedback.textContent = mensaje;
    return !mensaje;
  },

  limpiar(input) {
    input.classList.remove('is-invalid', 'is-valid');
    input.removeAttribute('aria-invalid');
  },

  /**
   * Conecta un formulario con sus reglas.
   * reglas = { idDelCampo: (valor, form) => mensaje }
   * Valida al salir del campo y, después del primer error, mientras se escribe.
   */
  conectar(form, reglas) {
    Object.keys(reglas).forEach((id) => {
      const input = form.querySelector(`#${id}`);
      if (!input) return;
      const validar = () => this.marcar(input, reglas[id](this.valorDe(input), form));
      input.addEventListener('blur', () => { input.dataset.tocado = 'true'; validar(); });
      input.addEventListener(input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (input.dataset.tocado) validar();
      });
    });

    return () => {
      let primerError = null;
      Object.keys(reglas).forEach((id) => {
        const input = form.querySelector(`#${id}`);
        if (!input) return;
        input.dataset.tocado = 'true';
        const ok = this.marcar(input, reglas[id](this.valorDe(input), form));
        if (!ok && !primerError) primerError = input;
      });
      if (primerError) primerError.focus();
      return !primerError;
    };
  },

  valorDe(input) {
    return input.type === 'checkbox' ? input.checked : input.value;
  }
};
