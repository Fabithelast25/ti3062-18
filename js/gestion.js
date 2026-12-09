/* gestion.js · Gestión y planificación: hitos, tareas (responsable, fechas, dependencia, estado, rol) y cronograma */
'use strict';

const ROLES = ['Administración', 'Desarrollo', 'Auditoría'];
const ESTADOS_TAREA = ['Pendiente', 'En curso', 'Completada'];

Modulos.registrar({
  id: 'gestion',
  titulo: 'Gestión y planificación',
  descripcion: 'Hitos y tareas que cubren todo el proyecto. Cada tarea tiene responsable, rol (administración, desarrollo o auditoría), fechas, dependencia y estado.',

  render(cont) {
    const d = Estado.datos;

    cont.append(crearTabla({
      titulo: 'Hitos',
      ruta: 'hitos',
      nuevo: () => ({ id: U.siguienteId(d.hitos, 'H', 1), nombre: '', fecha: '', descripcion: '' }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'nombre', t: 'Hito', requerido: true },
        { k: 'fecha', t: 'Fecha objetivo', tipo: 'fecha' },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 3 },
        { k: 'avance', t: 'Avance', noForm: true, fmt: (v, f) => Calc.avanceHito(f.id, d.tareas) + ' %' }
      ],
      validar: (f, esNuevo) => (esNuevo && d.hitos.some(h => h.id === f.id)) ? 'Ya existe un hito con ese ID.' : null
    }));

    const idsTareas = () => [''].concat(d.tareas.map(t => t.id));
    cont.append(crearTabla({
      titulo: 'Tareas',
      ayuda: 'La dependencia indica qué tarea debe terminar antes. El rol responsable es obligatorio.',
      ruta: 'tareas',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.tareas, 'T-', 2), hito: (d.hitos[0] || {}).id || '', nombre: '', responsable: d.meta.nombreCorto || d.meta.estudiante || '', rol: 'Administración', inicio: U.hoy(), fin: U.hoy(), dependencia: '', estado: 'Pendiente' }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'hito', t: 'Hito', tipo: 'select', opciones: () => [''].concat(d.hitos.map(h => h.id)) },
        { k: 'nombre', t: 'Tarea', tipo: 'area', filas: 2, requerido: true },
        { k: 'responsable', t: 'Responsable', requerido: true },
        { k: 'rol', t: 'Rol', tipo: 'select', opciones: ROLES, requerido: true },
        { k: 'inicio', t: 'Inicio', tipo: 'fecha', requerido: true },
        { k: 'fin', t: 'Término', tipo: 'fecha', requerido: true },
        { k: 'dependencia', t: 'Depende de', tipo: 'select', opciones: idsTareas },
        { k: 'estado', t: 'Estado', tipo: 'select', opciones: ESTADOS_TAREA, badge: true }
      ],
      validar: (f, esNuevo, original) => {
        if (esNuevo && d.tareas.some(t => t.id === f.id)) return 'Ya existe una tarea con ese ID.';
        if (!esNuevo && f.id !== original.id && d.tareas.some(t => t.id === f.id)) return 'Ya existe una tarea con ese ID.';
        if (f.fin < f.inicio) return 'La fecha de término no puede ser anterior a la de inicio.';
        if (f.dependencia === f.id) return 'Una tarea no puede depender de sí misma.';
        /* detectar ciclos: seguir la cadena de dependencias */
        let sig = f.dependencia, saltos = 0;
        while (sig && saltos++ < 200) {
          if (sig === f.id) return 'La dependencia genera un ciclo.';
          const t = d.tareas.find(x => x.id === sig);
          sig = t ? t.dependencia : '';
        }
        return null;
      }
    }));

    cont.append(cronograma(d));
  }
});

function cronograma(d) {
  const caja = U.h('section', { class: 'panel' }, U.h('h2', {}, 'Cronograma'));
  const tareas = d.tareas.filter(t => t.inicio && t.fin).sort((a, b) => a.inicio.localeCompare(b.inicio) || String(a.id).localeCompare(String(b.id), 'es', { numeric: true }));
  if (!tareas.length) { caja.append(U.h('p', { class: 'vacio' }, 'Sin tareas con fechas.')); return caja; }
  const min = Math.min(...tareas.map(t => U.dias(t.inicio)));
  const max = Math.max(...tareas.map(t => U.dias(t.fin)));
  const span = max - min + 1;
  caja.append(U.h('p', { class: 'ayuda' }, 'Del ' + U.fechaCL(tareas.reduce((a, t) => t.inicio < a ? t.inicio : a, tareas[0].inicio)) + ' al ' + U.fechaCL(tareas.reduce((a, t) => t.fin > a ? t.fin : a, tareas[0].fin)) + ' · el color indica el rol responsable.'));
  caja.append(U.h('div', { class: 'leyenda' },
    ROLES.map(r => U.h('span', {}, (() => { const i = U.h('i'); i.className = 'crono-barra rol-' + slug(r); i.style.position = 'static'; return i; })(), r))));
  const grafico = U.h('div', { class: 'crono' });
  tareas.forEach(t => {
    const barra = U.h('div', { class: 'crono-barra rol-' + slug(t.rol), title: t.id + ' · ' + U.fechaCL(t.inicio) + ' → ' + U.fechaCL(t.fin) + ' · ' + t.estado });
    barra.style.left = ((U.dias(t.inicio) - min) / span * 100) + '%';
    barra.style.width = ((U.dias(t.fin) - U.dias(t.inicio) + 1) / span * 100) + '%';
    grafico.append(U.h('div', { class: 'crono-fila' },
      U.h('span', { class: 'crono-nombre', title: t.nombre }, t.id + ' · ' + t.nombre),
      U.h('div', { class: 'crono-pista' }, barra)));
  });
  caja.append(grafico);
  return caja;
}
