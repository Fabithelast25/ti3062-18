/* tabla.js · componente genérico: tabla editable (agregar, editar, eliminar, buscar)
   sobre cualquier arreglo del estado. Lo usan todos los módulos. */
'use strict';

const FILTROS = {}; /* texto de búsqueda recordado por tabla, para que no se pierda al guardar */

function quitarTildes(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function slug(s) {
  return quitarTildes(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/* op: { titulo, ayuda, ruta, columnas, nuevo(), validar(fila, esNuevo), ordenar(a,b), acciones[] }
   columna: { k, t, tipo: texto|area|select|fecha|numero|lista|imagen, opciones, badge, requerido, ancho, noTabla, noForm, fmt } */
function crearTabla(op) {
  const raiz = U.h('section', { class: 'panel' });
  const clave = op.ruta;

  const filas = () => Estado.ruta(op.ruta);
  const opcionesDe = c => (typeof c.opciones === 'function' ? c.opciones() : (c.opciones || []));

  function celda(c, f) {
    const v = f[c.k];
    if (c.fmt) return c.fmt(v, f);
    switch (c.tipo) {
      case 'fecha': return U.fechaCL(v);
      case 'lista': return Array.isArray(v) ? v.join(', ') : (v || '');
      case 'numero': return v == null || v === '' ? '' : String(v);
      case 'imagen': return v ? U.h('img', { class: 'miniatura', src: v, alt: 'Evidencia ' + (f.id || '') }) : U.h('span', { class: 'sin-dato' }, 'sin imagen');
      default:
        if (c.badge && v) return U.h('span', { class: 'etq etq-' + slug(v) }, v);
        return v == null ? '' : String(v);
    }
  }

  function render() {
    raiz.replaceChildren();
    let lista = filas().slice();
    if (op.ordenar) lista.sort(op.ordenar);
    const texto = quitarTildes(FILTROS[clave] || '').toLowerCase();
    if (texto) lista = lista.filter(f => quitarTildes(JSON.stringify(Object.assign({}, f, { imagen: '' }))).toLowerCase().includes(texto));

    const busqueda = U.h('input', {
      type: 'search', class: 'buscar', placeholder: 'Buscar…', value: FILTROS[clave] || '',
      'aria-label': 'Buscar en ' + op.titulo
    });
    busqueda.addEventListener('input', () => {
      FILTROS[clave] = busqueda.value;
      const pos = busqueda.selectionStart;
      render();
      const nuevo = raiz.querySelector('.buscar');
      if (nuevo) { nuevo.focus(); nuevo.setSelectionRange(pos, pos); }
    });

    const barra = U.h('div', { class: 'barra-tabla' },
      U.h('div', {},
        U.h('h2', {}, op.titulo, U.h('span', { class: 'contador' }, ' · ' + filas().length)),
        op.ayuda ? U.h('p', { class: 'ayuda' }, op.ayuda) : null),
      U.h('div', { class: 'barra-acciones' },
        busqueda,
        (op.acciones || []).map(a => U.h('button', { type: 'button', class: 'btn btn-claro-oscuro', onclick: a.onclick }, a.texto)),
        U.h('button', { type: 'button', class: 'btn btn-primario', onclick: () => abrirForm(op.nuevo(), true) }, '+ Agregar')
      )
    );
    raiz.append(barra);

    const cols = op.columnas.filter(c => !c.noTabla);
    if (!lista.length) {
      raiz.append(U.h('p', { class: 'vacio' }, filas().length ? 'Sin resultados para la búsqueda.' : 'Aún no hay registros. Use «+ Agregar».'));
      return;
    }
    const tabla = U.h('table', { class: 'tabla' },
      U.h('thead', {}, U.h('tr', {}, cols.map(c => U.h('th', {}, c.t)), U.h('th', { class: 'col-acc' }, 'Acciones'))),
      U.h('tbody', {}, lista.map(f => U.h('tr', {},
        cols.map(c => U.h('td', { 'data-etiqueta': c.t, class: (c.k === 'id' || c.k === 'codigo' || c.tipo === 'fecha') ? 'nw' : false }, celda(c, f))),
        U.h('td', { class: 'col-acc' },
          U.h('button', { type: 'button', class: 'btn-mini', onclick: () => abrirForm(f, false) }, 'Editar'),
          U.h('button', { type: 'button', class: 'btn-mini peligro', onclick: () => eliminar(f) }, 'Eliminar'))
      )))
    );
    raiz.append(U.h('div', { class: 'envoltorio-tabla' }, tabla));
  }

  function eliminar(f) {
    const nombre = f.id || f.nombre || f.codigo || 'este registro';
    if (!window.confirm('¿Eliminar ' + nombre + '? Esta acción no se puede deshacer (salvo reimportando el JSON).')) return;
    const arr = filas();
    const i = arr.indexOf(f);
    if (i >= 0) arr.splice(i, 1);
    Estado.cambiar();
    U.aviso('Registro eliminado', 'ok');
  }

  function abrirForm(fila, esNuevo) {
    const dlg = U.h('dialog', { class: 'modal' });
    const error = U.h('p', { class: 'error-form', role: 'alert' });
    const campos = {};
    let imagenNueva = null;

    const form = U.h('form', { class: 'formulario', method: 'dialog' });
    form.append(U.h('h3', {}, (esNuevo ? 'Agregar · ' : 'Editar · ') + op.titulo));

    op.columnas.filter(c => !c.noForm).forEach(c => {
      let entrada;
      const val = fila[c.k];
      const id = 'f-' + slug(clave) + '-' + c.k;
      if (c.tipo === 'area') {
        entrada = U.h('textarea', { id, rows: c.filas || 4 }); entrada.value = val || '';
      } else if (c.tipo === 'select') {
        entrada = U.h('select', { id }, opcionesDe(c).map(o => {
          const valor = typeof o === 'object' ? o.valor : o;
          const rot = typeof o === 'object' ? o.texto : o;
          const op2 = U.h('option', { value: valor }, rot);
          if (String(valor) === String(val == null ? '' : val)) op2.selected = true;
          return op2;
        }));
      } else if (c.tipo === 'fecha') {
        entrada = U.h('input', { id, type: 'date', value: val || '' });
      } else if (c.tipo === 'numero') {
        entrada = U.h('input', { id, type: 'number', step: 'any', value: val == null ? '' : val });
      } else if (c.tipo === 'imagen') {
        const vista = U.h('img', { class: 'vista-previa', alt: 'Vista previa' });
        if (val) vista.src = val; else vista.hidden = true;
        const archivo = U.h('input', { id, type: 'file', accept: 'image/*' });
        archivo.addEventListener('change', async () => {
          if (!archivo.files[0]) return;
          try {
            imagenNueva = await U.comprimirImagen(archivo.files[0]);
            vista.src = imagenNueva; vista.hidden = false;
          } catch (e) { error.textContent = e.message; }
        });
        entrada = U.h('div', {}, archivo, vista);
      } else if (c.tipo === 'lista') {
        entrada = U.h('input', { id, type: 'text', value: Array.isArray(val) ? val.join(', ') : (val || ''), placeholder: 'Separe con comas' });
      } else {
        entrada = U.h('input', { id, type: 'text', value: val == null ? '' : val });
      }
      campos[c.k] = entrada;
      form.append(U.h('div', { class: 'campo' },
        U.h('label', { for: id }, c.t + (c.requerido ? ' *' : '')), entrada));
    });

    form.append(error);
    form.append(U.h('div', { class: 'botones-form' },
      U.h('button', { type: 'button', class: 'btn btn-claro-oscuro', onclick: () => dlg.close() }, 'Cancelar'),
      U.h('button', { type: 'submit', class: 'btn btn-primario' }, 'Guardar')));

    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const copia = Object.assign({}, fila);
      for (const c of op.columnas.filter(c => !c.noForm)) {
        const e = campos[c.k];
        if (c.tipo === 'imagen') { if (imagenNueva) copia[c.k] = imagenNueva; continue; }
        let v = e.value.trim();
        if (c.tipo === 'numero') v = v === '' ? '' : parseFloat(v);
        if (c.tipo === 'lista') v = v ? v.split(',').map(s => s.trim()).filter(Boolean) : [];
        copia[c.k] = v;
        if (c.requerido && (v === '' || (Array.isArray(v) && !v.length))) {
          error.textContent = 'El campo «' + c.t + '» es obligatorio.'; e.focus(); return;
        }
      }
      const msg = op.validar ? op.validar(copia, esNuevo, fila) : null;
      if (msg) { error.textContent = msg; return; }
      if (esNuevo) filas().push(copia);
      else Object.assign(fila, copia);
      dlg.close();
      Estado.cambiar();
      U.aviso('Cambios guardados', 'ok');
    });

    dlg.append(form);
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }

  render();
  return raiz;
}
