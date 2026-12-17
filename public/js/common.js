let usuarioActual = null;
// Esto es en parte para evitar el XSS, que metan HTML que conecten a scripsts cuando se muestre
// el texto a un operador o admin
// Pero creo que tambien para la SQLi sirve.
// no
// Estuve buscando y parece que aunque parezca lo contrario, la etiqueta `sql` parametriza las cosas
// para que lo que tu pones como query sea el codigo sql y lo que pones en `${}` como un texto que no sera tomado como codigo
// https://github.com/neondatabase/website/blob/da9fc3877216556e45f85be29b35addeb020132c/content/blog/posts/sql-template-tags.md
function escapar(valor = '') {
    return String(valor).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]);
}

function mensaje(elemento, texto, tipo = 'error') {
    elemento.textContent = texto; // recibe el elemento html que debe mostrar el mensaje
    elemento.className = `mensaje visible ${tipo}`;  //y le asigna un texto 
}

let catalogos = { departamentos: [], municipios: [], entidades: [], tipos: [], estados: [], periodicidades: [], estados_inscripciones: [] };

async function cargarCatalogos() {
    const r = await fetch('/api/catalogos', { credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.mensaje || `Error ${r.status}`);
    catalogos = j.dato;
}
cargarCatalogos();

// [{id, nombre}] -> [[valor, texto]] para opciones()
const deCatalogo = (lista) => lista.map((x) => [String(x.id), x.name]);
const getCatalogoName = (lista, id) => lista.find(o => o.id === id)?.name;
const paginaLegal = new URL('../informacion.html', document.currentScript.src);
/* Redirección automática de enlaces legales a informacion.html */
document.addEventListener('DOMContentLoaded', () => {
    const rutasInfo = {
        privacidad: `${paginaLegal.href}#privacidad`,
        tratamiento: `${paginaLegal.href}#privacidad`,
        condiciones: `${paginaLegal.href}#condiciones`
    };

    document.querySelectorAll('a[data-static], footer a, a').forEach((enlace) => {
        const claveStatic = (enlace.dataset.static || '').trim().toLowerCase();
        const texto = enlace.textContent.trim().toLowerCase();

        // Ignoramos botones o enlaces que claramente son para entrar o registrarse
        if (texto.includes('iniciar sesión') || texto.includes('iniciar sesion') || texto.includes('registr')) {
            return;
        }

        if (rutasInfo[claveStatic]) {
            enlace.setAttribute('href', rutasInfo[claveStatic]);
        } else if (texto.includes('privacidad') || texto.includes('tratamiento de datos')) {
            enlace.setAttribute('href', rutasInfo.privacidad);
        } else if (texto.includes('condiciones de uso')) {
            enlace.setAttribute('href', rutasInfo.condiciones);
        }
    });
});

// El servidor responde { ok, datos } o { ok, dato } y, en error, { ok:false, mensaje }.
async function api(url, opciones = {}) {
    const respuesta = await fetch(url, {
        credentials: 'same-origin',
        ...opciones,
        headers: { 'Content-Type': 'application/json', ...(opciones.headers || {}) },
    });
    const json = await respuesta.json().catch(() => ({
        ok: false,
        mensaje: 'Respuesta no válida del servidor.'
    }));
    if (!respuesta.ok) throw new Error(json.mensaje || `Error ${respuesta.status}`);
    // return json;
    return json.datos ?? json.dato ?? json;
}

// Comprueba si existe una sesión activa al cargar la página.
async function cargarUsuario() {
    try {
        const respuesta = await api('/api/auth/me');
        if (respuesta.usuario) {
            usuarioActual = respuesta.usuario;
            return true
        }
        else [false]
    } catch (_) {return false}// sin sesion
};
