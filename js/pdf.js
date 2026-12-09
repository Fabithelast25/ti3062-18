/* pdf.js · Generador del documento técnico en PDF.
   Todo el contenido se arma a partir de Estado.datos: no hay texto del proyecto fijo en el código.
   Usa pdf-lib (vendor/pdf-lib.min.js, licencia MIT). */
'use strict';

const PDFGen = {
  async generar(d) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const doc = await PDFDocument.create();
    const fN = await doc.embedFont(StandardFonts.Helvetica);
    const fB = await doc.embedFont(StandardFonts.HelveticaBold);
    const ANCHO = 595.28, ALTO = 841.89, M = 48;
    const AZUL = rgb(0.043, 0.165, 0.357), AZUL_CLARO = rgb(0.91, 0.933, 0.973), GRIS = rgb(0.36, 0.4, 0.47), BORDE = rgb(0.82, 0.86, 0.91);
    const COLORES_ROL = { 'administracion': rgb(0.114, 0.306, 0.62), 'desarrollo': rgb(0.12, 0.54, 0.3), 'auditoria': rgb(0.77, 0.48, 0) };
    const util = ANCHO - 2 * M;
    const paginas = [];
    let page, y;

    /* ---------- utilidades de texto ---------- */
    const MAPA = { '→': '->', '←': '<-', '≥': '>=', '≤': '<=', '…': '...', '–': '-', '—': '-', '•': '-', '‘': "'", '’': "'", '“': '"', '”': '"', '✓': 'OK', ' ': ' ', '→': '->' };
    const limpiar = s => {
      let t = String(s == null ? '' : s);
      t = t.replace(/[→←≥≤…–—•‘’“”✓ ]/g, c => MAPA[c]);
      let r = '';
      for (const ch of t) {
        const c = ch.codePointAt(0);
        if (ch === '\n') r += ch;
        else if (c === 9) r += '  ';
        else if (c >= 32 && c <= 126) r += ch;
        else if (c >= 160 && c <= 255) r += ch;
        else r += '?';
      }
      return r;
    };

    const lineas = (texto, fuente, size, ancho) => {
      const salida = [];
      limpiar(texto).split('\n').forEach(parrafo => {
        if (!parrafo.trim()) { salida.push(''); return; }
        let linea = '';
        parrafo.split(/\s+/).forEach(palabra => {
          if (!palabra) return;
          let pal = palabra;
          while (fuente.widthOfTextAtSize(pal, size) > ancho) {
            let corte = pal.length - 1;
            while (corte > 1 && fuente.widthOfTextAtSize(pal.slice(0, corte), size) > ancho) corte--;
            if (linea) { salida.push(linea); linea = ''; }
            salida.push(pal.slice(0, corte));
            pal = pal.slice(corte);
          }
          const prueba = linea ? linea + ' ' + pal : pal;
          if (fuente.widthOfTextAtSize(prueba, size) <= ancho) linea = prueba;
          else { salida.push(linea); linea = pal; }
        });
        salida.push(linea);
      });
      return salida;
    };

    /* ---------- control de página ---------- */
    const nueva = () => { page = doc.addPage([ANCHO, ALTO]); paginas.push(page); y = ALTO - M; };
    const asegurar = h => { if (y - h < M + 14) nueva(); };

    const texto = (t, { size = 10, bold = false, color = rgb(0.11, 0.14, 0.19), sangria = 0, gap = 3, ancho } = {}) => {
      const f = bold ? fB : fN;
      lineas(t, f, size, (ancho || util) - sangria).forEach(l => {
        asegurar(size + gap);
        if (l) page.drawText(l, { x: M + sangria, y: y - size, size, font: f, color });
        y -= size + gap;
      });
    };
    const h1 = t => {
      asegurar(60); y -= 10;
      texto(t, { size: 16, bold: true, color: AZUL, gap: 4 });
      page.drawLine({ start: { x: M, y: y + 1 }, end: { x: ANCHO - M, y: y + 1 }, thickness: 1.2, color: AZUL });
      y -= 8;
    };
    const h2 = t => { asegurar(34); y -= 6; texto(t, { size: 12, bold: true, color: AZUL, gap: 3 }); y -= 2; };
    const parrafo = t => { texto(t, { size: 10, gap: 3 }); y -= 3; };
    const vacio = t => texto(t || 'Sin registros.', { size: 9, color: GRIS });

    /* tabla con columnas relativas (suman 1) y saltos de página */
    const tabla = (cabecera, filas, rel, { size = 8 } = {}) => {
      if (!filas.length) { vacio(); y -= 4; return; }
      const sumaRel = rel.reduce((a, b) => a + b, 0);
      const anchos = rel.map(r => (r / sumaRel) * util);
      const interlinea = size + 2.2, relleno = 4;
      const dibujarFila = (celdas, esCab) => {
        const f = esCab ? fB : fN;
        let ls = celdas.map((c, i) => lineas(c, f, size, anchos[i] - 2 * relleno));
        const maxPag = Math.floor((ALTO - 2 * M - 30) / interlinea) - 1;
        ls = ls.map(l => l.length > maxPag ? l.slice(0, maxPag - 1).concat(['...']) : l);
        const alto = Math.max(...ls.map(l => l.length)) * interlinea + 2 * relleno - 1;
        if (y - alto < M + 14) { nueva(); if (!esCab) dibujarFila(cabecera, true); }
        let x = M;
        ls.forEach((l, i) => {
          page.drawRectangle({ x, y: y - alto, width: anchos[i], height: alto, borderColor: BORDE, borderWidth: 0.6, color: esCab ? AZUL_CLARO : rgb(1, 1, 1) });
          l.forEach((linea, k) => { if (linea) page.drawText(linea, { x: x + relleno, y: y - relleno - size - k * interlinea + 1.5, size, font: f, color: esCab ? AZUL : rgb(0.11, 0.14, 0.19) }); });
          x += anchos[i];
        });
        y -= alto;
      };
      dibujarFila(cabecera, true);
      filas.forEach(fila => dibujarFila(fila.map(c => (c == null ? '' : String(c))), false));
      y -= 8;
    };

    const fecha = U.fechaCL;
    const lista = v => Array.isArray(v) ? v.join(', ') : (v || '');
    const por = (arr, f) => arr.slice().sort(f);
    const porId = (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true });

    const imagenDe = async dataUrl => {
      const m = /^data:image\/(png|jpeg|jpg);base64,(.+)$/.exec(dataUrl || '');
      if (!m) return null;
      const bin = atob(m[2]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return m[1] === 'png' ? doc.embedPng(bytes) : doc.embedJpg(bytes);
    };

    /* ===================== 0. PORTADA ===================== */
    const meta = d.meta;
    nueva();
    page.drawRectangle({ x: 0, y: ALTO - 210, width: ANCHO, height: 210, color: AZUL });
    page.drawText(limpiar(meta.asignatura || 'Proyecto Integrador Cloud'), { x: M, y: ALTO - 80, size: 13, font: fN, color: rgb(0.85, 0.9, 1) });
    lineas(meta.titulo || 'Documento técnico', fB, 26, util).forEach((l, i) => page.drawText(l, { x: M, y: ALTO - 125 - i * 32, size: 26, font: fB, color: rgb(1, 1, 1) }));
    y = ALTO - 260;
    const dato = (rot, val) => { asegurar(30); texto(rot, { size: 9, color: GRIS, gap: 1 }); texto(val || '(sin dato)', { size: 13, bold: true, gap: 8 }); };
    dato('Estudiante', meta.estudiante);
    dato('Número de lista', String(meta.lista || ''));
    dato('Carrera y sección', [meta.carrera, meta.seccion].filter(Boolean).join(' · '));
    dato('Institución', meta.institucion);
    const ahora = new Date();
    const z = n => String(n).padStart(2, '0');
    dato('Fecha de generación', z(ahora.getDate()) + '-' + z(ahora.getMonth() + 1) + '-' + ahora.getFullYear() + ' ' + z(ahora.getHours()) + ':' + z(ahora.getMinutes()));
    dato('URL del sistema', meta.urlSistema);
    dato('URL del repositorio', meta.urlRepo);
    y -= 10;
    texto('Documento generado automáticamente por el sistema de gestión a partir de los datos registrados.', { size: 9, color: GRIS });

    /* ===================== 1. PLANIFICACIÓN Y GESTIÓN ===================== */
    nueva();
    h1('1. Planificación y gestión');
    parrafo('Avance global del proyecto: ' + Calc.avance(d.tareas) + ' % (' + d.tareas.filter(t => t.estado === 'Completada').length + ' de ' + d.tareas.length + ' tareas completadas).');
    h2('1.1 Hitos');
    tabla(['ID', 'Hito', 'Fecha objetivo', 'Avance', 'Descripción'],
      por(d.hitos, porId).map(h => [h.id, h.nombre, fecha(h.fecha), Calc.avanceHito(h.id, d.tareas) + ' %', h.descripcion]), [0.07, 0.25, 0.14, 0.09, 0.45]);
    h2('1.2 Tareas por rol');
    ['Administración', 'Desarrollo', 'Auditoría'].forEach(rol => {
      const ts = por(d.tareas.filter(t => t.rol === rol), porId);
      texto('Rol: ' + rol + ' (' + ts.length + ' tareas)', { size: 10, bold: true, gap: 3 });
      tabla(['ID', 'Tarea', 'Responsable', 'Inicio', 'Término', 'Depende de', 'Estado'],
        ts.map(t => [t.id, t.nombre, t.responsable, fecha(t.inicio), fecha(t.fin), t.dependencia || '-', t.estado]), [0.07, 0.36, 0.14, 0.11, 0.11, 0.09, 0.12]);
    });
    h2('1.3 Cronograma');
    const conFechas = d.tareas.filter(t => t.inicio && t.fin).sort((a, b) => a.inicio.localeCompare(b.inicio) || porId(a, b));
    if (conFechas.length) {
      const min = Math.min(...conFechas.map(t => U.dias(t.inicio))), max = Math.max(...conFechas.map(t => U.dias(t.fin))), span = max - min + 1;
      const xBarra = M + 200, anchoBarra = util - 200;
      texto('Del ' + fecha(conFechas.reduce((a, t) => t.inicio < a ? t.inicio : a, conFechas[0].inicio)) + ' al ' + fecha(conFechas.reduce((a, t) => t.fin > a ? t.fin : a, conFechas[0].fin)) + '. Color por rol: azul = administración, verde = desarrollo, naranja = auditoría.', { size: 8, color: GRIS });
      y -= 3;
      conFechas.forEach(t => {
        asegurar(13);
        const nombre = lineas(t.id + ' ' + t.nombre, fN, 7.5, 195)[0] || '';
        page.drawText(nombre, { x: M, y: y - 8, size: 7.5, font: fN, color: rgb(0.11, 0.14, 0.19) });
        page.drawRectangle({ x: xBarra, y: y - 10, width: anchoBarra, height: 9, color: rgb(0.93, 0.95, 0.98) });
        page.drawRectangle({ x: xBarra + (U.dias(t.inicio) - min) / span * anchoBarra, y: y - 10, width: Math.max(3, (U.dias(t.fin) - U.dias(t.inicio) + 1) / span * anchoBarra), height: 9, color: COLORES_ROL[slug(t.rol)] || AZUL });
        y -= 13;
      });
      y -= 8;
    } else vacio('Sin tareas con fechas.');

    /* ===================== 2. PROBLEMÁTICA Y REQUERIMIENTOS ===================== */
    nueva();
    h1('2. Problemática, características clave, requerimientos, dependencias y limitaciones');
    const p = d.problematica;
    h2('2.1 Contexto'); parrafo(p.contexto || 'Sin contexto registrado.');
    h2('2.2 Actores'); tabla(['Actor', 'Rol en el proceso', 'Interés / impacto'], p.actores.map(a => [a.nombre, a.rol, a.interes]), [0.25, 0.37, 0.38]);
    h2('2.3 Procesos afectados'); tabla(['Proceso', 'Descripción', 'Impacto'], p.procesos.map(a => [a.nombre, a.descripcion, a.impacto]), [0.25, 0.37, 0.38]);
    h2('2.4 Necesidades críticas'); tabla(['Necesidad', 'Detalle'], p.necesidades.map(a => [a.nombre, a.descripcion]), [0.3, 0.7]);
    h2('2.5 Características clave'); tabla(['Característica', 'Descripción', 'Decisión de diseño'], p.caracteristicas.map(a => [a.nombre, a.descripcion, a.diseno]), [0.25, 0.37, 0.38]);
    h2('2.6 Requerimientos funcionales y no funcionales');
    tabla(['ID', 'Tipo', 'Categoría', 'Requerimiento', 'Controles NIST'], por(d.requerimientos, porId).map(r => [r.id, r.tipo, r.categoria, r.descripcion, lista(r.control)]), [0.08, 0.12, 0.13, 0.52, 0.15]);
    h2('2.7 Dependencias'); tabla(['Dependencia', 'Descripción', 'Impacto en la arquitectura'], p.dependencias.map(a => [a.nombre, a.descripcion, a.impacto]), [0.25, 0.37, 0.38]);
    h2('2.8 Limitaciones'); tabla(['Limitación', 'Descripción', 'Impacto en la arquitectura'], p.limitaciones.map(a => [a.nombre, a.descripcion, a.impacto]), [0.25, 0.37, 0.38]);

    /* ===================== 3. ALTERNATIVAS CLOUD ===================== */
    nueva();
    h1('3. Alternativas cloud, tabla comparativa y justificación de la selección');
    h2('3.1 Tabla comparativa');
    tabla(['Criterio'].concat(d.alternativas.map(a => a.proveedor)),
      [['servicio', 'Servicio equivalente'], ['seguridad', 'Seguridad'], ['disponibilidad', 'Disponibilidad'], ['costo', 'Costo mensual estimado'], ['supuestos', 'Supuestos del cálculo'], ['fuente', 'Fuente'], ['beneficios', 'Beneficios'], ['limitaciones', 'Limitaciones'], ['riesgos', 'Riesgos']]
        .map(([k, t]) => [t].concat(d.alternativas.map(a => k === 'costo' && a[k] !== '' && a[k] != null ? 'USD ' + Number(a[k]).toFixed(2).replace('.', ',') : a[k]))),
      [0.16].concat(d.alternativas.map(() => 0.84 / Math.max(1, d.alternativas.length))), { size: 7.5 });
    h2('3.2 Selección y justificación');
    parrafo('Proveedor seleccionado: ' + (d.seleccion.proveedor || '(sin definir)'));
    parrafo(d.seleccion.justificacion || '');
    h2('3.3 Zona de disponibilidad');
    parrafo('Zona: ' + (d.seleccion.zona || '(sin definir)'));
    parrafo(d.seleccion.justificacionZona || '');

    /* ===================== 4. CONTROLES NIST ===================== */
    nueva();
    h1('4. Controles NIST SP 800-53 Rev. 5');
    h2('4.1 Controles seleccionados');
    tabla(['Código', 'Control', 'Riesgo mitigado', 'Punto de aplicación', 'Capa', 'Req.', 'Estado'],
      d.controles.slice().sort(Calc.ordenCodigo).map(c => [c.codigo, c.nombre, c.riesgo, c.aplicacion, c.capa, lista(c.requerimiento), c.estado]), [0.095, 0.13, 0.18, 0.22, 0.11, 0.115, 0.15], { size: 7.5 });
    h2('4.2 Integración por capas');
    tabla(['Capa', 'Controles', 'Implementados'], ['Identidad', 'Red', 'Aplicación', 'Proveedor'].map(capa => {
      const l = d.controles.filter(c => c.capa === capa);
      return [capa, l.map(c => c.codigo).join(', '), l.filter(c => c.estado === 'Implementado').length + ' de ' + l.length];
    }), [0.15, 0.65, 0.2]);

    /* ===================== 5. IMPLEMENTACIÓN ===================== */
    nueva();
    h1('5. Implementación');
    const inf = d.infraestructura;
    h2('5.1 Topología y direccionamiento'); tabla(['Componente', 'Valor / configuración', 'Propósito'], inf.topologia.map(a => [a.componente, a.valor, a.proposito]), [0.22, 0.43, 0.35]);
    h2('5.2 Security Groups'); tabla(['Security Group', 'Entrada', 'Origen', 'Justificación'], inf.securityGroups.map(a => [a.sg, a.puerto, a.origen, a.justificacion]), [0.17, 0.17, 0.26, 0.4]);
    h2('5.3 Endurecimiento de sistemas operativos'); tabla(['Área', 'Configuración aplicada', 'Justificación', 'Controles'], inf.endurecimiento.map(a => [a.area, a.configuracion, a.justificacion, lista(a.control)]), [0.15, 0.4, 0.31, 0.14]);
    h2('5.4 Disponibilidad y respaldo'); tabla(['Elemento', 'Detalle y justificación'], inf.disponibilidad.map(a => [a.item, a.detalle]), [0.25, 0.75]);
    h2('5.5 Bitácora de implementación');
    tabla(['ID', 'Fecha', 'Tarea', 'Configuración realizada', 'Responsable', 'Rol', 'Evidencias'],
      d.bitacora.slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || porId(a, b)).map(b => [b.id, fecha(b.fecha), b.tarea, b.configuracion, b.responsable, b.rol, lista(b.evidencias)]), [0.07, 0.11, 0.07, 0.37, 0.14, 0.14, 0.1], { size: 7.5 });
    asegurar(320);
    h2('5.6 Evidencias');
    if (!d.evidencias.length) vacio('Sin evidencias registradas.');
    for (const e of por(d.evidencias, porId)) {
      const img = await imagenDe(e.imagen);
      let w = 0, hh = 0;
      if (img) { const k = Math.min(440 / img.width, 270 / img.height, 1); w = img.width * k; hh = img.height * k; }
      asegurar(70 + hh);
      texto(e.id + ' · ' + e.titulo, { size: 10, bold: true, gap: 2 });
      texto(e.descripcion || '(sin descripción)', { size: 9, gap: 2 });
      texto('Tarea: ' + (e.tarea || '-') + '   Controles: ' + (lista(e.control) || '-') + (e.host ? '   Host: ' + e.host : ''), { size: 8, color: GRIS, gap: 3 });
      if (img) { page.drawImage(img, { x: M, y: y - hh, width: w, height: hh }); y -= hh + 4; }
      y -= 8;
    }

    /* ===================== 6. VALIDACIÓN ===================== */
    nueva();
    h1('6. Validación');
    h2('6.1 Pruebas ejecutadas');
    tabla(['ID', 'Objetivo', 'Comando ejecutado', 'Esperado', 'Obtenido', 'Estado', 'Captura', 'NIST'],
      por(d.pruebas, porId).map(t => [t.id, t.objetivo, t.comando, t.esperado, t.obtenido, t.estado, lista(t.evidencias), lista(t.control)]), [0.05, 0.16, 0.2, 0.15, 0.17, 0.08, 0.1, 0.09], { size: 7 });
    h2('6.2 Verificación de controles');
    tabla(['Control', 'Estado', 'Pruebas', 'Verificación'], d.controles.slice().sort(Calc.ordenCodigo).map(c => {
      const ps = Calc.pruebasDeControl(c.codigo, d.pruebas);
      return [c.codigo + ' ' + c.nombre, c.estado, ps.map(t => t.id).join(', ') || '-', ps.length ? (ps.some(t => t.estado === 'Aprobada') ? 'Verificado por prueba' : 'Prueba no aprobada') : 'Verificado por configuración'];
    }), [0.45, 0.14, 0.14, 0.27]);
    h2('6.3 Hallazgos');
    tabla(['ID', 'Clasificación', 'Hallazgo', 'RF/RNF', 'NIST', 'Corrección o mejora', 'Estado'],
      por(d.hallazgos, porId).map(h => [h.id, h.tipo, h.descripcion, h.requerimiento, h.control, h.correccion, h.estado]), [0.06, 0.15, 0.26, 0.09, 0.08, 0.24, 0.12], { size: 7.5 });
    h2('6.4 Contraste con NIST');
    const ci = d.controles.filter(c => c.estado === 'Implementado').length, cp = d.controles.filter(c => c.estado === 'Parcial').length;
    parrafo(d.controles.length + ' controles seleccionados: ' + ci + ' implementados (' + U.porcentaje(ci, d.controles.length) + ' %), ' + cp + ' parciales y ' + (d.controles.length - ci - cp) + ' pendientes. Pruebas aprobadas: ' + d.pruebas.filter(t => t.estado === 'Aprobada').length + ' de ' + d.pruebas.length + '.');

    /* ===================== 7. EVALUACIÓN FINAL ===================== */
    nueva();
    h1('7. Evaluación final');
    h2('7.1 Análisis CIA');
    tabla(['Dimensión', 'Controles que la protegen', 'Cómo la protegen'], d.cia.map(c => [c.dimension, lista(c.controles), c.descripcion]), [0.16, 0.24, 0.6]);
    h2('7.2 Riesgos residuales y acciones de mejora');
    tabla(['ID', 'Riesgo residual', 'Impacto', 'Acción de mejora', 'NIST', 'Gobierno TI'],
      por(d.riesgos, porId).map(r => [r.id, r.riesgo, r.impacto, r.mejora, r.controlMejora, r.gobierno]), [0.07, 0.3, 0.09, 0.32, 0.09, 0.13], { size: 7.5 });
    h2('7.3 Coherencia con Gobierno TI');
    tabla(['Dominio', 'Coherencia de la solución'], d.gobiernoTI.map(g => [g.dominio, g.coherencia]), [0.2, 0.8]);

    /* ---------- pie de página con numeración ---------- */
    paginas.forEach((pg, i) => {
      if (i === 0) return;
      pg.drawText(limpiar((meta.estudiante || '') + ' · Lista ' + (meta.lista || '') + ' · ' + (meta.asignatura || '')), { x: M, y: 26, size: 7.5, font: fN, color: GRIS });
      const num = 'Página ' + (i + 1) + ' de ' + paginas.length;
      pg.drawText(num, { x: ANCHO - M - fN.widthOfTextAtSize(num, 7.5), y: 26, size: 7.5, font: fN, color: GRIS });
    });

    doc.setTitle(limpiar(meta.titulo || 'Documento técnico'));
    doc.setAuthor(limpiar(meta.estudiante || ''));
    return doc.save();
  }
};
