/* documento.js · Documento: verificación de requisitos de la pauta (calculada) y botón que genera el PDF desde los datos */
'use strict';

Modulos.registrar({
  id: 'documento',
  titulo: 'Documento',
  descripcion: 'Genera el documento técnico en PDF a partir de los datos registrados. Antes, revise la lista de verificación: se calcula sola y señala lo que falta.',

  render(cont) {
    const d = Estado.datos;
    const m = d.meta;
    const llena = v => Array.isArray(v) ? v.length > 0 : (v !== undefined && v !== null && String(v).trim() !== '');

    const chequeos = [];
    const verificar = (titulo, ok, detalle) => chequeos.push({ titulo, ok, detalle });

    verificar('Portada completa (estudiante, lista, URL del sistema y del repositorio)', ['estudiante', 'lista', 'urlSistema', 'urlRepo'].every(k => llena(m[k])), '');
    const tareasOk = d.tareas.filter(t => ['responsable', 'rol', 'inicio', 'fin', 'estado'].every(k => llena(t[k])));
    verificar('Tareas con responsable, rol, fechas y estado', d.tareas.length > 0 && tareasOk.length === d.tareas.length, tareasOk.length + ' de ' + d.tareas.length);
    verificar('Los tres roles (administración, desarrollo, auditoría) tienen tareas', ROLES.every(r => d.tareas.some(t => t.rol === r)), '');
    verificar('Hitos registrados', d.hitos.length > 0, d.hitos.length + ' hitos');
    const p = d.problematica;
    verificar('Contexto, actores, procesos, necesidades, dependencias y limitaciones', llena(p.contexto) && [p.actores, p.procesos, p.necesidades, p.dependencias, p.limitaciones].every(a => a.length), '');
    verificar('Entre 3 y 5 características clave del problema', p.caracteristicas.length >= 3 && p.caracteristicas.length <= 5, p.caracteristicas.length + ' registradas');
    const cats = new Set(d.requerimientos.map(r => r.categoria));
    verificar('Requerimientos RF y RNF (seguridad, disponibilidad y rendimiento)', d.requerimientos.some(r => r.id.startsWith('RF')) && ['Seguridad', 'Disponibilidad', 'Rendimiento'].every(c => cats.has(c)), d.requerimientos.length + ' requerimientos');
    const altOk = d.alternativas.filter(a => llena(a.proveedor) && llena(a.servicio) && llena(a.costo) && llena(a.fuente));
    verificar('Al menos 2 alternativas cloud (incluye AWS) con costo y fuente', altOk.length >= 2 && d.alternativas.some(a => /aws|amazon/i.test(a.proveedor)), altOk.length + ' completas');
    verificar('Selección justificada y zona de disponibilidad justificada', llena(d.seleccion.proveedor) && llena(d.seleccion.justificacion) && llena(d.seleccion.zona) && llena(d.seleccion.justificacionZona), '');
    const ctrlOk = d.controles.filter(c => ['riesgo', 'aplicacion', 'capa', 'requerimiento'].every(k => llena(c[k])));
    verificar('Controles NIST completos (riesgo, punto de aplicación, capa, requerimiento)', d.controles.length > 0 && ctrlOk.length === d.controles.length, ctrlOk.length + ' de ' + d.controles.length);
    verificar('Controles en las 4 capas (identidad, red, aplicación, proveedor)', CAPAS.every(c => d.controles.some(x => x.capa === c)), '');
    const usados = new Set();
    d.controles.forEach(c => (Array.isArray(c.requerimiento) ? c.requerimiento : [c.requerimiento]).forEach(r => usados.add(String(r).trim())));
    const sinCtrl = d.requerimientos.filter(r => !usados.has(r.id));
    verificar('Todo requerimiento está ligado a algún control', d.requerimientos.length > 0 && !sinCtrl.length, sinCtrl.length ? 'Sin control: ' + sinCtrl.map(r => r.id).join(', ') : '');
    const inf = d.infraestructura;
    verificar('Topología, Security Groups, endurecimiento y disponibilidad registrados', [inf.topologia, inf.securityGroups, inf.endurecimiento, inf.disponibilidad].every(a => a.length), '');
    const bitOk = d.bitacora.filter(b => llena(b.fecha) && llena(b.responsable) && llena(b.evidencias));
    verificar('Cada registro de bitácora tiene fecha, responsable y evidencia', d.bitacora.length > 0 && bitOk.length === d.bitacora.length, bitOk.length + ' de ' + d.bitacora.length);
    const evOk = d.evidencias.filter(e => llena(e.titulo) && llena(e.descripcion) && (llena(e.tarea) || llena(e.control)));
    verificar('Cada evidencia tiene título, descripción y tarea o control', d.evidencias.length > 0 && evOk.length === d.evidencias.length, evOk.length + ' de ' + d.evidencias.length);
    const evImg = d.evidencias.filter(e => llena(e.imagen));
    verificar('Todas las evidencias tienen imagen adjunta', d.evidencias.length > 0 && evImg.length === d.evidencias.length, evImg.length + ' de ' + d.evidencias.length);
    const ids = new Set(d.evidencias.map(e => e.id));
    const rotas = [];
    d.bitacora.forEach(b => (b.evidencias || []).forEach(x => { if (!ids.has(x)) rotas.push(x); }));
    d.pruebas.forEach(t => (t.evidencias || []).forEach(x => { if (!ids.has(x)) rotas.push(x); }));
    verificar('Las evidencias citadas en bitácora y pruebas existen', !rotas.length, rotas.length ? 'No existen: ' + Array.from(new Set(rotas)).join(', ') : '');
    const idsP = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'];
    const pruOk = idsP.filter(i => { const t = d.pruebas.find(x => x.id === i); return t && ['objetivo', 'comando', 'esperado', 'obtenido', 'evidencias', 'control'].every(k => llena(t[k])) && t.estado !== 'Pendiente'; });
    verificar('Pruebas P1 a P8 completas y ejecutadas', pruOk.length === 8, pruOk.length + ' de 8');
    const hallOk = d.hallazgos.filter(h => llena(h.requerimiento) && llena(h.control));
    verificar('Hallazgos vinculados a un RF/RNF y a un control NIST', d.hallazgos.length > 0 && hallOk.length === d.hallazgos.length, hallOk.length + ' de ' + d.hallazgos.length);
    verificar('Análisis CIA con las tres dimensiones', DIMENSIONES_CIA.every(x => d.cia.some(c => c.dimension === x)), '');
    const rOk = d.riesgos.filter(r => llena(r.impacto) && llena(r.mejora) && llena(r.controlMejora));
    verificar('Riesgos residuales con impacto, acción de mejora y control NIST', d.riesgos.length > 0 && rOk.length === d.riesgos.length, rOk.length + ' de ' + d.riesgos.length);
    verificar('Gobierno TI: identidad, acceso, monitoreo y continuidad/respaldo', DOMINIOS_GOB.every(x => d.gobiernoTI.some(g => g.dominio === x)), '');

    const cumplidos = chequeos.filter(c => c.ok).length;
    cont.append(U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Generar documento técnico (PDF)'),
      U.h('p', { class: 'ayuda' }, 'El PDF se construye al momento con los datos que hay en pantalla: si cambia un dato y vuelve a generar, el cambio aparece en el documento.'),
      U.h('p', {}, 'Verificación de requisitos: ' + cumplidos + ' de ' + chequeos.length + ' cumplidos.'),
      U.h('button', { type: 'button', class: 'btn btn-primario btn-grande', id: 'btn-pdf', onclick: generarPDF }, 'Generar PDF')));

    cont.append(U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Verificación de requisitos de la pauta'),
      U.h('ul', { class: 'lista-chequeo' }, chequeos.map(c => U.h('li', {},
        U.h('span', { class: c.ok ? 'marca-ok' : 'marca-no' }, c.ok ? '✔' : '✘'),
        U.h('div', {}, c.titulo, c.detalle ? U.h('small', {}, c.detalle) : null))))));

    async function generarPDF() {
      const boton = document.getElementById('btn-pdf');
      boton.disabled = true; boton.textContent = 'Generando…';
      try {
        if (typeof PDFLib === 'undefined') await U.cargarScript('vendor/pdf-lib.min.js');
        if (typeof PDFGen === 'undefined') await U.cargarScript('js/pdf.js');
        const bytes = await PDFGen.generar(Estado.datos);
        U.descargar('documento-tecnico-' + (Estado.datos.meta.lista || 18) + '.pdf', new Blob([bytes], { type: 'application/pdf' }));
        U.aviso('PDF generado desde los datos del sistema');
      } catch (e) {
        U.aviso('No se pudo generar el PDF: ' + e.message, 'error');
        console.error(e);
      }
      boton.disabled = false; boton.textContent = 'Generar PDF';
    }
  }
});
