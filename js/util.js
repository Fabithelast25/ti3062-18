/* util.js · utilidades generales del sistema (sin datos del proyecto) */
'use strict';

const U = {
  /* Crea un elemento DOM: U.h('div', {class:'x', onclick:fn}, 'texto', otroElemento) */
  h(tag, attrs, ...hijos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat(Infinity).forEach(c => {
      if (c == null || c === false) return;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  },

  /* Fecha de hoy en formato ISO (yyyy-mm-dd) según la hora local */
  hoy() {
    const d = new Date();
    const z = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  },

  /* yyyy-mm-dd -> dd-mm-yyyy */
  fechaCL(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    const [a, m, d] = iso.split('-');
    return d + '-' + m + '-' + a;
  },

  dias(iso) {
    return Math.round(Date.parse(iso + 'T00:00:00Z') / 86400000);
  },

  descargar(nombre, blob) {
    const url = URL.createObjectURL(blob);
    const a = U.h('a', { href: url, download: nombre });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },

  aviso(msg, tipo) {
    const cont = document.getElementById('aviso');
    const el = U.h('div', { class: 'aviso-item ' + (tipo || 'ok') }, msg);
    cont.append(el);
    setTimeout(() => el.remove(), 4500);
  },

  /* Reduce una imagen (File) a JPEG para que el proyecto completo pese poco */
  comprimirImagen(archivo, maxLado = 1100, calidad = 0.72) {
    return new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.onerror = () => reject(new Error('No se pudo leer la imagen'));
      lector.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('El archivo no es una imagen válida'));
        img.onload = () => {
          const k = Math.min(1, maxLado / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * k);
          c.height = Math.round(img.height * k);
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', calidad));
        };
        img.src = lector.result;
      };
      lector.readAsDataURL(archivo);
    });
  },

  cargarScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => { s.remove(); reject(new Error('No se pudo cargar ' + src)); };
      document.head.append(s);
    });
  },

  /* Siguiente identificador con prefijo, p. ej. siguienteId(lista, 'T-', 2) -> 'T-25' */
  siguienteId(lista, prefijo, ancho) {
    let max = 0;
    lista.forEach(f => {
      const m = String(f.id || '').match(/(\d+)\s*$/);
      if (m && String(f.id).startsWith(prefijo)) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefijo + String(max + 1).padStart(ancho || 2, '0');
  },

  porcentaje(n, total) {
    return total ? Math.round((n / total) * 100) : 0;
  },

  contar(lista, clave) {
    const r = {};
    lista.forEach(f => { const v = f[clave] || '(sin dato)'; r[v] = (r[v] || 0) + 1; });
    return r;
  }
};

/* Registro de módulos: cada archivo js/<modulo>.js llama a Modulos.registrar(...) */
const Modulos = {
  lista: [],
  registrar(m) { this.lista.push(m); }
};

/* Cálculos compartidos por el panel, la verificación y el PDF (siempre a partir de los datos) */
const Calc = {
  PESO: { 'Completada': 1, 'En curso': 0.5, 'Pendiente': 0 },

  avance(tareas) {
    if (!tareas.length) return 0;
    const suma = tareas.reduce((s, t) => s + (this.PESO[t.estado] != null ? this.PESO[t.estado] : 0), 0);
    return Math.round((suma / tareas.length) * 100);
  },

  avanceHito(hitoId, tareas) {
    return this.avance(tareas.filter(t => t.hito === hitoId));
  },

  /* Pruebas que cubren un control NIST (por el campo "control" de cada prueba) */
  pruebasDeControl(codigo, pruebas) {
    return pruebas.filter(p => String(p.control || '').split(/[,;\s]+/).includes(codigo));
  },

  /* Ordena códigos tipo AC-2, AC-6, IA-2(1) */
  ordenCodigo(a, b) {
    return String(a.codigo).localeCompare(String(b.codigo), 'es', { numeric: true });
  }
};
