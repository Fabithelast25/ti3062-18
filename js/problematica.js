/* problematica.js · Problemática y requerimientos: contexto, actores, procesos, necesidades,
   características, requerimientos RF/RNF, dependencias y limitaciones */
'use strict';

const TIPOS_REQ = ['Funcional', 'No funcional'];
const CATEGORIAS_REQ = ['Funcional', 'Seguridad', 'Disponibilidad', 'Rendimiento'];

Modulos.registrar({
  id: 'problematica',
  titulo: 'Problemática y requerimientos',
  descripcion: 'Contexto del caso, actores, procesos afectados, necesidades críticas, características clave y la totalidad de los requerimientos funcionales y no funcionales (RF-XX / RNF-XX).',

  render(cont) {
    const d = Estado.datos;
    const p = d.problematica;

    const area = U.h('textarea', { class: 'grande', 'aria-label': 'Contexto del caso' });
    area.value = p.contexto || '';
    area.addEventListener('change', () => { p.contexto = area.value.trim(); Estado.guardar(); U.aviso('Contexto guardado'); });
    cont.append(U.h('section', { class: 'panel' },
      U.h('h2', {}, 'Contexto'),
      U.h('p', { class: 'ayuda' }, 'Describa la organización, el problema y su impacto. Se guarda al salir del cuadro.'), area));

    cont.append(crearTabla({
      titulo: 'Actores', ruta: 'problematica.actores',
      nuevo: () => ({ nombre: '', rol: '', interes: '' }),
      columnas: [
        { k: 'nombre', t: 'Actor', requerido: true },
        { k: 'rol', t: 'Rol en el proceso', tipo: 'area', filas: 2 },
        { k: 'interes', t: 'Interés / impacto', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Procesos afectados', ruta: 'problematica.procesos',
      nuevo: () => ({ nombre: '', descripcion: '', impacto: '' }),
      columnas: [
        { k: 'nombre', t: 'Proceso', requerido: true },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 2 },
        { k: 'impacto', t: 'Impacto del problema', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Necesidades críticas', ruta: 'problematica.necesidades',
      nuevo: () => ({ nombre: '', descripcion: '' }),
      columnas: [
        { k: 'nombre', t: 'Necesidad', requerido: true },
        { k: 'descripcion', t: 'Detalle', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Características clave del problema', ruta: 'problematica.caracteristicas',
      nuevo: () => ({ nombre: '', descripcion: '', diseno: '' }),
      columnas: [
        { k: 'nombre', t: 'Característica', requerido: true },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 2 },
        { k: 'diseno', t: 'Decisión de diseño asociada', tipo: 'area', filas: 2 }
      ]
    }));

    cont.append(crearTabla({
      titulo: 'Requerimientos funcionales y no funcionales',
      ayuda: 'Los RF cubren lo que hace la aplicación. Los RNF cubren seguridad, disponibilidad y rendimiento, y se ligan a un control NIST.',
      ruta: 'requerimientos',
      ordenar: (a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }),
      nuevo: () => ({ id: U.siguienteId(d.requerimientos.filter(r => String(r.id).startsWith('RNF')), 'RNF-', 2), tipo: 'No funcional', categoria: 'Seguridad', descripcion: '', control: '' }),
      columnas: [
        { k: 'id', t: 'ID (RF-XX / RNF-XX)', requerido: true },
        { k: 'tipo', t: 'Tipo', tipo: 'select', opciones: TIPOS_REQ },
        { k: 'categoria', t: 'Categoría', tipo: 'select', opciones: CATEGORIAS_REQ },
        { k: 'descripcion', t: 'Requerimiento', tipo: 'area', requerido: true },
        { k: 'control', t: 'Controles NIST ligados', tipo: 'lista' }
      ],
      validar: (f, esNuevo, original) => {
        if (!/^(RF|RNF)-\d{2,}$/.test(f.id)) return 'El ID debe tener la forma RF-01 o RNF-01.';
        if ((esNuevo || f.id !== original.id) && d.requerimientos.some(r => r.id === f.id)) return 'Ya existe ese ID.';
        if (f.id.startsWith('RF') && f.tipo !== 'Funcional') return 'Un RF debe ser de tipo Funcional.';
        if (f.id.startsWith('RNF') && f.tipo !== 'No funcional') return 'Un RNF debe ser de tipo No funcional.';
        return null;
      }
    }));

    cont.append(crearTabla({
      titulo: 'Dependencias', ruta: 'problematica.dependencias',
      nuevo: () => ({ nombre: '', descripcion: '', impacto: '' }),
      columnas: [
        { k: 'nombre', t: 'Dependencia', requerido: true },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 2 },
        { k: 'impacto', t: 'Impacto en la arquitectura', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Limitaciones', ruta: 'problematica.limitaciones',
      nuevo: () => ({ nombre: '', descripcion: '', impacto: '' }),
      columnas: [
        { k: 'nombre', t: 'Limitación', requerido: true },
        { k: 'descripcion', t: 'Descripción', tipo: 'area', filas: 2 },
        { k: 'impacto', t: 'Impacto en la arquitectura', tipo: 'area', filas: 2 }
      ]
    }));
  }
});
