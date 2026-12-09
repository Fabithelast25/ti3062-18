/* implementacion.js · Implementación: topología, Security Groups, endurecimiento y disponibilidad */
'use strict';

Modulos.registrar({
  id: 'implementacion',
  titulo: 'Implementación',
  descripcion: 'Estado desplegado de la infraestructura en AWS: topología, Security Groups, endurecimiento de los sistemas operativos y disponibilidad. Alimenta la sección 5 del documento.',

  render(cont) {
    const d = Estado.datos;
    cont.append(crearTabla({
      titulo: 'Topología y direccionamiento', ruta: 'infraestructura.topologia',
      nuevo: () => ({ componente: '', valor: '', proposito: '' }),
      columnas: [
        { k: 'componente', t: 'Componente', requerido: true },
        { k: 'valor', t: 'Valor / configuración', tipo: 'area', filas: 2 },
        { k: 'proposito', t: 'Propósito', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Security Groups', ruta: 'infraestructura.securityGroups',
      nuevo: () => ({ sg: '', puerto: '', origen: '', justificacion: '' }),
      columnas: [
        { k: 'sg', t: 'Security Group', requerido: true },
        { k: 'puerto', t: 'Entrada permitida', requerido: true },
        { k: 'origen', t: 'Origen', requerido: true },
        { k: 'justificacion', t: 'Justificación', tipo: 'area', filas: 2 }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Endurecimiento de sistemas operativos', ruta: 'infraestructura.endurecimiento',
      nuevo: () => ({ area: '', configuracion: '', justificacion: '', control: [] }),
      columnas: [
        { k: 'area', t: 'Área', requerido: true },
        { k: 'configuracion', t: 'Configuración aplicada (comando o archivo)', tipo: 'area', filas: 3 },
        { k: 'justificacion', t: 'Justificación', tipo: 'area', filas: 2 },
        { k: 'control', t: 'Controles NIST', tipo: 'lista' }
      ]
    }));
    cont.append(crearTabla({
      titulo: 'Disponibilidad y respaldo', ruta: 'infraestructura.disponibilidad',
      nuevo: () => ({ item: '', detalle: '' }),
      columnas: [
        { k: 'item', t: 'Elemento', requerido: true },
        { k: 'detalle', t: 'Detalle y justificación', tipo: 'area', filas: 3 }
      ]
    }));
  }
});
