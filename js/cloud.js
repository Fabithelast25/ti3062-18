/* cloud.js · Análisis cloud y multicloud: alternativas, tabla comparativa y selección justificada */
'use strict';

Modulos.registrar({
  id: 'cloud',
  titulo: 'Análisis cloud y multicloud',
  descripcion: 'Alternativas de proveedores evaluadas (incluye AWS): servicio equivalente, seguridad, disponibilidad, costo mensual estimado con fuente oficial, beneficios, limitaciones y riesgos; selección justificada contra los RF/RNF.',

  render(cont) {
    const d = Estado.datos;

    cont.append(crearTabla({
      titulo: 'Alternativas evaluadas',
      ayuda: 'El costo debe provenir de la calculadora oficial del proveedor: indique la URL en «Fuente» y los supuestos usados.',
      ruta: 'alternativas',
      nuevo: () => ({ proveedor: '', servicio: '', seguridad: '', disponibilidad: '', costo: '', supuestos: '', fuente: '', beneficios: '', limitaciones: '', riesgos: '' }),
      columnas: [
        { k: 'proveedor', t: 'Proveedor', requerido: true },
        { k: 'servicio', t: 'Servicio equivalente', tipo: 'area', filas: 2, requerido: true },
        { k: 'seguridad', t: 'Seguridad', tipo: 'area', filas: 3, noTabla: true },
        { k: 'disponibilidad', t: 'Disponibilidad', tipo: 'area', filas: 3, noTabla: true },
        { k: 'costo', t: 'Costo mensual estimado (USD)', tipo: 'numero', requerido: true },
        { k: 'supuestos', t: 'Supuestos del cálculo', tipo: 'area', filas: 3, noTabla: true },
        { k: 'fuente', t: 'Fuente (calculadora oficial)', requerido: true },
        { k: 'beneficios', t: 'Beneficios', tipo: 'area', filas: 3, noTabla: true },
        { k: 'limitaciones', t: 'Limitaciones', tipo: 'area', filas: 3, noTabla: true },
        { k: 'riesgos', t: 'Riesgos', tipo: 'area', filas: 3, noTabla: true }
      ]
    }));

    /* tabla comparativa generada desde las alternativas (criterios en filas, proveedores en columnas) */
    const caja = U.h('section', { class: 'panel' }, U.h('h2', {}, 'Tabla comparativa'));
    if (!d.alternativas.length) caja.append(U.h('p', { class: 'vacio' }, 'Agregue alternativas para ver la comparación.'));
    else {
      const criterios = [
        ['servicio', 'Servicio equivalente'], ['seguridad', 'Seguridad'], ['disponibilidad', 'Disponibilidad'],
        ['costo', 'Costo mensual estimado (USD)'], ['supuestos', 'Supuestos'], ['fuente', 'Fuente'],
        ['beneficios', 'Beneficios'], ['limitaciones', 'Limitaciones'], ['riesgos', 'Riesgos']
      ];
      caja.append(U.h('div', { class: 'envoltorio-tabla' }, U.h('table', { class: 'tabla comparativa' },
        U.h('thead', {}, U.h('tr', {}, U.h('th', {}, 'Criterio'), d.alternativas.map(a => U.h('th', {}, a.proveedor)))),
        U.h('tbody', {}, criterios.map(([k, t]) => U.h('tr', {}, U.h('td', {}, t),
          d.alternativas.map(a => U.h('td', {}, k === 'costo' && a[k] !== '' && a[k] != null ? 'USD ' + Number(a[k]).toFixed(2) : (a[k] == null ? '' : String(a[k]))))))))));
    }
    cont.append(caja);

    /* selección justificada */
    const s = d.seleccion;
    const campo = (clave, etiqueta, tipo, opciones) => {
      let el;
      if (tipo === 'select') {
        el = U.h('select', { id: 'sel-' + clave }, ['']. concat(opciones).map(o => { const op = U.h('option', { value: o }, o || '— elegir —'); if (o === s[clave]) op.selected = true; return op; }));
      } else if (tipo === 'area') {
        el = U.h('textarea', { id: 'sel-' + clave, rows: 4 }); el.value = s[clave] || '';
      } else {
        el = U.h('input', { id: 'sel-' + clave, type: 'text', value: s[clave] || '' });
      }
      el.addEventListener('change', () => { s[clave] = el.value.trim(); Estado.guardar(); U.aviso('Selección guardada'); });
      return U.h('div', { class: 'campo' }, U.h('label', { for: 'sel-' + clave }, etiqueta), el);
    };
    cont.append(U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Selección y justificación'),
      U.h('p', { class: 'ayuda' }, 'Justifique la elección contra los requerimientos RF/RNF y el modelo de Gobierno TI. Se guarda al salir de cada campo.'),
      campo('proveedor', 'Proveedor seleccionado', 'select', d.alternativas.map(a => a.proveedor)),
      campo('justificacion', 'Justificación frente a los RF/RNF', 'area'),
      campo('zona', 'Zona de disponibilidad utilizada', 'texto'),
      campo('justificacionZona', 'Justificación de la zona de disponibilidad', 'area')));
  }
});
