/* validacion.js · Validación y cierre: pruebas, verificación de controles, hallazgos, CIA, riesgos residuales y Gobierno TI */
'use strict';

const ESTADOS_PRUEBA = ['Aprobada', 'Fallida', 'Pendiente'];
const TIPOS_HALLAZGO = ['Falla', 'Desviación', 'Comportamiento esperado', 'Riesgo'];
const ESTADOS_HALLAZGO = ['Abierto', 'Corregido', 'Aceptado'];
const DIMENSIONES_CIA = ['Confidencialidad', 'Integridad', 'Disponibilidad'];
const IMPACTOS = ['Alto', 'Medio', 'Bajo'];
const DOMINIOS_GOB = ['Identidad', 'Acceso', 'Monitoreo', 'Continuidad y respaldo'];

Modulos.registrar({
  id: 'validacion',
  titulo: 'Validación y cierre',
  descripcion: 'Pruebas ejecutadas, verificación de controles, hallazgos, análisis CIA, riesgos residuales con su acción de mejora, y coherencia con Gobierno TI.',

  render(cont) {
    const d = Estado.datos;

    cont.append(crearTabla({
      titulo: 'Pruebas',
      ayuda: 'Cada prueba registra ID, objetivo, comando ejecutado, resultado esperado, resultado obtenido, captura (ID de evidencia) y control NIST.',
      ruta: 'pruebas',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.pruebas, 'P', 1), objetivo: '', comando: '', esperado: '', obtenido: '', estado: 'Pendiente', evidencias: [], control: [] }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'objetivo', t: 'Objetivo', tipo: 'area', filas: 2, requerido: true },
        { k: 'comando', t: 'Comando ejecutado', tipo: 'area', filas: 3, requerido: true },
        { k: 'esperado', t: 'Resultado esperado', tipo: 'area', filas: 2, requerido: true },
        { k: 'obtenido', t: 'Resultado obtenido', tipo: 'area', filas: 3 },
        { k: 'estado', t: 'Estado', tipo: 'select', opciones: ESTADOS_PRUEBA, badge: true },
        { k: 'evidencias', t: 'Capturas (ID)', tipo: 'lista' },
        { k: 'control', t: 'Controles NIST', tipo: 'lista' }
      ],
      validar: (f, esNuevo, original) => ((esNuevo || f.id !== original.id) && d.pruebas.some(p => p.id === f.id)) ? 'Ya existe esa prueba.' : null
    }));

    /* verificación de controles: calculada, no se edita */
    const caja = U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Verificación de controles'),
      U.h('p', { class: 'ayuda' }, 'Se calcula sola: un control queda verificado cuando al menos una prueba aprobada lo cita.'));
    const filas = d.controles.slice().sort(Calc.ordenCodigo).map(c => {
      const ps = Calc.pruebasDeControl(c.codigo, d.pruebas);
      const ok = ps.some(p => p.estado === 'Aprobada');
      return U.h('tr', {},
        U.h('td', {}, c.codigo), U.h('td', {}, c.nombre),
        U.h('td', {}, U.h('span', { class: 'etq etq-' + slug(c.estado) }, c.estado)),
        U.h('td', {}, ps.map(p => p.id).join(', ') || '—'),
        U.h('td', {}, ps.length ? U.h('span', { class: 'etq ' + (ok ? 'etq-aprobada' : 'etq-pendiente') }, ok ? 'Verificado por prueba' : 'Prueba no aprobada') : U.h('span', { class: 'etq etq-pendiente' }, 'Verificado por configuración')));
    });
    caja.append(U.h('div', { class: 'envoltorio-tabla' }, U.h('table', { class: 'tabla' },
      U.h('thead', {}, U.h('tr', {}, ['Código', 'Control', 'Estado', 'Pruebas', 'Verificación'].map(t => U.h('th', {}, t)))),
      U.h('tbody', {}, filas))));
    cont.append(caja);

    cont.append(crearTabla({
      titulo: 'Hallazgos',
      ayuda: 'Clasificados como falla, desviación, comportamiento esperado o riesgo, y vinculados a un RF/RNF y a un control NIST.',
      ruta: 'hallazgos',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.hallazgos, 'H-', 2), tipo: 'Desviación', descripcion: '', requerimiento: '', control: '', correccion: '', estado: 'Abierto' }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'tipo', t: 'Clasificación', tipo: 'select', opciones: TIPOS_HALLAZGO },
        { k: 'descripcion', t: 'Hallazgo', tipo: 'area', requerido: true },
        { k: 'requerimiento', t: 'RF / RNF', requerido: true },
        { k: 'control', t: 'Control NIST', requerido: true },
        { k: 'correccion', t: 'Corrección o mejora', tipo: 'area', filas: 3 },
        { k: 'estado', t: 'Estado', tipo: 'select', opciones: ESTADOS_HALLAZGO, badge: true }
      ],
      validar: (f, esNuevo, original) => ((esNuevo || f.id !== original.id) && d.hallazgos.some(h => h.id === f.id)) ? 'Ya existe ese hallazgo.' : null
    }));

    cont.append(crearTabla({
      titulo: 'Análisis CIA',
      ruta: 'cia',
      nuevo: () => ({ dimension: 'Confidencialidad', controles: [], descripcion: '' }),
      columnas: [
        { k: 'dimension', t: 'Dimensión', tipo: 'select', opciones: DIMENSIONES_CIA },
        { k: 'controles', t: 'Controles que la protegen', tipo: 'lista', requerido: true },
        { k: 'descripcion', t: 'Cómo la protegen', tipo: 'area', filas: 4, requerido: true }
      ]
    }));

    cont.append(crearTabla({
      titulo: 'Riesgos residuales y acciones de mejora',
      ayuda: 'Todo riesgo residual lleva su impacto, la acción de mejora, el control NIST de esa mejora y el dominio de Gobierno TI.',
      ruta: 'riesgos',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.riesgos, 'R-', 2), riesgo: '', impacto: 'Medio', mejora: '', controlMejora: '', gobierno: 'Acceso' }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'riesgo', t: 'Riesgo residual', tipo: 'area', requerido: true },
        { k: 'impacto', t: 'Impacto', tipo: 'select', opciones: IMPACTOS, badge: true },
        { k: 'mejora', t: 'Acción de mejora', tipo: 'area', requerido: true },
        { k: 'controlMejora', t: 'Control NIST', requerido: true },
        { k: 'gobierno', t: 'Dominio Gobierno TI', tipo: 'select', opciones: DOMINIOS_GOB }
      ],
      validar: (f, esNuevo, original) => ((esNuevo || f.id !== original.id) && d.riesgos.some(r => r.id === f.id)) ? 'Ya existe ese riesgo.' : null
    }));

    cont.append(crearTabla({
      titulo: 'Coherencia con Gobierno TI',
      ayuda: 'Un registro por dominio: identidad, acceso, monitoreo, y continuidad y respaldo.',
      ruta: 'gobiernoTI',
      nuevo: () => ({ dominio: 'Identidad', coherencia: '' }),
      columnas: [
        { k: 'dominio', t: 'Dominio', tipo: 'select', opciones: DOMINIOS_GOB },
        { k: 'coherencia', t: 'Cómo la solución es coherente', tipo: 'area', filas: 4, requerido: true }
      ]
    }));
  }
});
