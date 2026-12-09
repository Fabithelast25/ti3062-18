/* estado.js · datos del proyecto en memoria, persistencia en el navegador (IndexedDB)
   y exportación / importación JSON.
   NO contiene datos del proyecto: la información se carga desde data/proyecto-18.json
   la primera vez, o desde el archivo que el usuario importe. */
'use strict';

const IDB = {
  _db: null,
  abrir() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB no disponible'));
      const rq = indexedDB.open('ti3062-18', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
      rq.onsuccess = () => { this._db = rq.result; resolve(this._db); };
      rq.onerror = () => reject(rq.error);
    });
  },
  async get(clave) {
    const db = await this.abrir();
    return new Promise((resolve, reject) => {
      const rq = db.transaction('kv').objectStore('kv').get(clave);
      rq.onsuccess = () => resolve(rq.result);
      rq.onerror = () => reject(rq.error);
    });
  },
  async set(clave, valor) {
    const db = await this.abrir();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(valor, clave);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
};

const Estado = {
  datos: null,
  _temporizador: null,
  _oyentes: [],

  /* Estructura mínima que todo el sistema espera encontrar */
  vacio() {
    return {
      meta: {},
      hitos: [],
      tareas: [],
      problematica: { contexto: '', actores: [], procesos: [], necesidades: [], caracteristicas: [], dependencias: [], limitaciones: [] },
      requerimientos: [],
      alternativas: [],
      seleccion: {},
      controles: [],
      infraestructura: { topologia: [], securityGroups: [], endurecimiento: [], disponibilidad: [] },
      evidencias: [],
      bitacora: [],
      pruebas: [],
      hallazgos: [],
      cia: [],
      riesgos: [],
      gobiernoTI: [],
      mejoras: []
    };
  },

  normalizar(d) {
    const base = this.vacio();
    const r = Object.assign({}, base, d || {});
    r.problematica = Object.assign({}, base.problematica, (d && d.problematica) || {});
    r.infraestructura = Object.assign({}, base.infraestructura, (d && d.infraestructura) || {});
    for (const k of Object.keys(base)) {
      if (Array.isArray(base[k]) && !Array.isArray(r[k])) r[k] = [];
    }
    return r;
  },

  async cargar() {
    let d = null;
    try { d = await IDB.get('proyecto'); } catch (e) { d = null; }
    if (!d) d = await this.leerRepositorio();
    this.datos = this.normalizar(d);
    return this.datos;
  },

  async leerRepositorio() {
    try {
      const r = await fetch('data/proyecto-18.json', { cache: 'no-store' });
      if (r.ok) return await r.json();
    } catch (e) { /* sin red o abierto como archivo local */ }
    return null;
  },

  /* Lee una ruta tipo 'problematica.actores' y devuelve el arreglo (lo crea si falta) */
  ruta(texto) {
    let o = this.datos;
    const partes = texto.split('.');
    partes.forEach((p, i) => {
      if (i === partes.length - 1) { if (!Array.isArray(o[p])) o[p] = []; }
      else { if (!o[p] || typeof o[p] !== 'object') o[p] = {}; }
      o = o[p];
    });
    return o;
  },

  /* Todo cambio de datos pasa por aquí: se guarda y se avisa a las vistas */
  cambiar() {
    this.guardar();
    this._oyentes.forEach(f => f());
  },

  alCambiar(fn) { this._oyentes.push(fn); },

  guardar() {
    const marca = document.getElementById('estado-guardado');
    if (marca) marca.textContent = 'Guardando…';
    clearTimeout(this._temporizador);
    this._temporizador = setTimeout(() => this.guardarYa(), 250);
  },

  async guardarYa() {
    try {
      await IDB.set('proyecto', JSON.parse(JSON.stringify(this.datos)));
      const marca = document.getElementById('estado-guardado');
      if (marca) marca.textContent = 'Guardado en este navegador · ' + new Date().toLocaleTimeString('es-CL');
    } catch (e) {
      const marca = document.getElementById('estado-guardado');
      if (marca) marca.textContent = 'No se pudo guardar en el navegador: exporte el JSON';
    }
  },

  exportar() {
    const texto = JSON.stringify(this.datos, null, 2);
    const nombre = 'proyecto-' + String((this.datos.meta && this.datos.meta.lista) || 18) + '.json';
    U.descargar(nombre, new Blob([texto], { type: 'application/json' }));
    U.aviso('Archivo ' + nombre + ' exportado');
  },

  async importar(archivo) {
    const texto = await archivo.text();
    let d;
    try { d = JSON.parse(texto); } catch (e) { throw new Error('El archivo no es un JSON válido'); }
    if (!d || typeof d !== 'object' || !d.meta || !Array.isArray(d.tareas)) {
      throw new Error('El archivo no tiene la estructura de un proyecto (faltan meta o tareas)');
    }
    this.datos = this.normalizar(d);
    await this.guardarYa();
    this._oyentes.forEach(f => f());
  },

  async restablecer() {
    const d = await this.leerRepositorio();
    if (!d) throw new Error('No se pudo leer data/proyecto-18.json (¿abierto sin servidor?). Use Importar JSON.');
    this.datos = this.normalizar(d);
    await this.guardarYa();
    this._oyentes.forEach(f => f());
  }
};
