/* bitacora.js · Bitácora de implementación (por fecha, con responsable y evidencia) y evidencias con imagen */
'use strict';

Modulos.registrar({
  id: 'bitacora',
  titulo: 'Bitácora y evidencias',
  descripcion: 'Registro por fecha de cada configuración realizada, con su responsable y evidencia adjunta. Cada evidencia tiene título, descripción y la tarea o control al que corresponde.',

  render(cont) {
    const d = Estado.datos;
    const idsTareas = () => [''].concat(d.tareas.map(t => t.id));

    cont.append(crearTabla({
      titulo: 'Bitácora de implementación',
      ruta: 'bitacora',
      ordenar: (a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.bitacora, 'B-', 2), fecha: U.hoy(), tarea: '', configuracion: '', responsable: d.meta.nombreCorto || d.meta.estudiante || '', rol: 'Administración', evidencias: [] }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'fecha', t: 'Fecha', tipo: 'fecha', requerido: true },
        { k: 'tarea', t: 'Tarea', tipo: 'select', opciones: idsTareas },
        { k: 'configuracion', t: 'Configuración realizada', tipo: 'area', filas: 4, requerido: true },
        { k: 'responsable', t: 'Responsable', requerido: true },
        { k: 'rol', t: 'Rol', tipo: 'select', opciones: ROLES },
        { k: 'evidencias', t: 'Evidencias', tipo: 'lista' }
      ],
      validar: (f, esNuevo, original) => ((esNuevo || f.id !== original.id) && d.bitacora.some(b => b.id === f.id)) ? 'Ya existe ese ID.' : null
    }));

    const selector = U.h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    selector.addEventListener('change', async () => {
      const archivos = Array.from(selector.files).sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));
      for (const a of archivos) {
        try {
          const imagen = await U.comprimirImagen(a);
          d.evidencias.push({ id: U.siguienteId(d.evidencias, 'E', 2), titulo: a.name.replace(/\.[^.]+$/, ''), descripcion: '', tarea: '', control: [], host: '', imagen });
        } catch (e) { U.aviso(a.name + ': ' + e.message, 'error'); }
      }
      selector.value = '';
      Estado.cambiar();
      U.aviso(archivos.length + ' imagen(es) agregada(s): complete título, descripción, tarea y control');
    });
    cont.append(selector);

    cont.append(crearTabla({
      titulo: 'Evidencias',
      ayuda: 'Sin llaves privadas, secretos MFA, códigos QR ni códigos de emergencia. Las IP públicas pueden ocultarse parcialmente.',
      ruta: 'evidencias',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      acciones: [{ texto: 'Agregar varias imágenes', onclick: () => selector.click() }],
      nuevo: () => ({ id: U.siguienteId(d.evidencias, 'E', 2), titulo: '', descripcion: '', tarea: '', control: [], host: '', imagen: '' }),
      columnas: [
        { k: 'id', t: 'ID', requerido: true },
        { k: 'imagen', t: 'Imagen', tipo: 'imagen' },
        { k: 'titulo', t: 'Título', requerido: true },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 3, requerido: true },
        { k: 'host', t: 'Host o consola', placeholder: 'web-18, bd-18, PC, consola AWS' },
        { k: 'tarea', t: 'Tarea asociada', tipo: 'select', opciones: idsTareas },
        { k: 'control', t: 'Controles NIST', tipo: 'lista' }
      ],
      validar: (f, esNuevo, original) => {
        if ((esNuevo || f.id !== original.id) && d.evidencias.some(e => e.id === f.id)) return 'Ya existe una evidencia con ese ID.';
        if (!f.tarea && !(f.control && f.control.length)) return 'Indique la tarea o al menos un control NIST al que corresponde.';
        return null;
      }
    }));
  }
});
