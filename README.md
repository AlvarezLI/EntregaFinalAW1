# Nimbo Store — E-commerce

Proyecto final integrador de **Aplicaciones Web I** (IEFI), Colegio Universitario IES Siglo 21.

- **Alumno:** Ignacio Alvarez
- **Carrera:** Analista de sistemas
- **Docente:** Antonio Caminos
- **Sitio desplegado:** https://alvarezli.github.io/EntregaFinalAW1//
- **Repositorio:** https://github.com/AlvarezLI/EntregaFinalAW1/

## Descripción

Nimbo Store es una tienda online que funciona por completo en el navegador. Vende productos en
**5 categorías**: Tecnología, Hogar, Deportes, Moda y Libros. La categoría Libros reúne sagas y
colecciones: Harry Potter, Canción de hielo y fuego (Game of Thrones), Crónica del asesino de reyes
(Patrick Rothfuss) y las obras completas de Edgar Allan Poe. Se puede recorrer sin iniciar sesión.
Para agregar productos al carrito hay que iniciar sesión.

### Arquitectura

Es un sitio **100% frontend (estático)**, sin servidor propio ni base de datos, como pide la consigna:

- **Datos de productos:** `data/productos.json`, que se lee con `fetch`. Cumple el rol de una API.
- **Usuarios y preferencias:** `localStorage`.
- **Sesión y carrito:** `sessionStorage`.

Por eso alcanza con un servidor de archivos estáticos (Live Server o GitHub Pages).

### Funcionalidades

| Requerimiento | Cómo se resolvió |
|---|---|
| Navbar y footer reutilizables | Se inyectan con JavaScript (`js/navbar.js`, `js/footer.js`) en todas las páginas. |
| Título en cada pestaña | `Nimbo Store \| Inicio`, `Nimbo Store \| Tecnología`, etc. |
| Productos con `fetch` | Se cargan desde `data/productos.json`, con estados de carga y de error y botón para reintentar. No hay productos escritos a mano en el HTML. |
| Cards de producto | Imagen, descripción, precio, cuotas, controles + / −, subtotal en vivo y botón "Agregar al carrito". |
| Login y registro | Autenticación simulada: los usuarios se guardan en `localStorage` con la contraseña cifrada (SHA-256) y la sesión en `sessionStorage`. Después del login vuelve a la página anterior; el logout lleva al login. |
| Carrito | Panel lateral disponible en todas las páginas. Solo usuarios logueados pueden agregar productos. Permite cambiar cantidades y eliminar productos de cualquier categoría. Se guarda en `sessionStorage`. El badge del navbar muestra la cantidad de unidades. |
| Cálculos dinámicos | Subtotal por card y por ítem, subtotal general, cupón de descuento, envío (gratis desde $100.000, con barra de progreso), total, IVA incluido (21%) y valor de las cuotas (1, 3 y 6 sin interés; 12 con 20% de recargo). |
| Validaciones personalizadas | Nombre, apellido, DNI, mayoría de edad, email (y que no esté repetido), teléfono, dirección, código postal (normal o CPA), contraseña segura con medidor de fortaleza, confirmación, términos, cupón y newsletter. |
| Preferencias (`localStorage`) | Tema claro/oscuro y orden de los productos. Se conservan al cerrar y volver a abrir el navegador. |
| Accesibilidad | `alt` descriptivo en todas las imágenes, `<label>` en todos los inputs, enlace "Saltar al contenido", foco visible, `aria-live` en avisos y contadores, buen contraste y uso completo con teclado. |

### Usuario de prueba

| Email | Contraseña |
|---|---|
| `demo@nimbostore.com` | `Demo1234` |

Cupones válidos: `BIENVENIDA10` (10% de descuento) y `NIMBO15` (15% de descuento).

## Tecnologías utilizadas

- **HTML5** semántico (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `address`, `fieldset`).
- **CSS3**: variables, **CSS Grid** (grilla de productos, mosaico de categorías, formularios, footer, ítems del carrito) y **Flexbox** (navbar, cards, beneficios, barras de herramientas, resumen).
- **Bootstrap 5.3** y **Bootstrap Icons** (por CDN): componentes offcanvas, modal, toasts, collapse y formularios.
- **JavaScript** (ES6+): manipulación del DOM, `fetch`, `async/await`, delegación de eventos, Web Crypto API.
- **Web Storage**: `localStorage` y `sessionStorage`.
- **Git y GitHub**, con deploy en **GitHub Pages**.

## Estructura

```
/EntregaFinalAW1
├── index.html
├── /pages
│   ├── login.html
│   ├── registro.html
│   ├── tecnologia.html
│   ├── hogar.html
│   ├── deportes.html
│   ├── moda.html
│   └── libros.html
├── /css
│   └── styles.css
├── /js
│   ├── utils.js          (configuración y funciones compartidas)
│   ├── preferencias.js   (localStorage: tema y orden)
│   ├── validaciones.js   (validaciones personalizadas)
│   ├── auth.js           (registro, login, logout y sesión)
│   ├── navbar.js         (navbar + panel del carrito)
│   ├── footer.js         (footer + newsletter)
│   ├── carrito.js        (carrito y cálculos)
│   ├── productos.js      (fetch y cards)
│   ├── login.js
│   └── registro.js
├── /data
│   └── productos.json
├── /assets
│   └── /img
└── README.md
```

## Cómo ejecutarlo localmente

`fetch` no funciona si se abre el archivo con doble clic (`file://`). Hay que usar un servidor local:

- **VS Code:** extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*.
- **Python:** `python -m http.server 5500` en la carpeta del proyecto y abrir `http://localhost:5500`.
- **Node.js:** `npx serve .` en la carpeta del proyecto y abrir la dirección que indica.

## Deploy

Publicado con **GitHub Pages**: *Settings → Pages → Branch: `main` / root*.
