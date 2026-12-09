/* nist.js · Controles NIST SP 800-53 Rev. 5 aplicables a la solución */
'use strict';

const CAPAS = ['Identidad', 'Red', 'Aplicación', 'Proveedor'];
const ESTADOS_CONTROL = ['Implementado', 'Parcial', 'Pendiente'];

Modulos.registrar({
  id: 'nist',
  titulo: 'Controles NIST',
  descripcion: 'Controles NIST SP 800-53 Rev. 5 aplicables, identificados por código, con el riesgo que mitigan, su punto de aplicación, la capa y el requerimiento asociado.',

  render(cont) {
    const d = Estado.datos;

    /* requerimientos sin ningún control: alerta calculada */
    const usados = new Set();
    d.controles.forEach(c => (Array.isArray(c.requerimiento) ? c.requerimiento : [c.requerimiento]).forEach(r => usados.add(String(r).trim())));
    const sinControl = d.requerimientos.filter(r => !usados.has(r.id));

    cont.append(U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Cobertura por capas'),
      U.h('div', { class: 'rejilla' }, CAPAS.map(capa => {
        const lista = d.controles.filter(c => c.capa === capa);
        const ok = lista.filter(c => c.estado === 'Implementado').length;
        return U.h('div', { class: 'tarjeta' },
          U.h('div', { class: 'num' }, ok + ' / ' + lista.length), U.h('div', { class: 'rot' }, 'Capa ' + capa),
          U.h('div', { class: 'sub' }, lista.map(c => c.codigo).join(', ') || 'Sin controles'));
      })),
      sinControl.length
        ? U.h('p', { class: 'ayuda' }, 'Requerimientos sin control NIST asociado: ' + sinControl.map(r => r.id).join(', '))
        : U.h('p', { class: 'ayuda' }, 'Todos los requerimientos tienen al menos un control NIST asociado.')));

    cont.append(crearTabla({
      titulo: 'Controles NIST seleccionados',
      ruta: 'controles',
      ordenar: Calc.ordenCodigo,
      nuevo: () => ({ codigo: '', nombre: '', riesgo: '', aplicacion: '', capa: 'Red', requerimiento: [], estado: 'Implementado' }),
      columnas: [
        { k: 'codigo', t: 'Código', requerido: true },
        { k: 'nombre', t: 'Control', requerido: true },
        { k: 'riesgo', t: 'Riesgo mitigado', tipo: 'area', filas: 2 },
        { k: 'aplicacion', t: 'Punto de aplicación', tipo: 'area', filas: 2 },
        { k: 'capa', t: 'Capa', tipo: 'select', opciones: CAPAS },
        { k: 'requerimiento', t: 'Requerimientos', tipo: 'lista' },
        { k: 'estado', t: 'Estado', tipo: 'select', opciones: ESTADOS_CONTROL, badge: true }
      ],
      validar: (f, esNuevo, original) => {
        if (!/^[A-Z]{2}-\d{1,2}(\(\d{1,2}\))?$/.test(f.codigo)) return 'El código debe tener la forma AC-6 o IA-2(1).';
        if ((esNuevo || f.codigo !== original.codigo) && d.controles.some(c => c.codigo === f.codigo)) return 'Ese control ya está registrado.';
        return null;
      }
    }));
  }
});
