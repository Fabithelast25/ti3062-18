/* panel.js · Panel de resumen: todos los indicadores se calculan desde los datos */
'use strict';

Modulos.registrar({
  id: 'panel',
  titulo: 'Panel de resumen',
  descripcion: 'Indicadores calculados automáticamente desde los datos del proyecto: avance, tareas por estado, controles NIST, pruebas y riesgos residuales.',

  render(cont) {
    const d = Estado.datos;
    const tareas = d.tareas, controles = d.controles, pruebas = d.pruebas, riesgos = d.riesgos;

    const avance = Calc.avance(tareas);
    const porEstado = U.contar(tareas, 'estado');
    const implementados = controles.filter(c => c.estado === 'Implementado').length;
    const parciales = controles.filter(c => c.estado === 'Parcial').length;
    const aprobadas = pruebas.filter(p => p.estado === 'Aprobada').length;
    const fallidas = pruebas.filter(p => p.estado === 'Fallida').length;
    const pendientesP = pruebas.length - aprobadas - fallidas;
    const impacto = U.contar(riesgos, 'impacto');
    const rf = d.requerimientos.filter(r => String(r.id).startsWith('RF')).length;
    const rnf = d.requerimientos.filter(r => String(r.id).startsWith('RNF')).length;
    const conImagen = d.evidencias.filter(e => e.imagen).length;

    let diasEntrega = '';
    if (d.meta.fechaEntrega) {
      const n = U.dias(d.meta.fechaEntrega) - U.dias(U.hoy());
      diasEntrega = n > 0 ? n + ' día(s) para la entrega' : (n === 0 ? 'La entrega es hoy' : 'Plazo vencido hace ' + (-n) + ' día(s)');
    }

    const tarjeta = (num, rot, sub, clase) => U.h('div', { class: 'tarjeta ' + (clase || '') },
      U.h('div', { class: 'num' }, num), U.h('div', { class: 'rot' }, rot), sub ? U.h('div', { class: 'sub' }, sub) : null);

    cont.append(
      U.h('div', { class: 'rejilla' },
        tarjeta(avance + ' %', 'Avance del proyecto', tareas.length + ' tareas · ' + diasEntrega, avance >= 90 ? 'ok' : 'alerta'),
        tarjeta(implementados + ' / ' + controles.length, 'Controles NIST implementados', parciales + ' parcial(es)', 'ok'),
        tarjeta(aprobadas + ' / ' + pruebas.length, 'Pruebas aprobadas', fallidas + ' fallida(s) · ' + pendientesP + ' pendiente(s)', fallidas ? 'error' : 'ok'),
        tarjeta(String(riesgos.length), 'Riesgos residuales', 'Alto: ' + (impacto['Alto'] || 0) + ' · Medio: ' + (impacto['Medio'] || 0) + ' · Bajo: ' + (impacto['Bajo'] || 0), riesgos.length ? 'alerta' : ''),
        tarjeta(String(d.hallazgos.length), 'Hallazgos registrados', d.hallazgos.filter(h => h.estado === 'Corregido' || h.estado === 'Cerrado').length + ' corregido(s) o cerrado(s)'),
        tarjeta(String(d.requerimientos.length), 'Requerimientos', rf + ' funcionales · ' + rnf + ' no funcionales'),
        tarjeta(conImagen + ' / ' + d.evidencias.length, 'Evidencias con imagen', 'Bitácora: ' + d.bitacora.length + ' registros')
      )
    );

    const barra = (rotulo, n, total, clase, etiqueta) => U.h('div', { class: 'fila-barra' },
      U.h('span', {}, rotulo),
      U.h('div', { class: 'pista' }, (() => { const r = U.h('div', { class: 'relleno ' + (clase || '') }); r.style.width = U.porcentaje(n, total) + '%'; return r; })()),
      U.h('span', {}, etiqueta || (n + ' (' + U.porcentaje(n, total) + '%)')));

    const panelEstado = U.h('div', { class: 'panel' },
      U.h('h3', {}, 'Tareas por estado'),
      barra('Completada', porEstado['Completada'] || 0, tareas.length, 'ok'),
      barra('En curso', porEstado['En curso'] || 0, tareas.length, 'alerta'),
      barra('Pendiente', porEstado['Pendiente'] || 0, tareas.length, 'gris'));

    const porRol = U.contar(tareas, 'rol');
    const panelRol = U.h('div', { class: 'panel' },
      U.h('h3', {}, 'Tareas por rol responsable'),
      ['Administración', 'Desarrollo', 'Auditoría'].map(r => barra(r, porRol[r] || 0, tareas.length)));

    const capas = ['Identidad', 'Red', 'Aplicación', 'Proveedor'];
    const panelCapas = U.h('div', { class: 'panel' },
      U.h('h3', {}, 'Controles NIST implementados por capa'),
      capas.map(c => {
        const delaCapa = controles.filter(x => x.capa === c);
        return barra(c, delaCapa.filter(x => x.estado === 'Implementado').length, delaCapa.length, 'ok');
      }));

    const panelHitos = U.h('div', { class: 'panel' },
      U.h('h3', {}, 'Avance por hito'),
      d.hitos.length ? d.hitos.map(h => barra(h.id + ' · ' + h.nombre, Calc.avanceHito(h.id, tareas), 100, '', Calc.avanceHito(h.id, tareas) + ' %')) : U.h('p', { class: 'vacio' }, 'Sin hitos registrados.'));

    cont.append(U.h('div', { class: 'dos-col' }, panelEstado, panelRol, panelCapas, panelHitos));
  }
});
