/* main.js · arranque: carga los datos, carga los módulos disponibles, arma el menú y el enrutador */
'use strict';

(async function () {
  const ORDEN = ['panel', 'gestion', 'problematica', 'cloud', 'nist', 'implementacion', 'bitacora', 'validacion', 'documento'];
  const contenido = document.getElementById('contenido');
  const nav = document.getElementById('nav');
  let actual = null;

  await Estado.cargar();

  /* Cada módulo se carga por separado; si el archivo aún no existe, simplemente no aparece en el menú */
  for (const nombre of ORDEN) {
    try { await U.cargarScript('js/' + nombre + '.js'); } catch (e) { /* módulo aún no desarrollado */ }
  }

  function dibujarMenu() {
    nav.replaceChildren();
    Modulos.lista.forEach(m => {
      const a = U.h('a', { href: '#' + m.id, class: 'nav-item' + (actual && actual.id === m.id ? ' activo' : '') },
        U.h('span', { class: 'nav-num' }, String(Modulos.lista.indexOf(m) + 1)), m.titulo);
      nav.append(a);
    });
  }

  function mostrar() {
    const id = (location.hash || '').replace('#', '') || (Modulos.lista[0] && Modulos.lista[0].id);
    actual = Modulos.lista.find(m => m.id === id) || Modulos.lista[0];
    if (!actual) {
      contenido.replaceChildren(U.h('p', { class: 'vacio' }, 'No hay módulos disponibles.'));
      return;
    }
    const y = window.scrollY;
    contenido.replaceChildren();
    contenido.append(
      U.h('header', { class: 'cab-modulo' },
        U.h('h1', {}, actual.titulo),
        actual.descripcion ? U.h('p', {}, actual.descripcion) : null));
    actual.render(contenido);
    dibujarMenu();
    window.scrollTo(0, y);
  }

  window.addEventListener('hashchange', () => { window.scrollTo(0, 0); mostrar(); });
  Estado.alCambiar(mostrar);

  document.getElementById('btn-exportar').addEventListener('click', () => Estado.exportar());
  const entradaArchivo = document.getElementById('archivo-importar');
  document.getElementById('btn-importar').addEventListener('click', () => entradaArchivo.click());
  entradaArchivo.addEventListener('change', async () => {
    const f = entradaArchivo.files[0];
    if (!f) return;
    try { await Estado.importar(f); U.aviso('Proyecto importado y restaurado completo'); }
    catch (e) { U.aviso(e.message, 'error'); }
    entradaArchivo.value = '';
  });
  document.getElementById('btn-restablecer').addEventListener('click', async () => {
    if (!window.confirm('Se reemplazarán los datos de este navegador por los del archivo del repositorio. ¿Continuar?')) return;
    try { await Estado.restablecer(); U.aviso('Datos restablecidos desde el repositorio'); }
    catch (e) { U.aviso(e.message, 'error'); }
  });

  mostrar();
})();
