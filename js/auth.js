/* =========================================================
   auth.js — Autenticación simulada con Web Storage
   - Usuarios registrados: localStorage  (persisten)
   - Sesión activa:        sessionStorage (dura mientras la
                           pestaña esté abierta)
   ========================================================= */
'use strict';

const Auth = {
  CLAVE_USUARIOS: 'nimbo_usuarios',
  CLAVE_SESION: 'nimbo_sesion',
  CLAVE_DESTINO: 'nimbo_destino',
  CLAVE_MENSAJE: 'nimbo_mensaje',

  // Usuario de prueba para que el docente pueda ingresar sin registrarse
  DEMO: {
    nombre: 'Usuario',
    apellido: 'Demo',
    email: 'demo@nimbostore.com',
    password: 'Demo1234',
    dni: '30111222',
    telefono: '351 555-0000',
    fechaNacimiento: '1995-05-10',
    direccion: 'Av. Siempre Viva 742',
    ciudad: 'Córdoba',
    provincia: 'Córdoba',
    codigoPostal: '5000'
  },

  /** Hash SHA-256 de la contraseña (para no guardarla en texto plano). */
  async hash(texto) {
    if (window.crypto && crypto.subtle) {
      const datos = new TextEncoder().encode(texto);
      const buffer = await crypto.subtle.digest('SHA-256', datos);
      return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Alternativa si el navegador no ofrece crypto.subtle (sitio sin HTTPS)
    return btoa(unescape(encodeURIComponent(texto)));
  },

  usuarios() {
    return App.leerStorage(localStorage, this.CLAVE_USUARIOS, []);
  },

  existeEmail(email) {
    const buscado = email.trim().toLowerCase();
    return this.usuarios().some((u) => u.email === buscado);
  },

  async registrar(datos) {
    const email = datos.email.trim().toLowerCase();
    if (this.existeEmail(email)) {
      throw new Error('Ya existe una cuenta registrada con ese email.');
    }
    const { password, confirmar, terminos, ...resto } = datos;
    const usuario = {
      ...resto,
      email,
      dni: datos.dni.replace(/\./g, ''),
      password: await this.hash(password),
      creado: new Date().toISOString()
    };
    const lista = this.usuarios();
    lista.push(usuario);
    App.guardarStorage(localStorage, this.CLAVE_USUARIOS, lista);
    return usuario;
  },

  async login(email, password) {
    const usuario = this.usuarios().find((u) => u.email === email.trim().toLowerCase());
    if (!usuario || usuario.password !== (await this.hash(password))) {
      throw new Error('Email o contraseña incorrectos.');
    }
    const sesion = {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      inicio: new Date().toISOString()
    };
    App.guardarStorage(sessionStorage, this.CLAVE_SESION, sesion);
    return sesion;
  },

  logout() {
    sessionStorage.removeItem(this.CLAVE_SESION);
    if (window.Carrito) Carrito.vaciar(false); // el carrito vive solo durante la sesión
    this.dejarMensaje('Cerraste sesión correctamente. ¡Te esperamos pronto!');
    window.location.href = App.ruta('pages/login.html');
  },

  sesion() {
    return App.leerStorage(sessionStorage, this.CLAVE_SESION, null);
  },

  estaLogueado() {
    return this.sesion() !== null;
  },

  /** Guarda la página a la que volver después de iniciar sesión. */
  recordarDestino(url = window.location.href) {
    sessionStorage.setItem(this.CLAVE_DESTINO, url);
  },

  tomarDestino() {
    const destino = sessionStorage.getItem(this.CLAVE_DESTINO);
    sessionStorage.removeItem(this.CLAVE_DESTINO);
    // No volver a login/registro: en ese caso se va al Home
    if (!destino || /(login|registro)\.html/.test(destino)) return App.ruta('index.html');
    return destino;
  },

  /** Mensaje que se muestra una sola vez en la próxima página. */
  dejarMensaje(texto, tipo = 'success') {
    App.guardarStorage(sessionStorage, this.CLAVE_MENSAJE, { texto, tipo });
  },

  tomarMensaje() {
    const mensaje = App.leerStorage(sessionStorage, this.CLAVE_MENSAJE, null);
    sessionStorage.removeItem(this.CLAVE_MENSAJE);
    return mensaje;
  },

  /** Crea el usuario de prueba la primera vez que se abre el sitio. */
  async crearUsuarioDemo() {
    if (!this.existeEmail(this.DEMO.email)) {
      await this.registrar({ ...this.DEMO });
    }
  }
};

Auth.crearUsuarioDemo();
