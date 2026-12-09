# ti3062-18 · Sistema de gestión del Proyecto Integrador Cloud

Sistema web que **reemplaza al informe tradicional** de la Evaluación 4 de TI3062 (Proyecto Integrador Cloud).
Registra la planificación, la problemática, los requerimientos, el análisis cloud, los controles NIST, la bitácora de
implementación, las evidencias y la validación del proyecto **CoopAndes: registro seguro de solicitudes de crédito en AWS**,
y genera el **documento técnico en PDF a partir de los datos registrados** (no hay texto del informe escrito en el código).

- **Autor:** Fabián Alfredo Robles Rivera · Ingeniería en Informática · sección P2-C1 · lista N° 18
- **Sistema publicado:** https://ti3062-18.pages.dev
- **Repositorio:** https://github.com/Fabithelast25/ti3062-18
- **Archivo de datos del proyecto:** [`data/proyecto-18.json`](data/proyecto-18.json)

## Qué contiene

| Módulo | Contenido |
|---|---|
| 1. Panel de resumen | Indicadores calculados desde los datos: avance %, tareas por estado y por rol, controles implementados por capa, pruebas aprobadas o fallidas, riesgos residuales. |
| 2. Gestión y planificación | Hitos y tareas con responsable, rol (administración, desarrollo o auditoría), fechas, dependencia y estado; cronograma. |
| 3. Problemática y requerimientos | Contexto, actores, procesos, necesidades, características, requerimientos RF/RNF, dependencias y limitaciones. |
| 4. Análisis cloud y multicloud | Alternativas (AWS, Azure y Google Cloud), tabla comparativa con costo y fuente oficial, y selección justificada. |
| 5. Controles NIST | Controles NIST SP 800-53 Rev. 5 con riesgo mitigado, punto de aplicación, capa y requerimiento asociado. |
| 6. Implementación | Topología, Security Groups, endurecimiento de los sistemas operativos y disponibilidad. |
| 7. Bitácora y evidencias | Registro por fecha de cada configuración, con responsable y evidencias (imagen, título, descripción, tarea y control). |
| 8. Validación y cierre | Pruebas P1 a P8, verificación de controles, hallazgos, análisis CIA, riesgos residuales y Gobierno TI. |
| 9. Documento | Lista de verificación de requisitos y botón que **genera el PDF** desde los datos. |

## Instrucciones de uso

1. Abra https://ti3062-18.pages.dev. La primera vez, el sistema carga `data/proyecto-18.json`.
2. Cada módulo permite **agregar, editar, eliminar y buscar** registros. Los cambios se guardan automáticamente
   en el navegador (IndexedDB), incluidas las imágenes de las evidencias.
3. **Exportar JSON** descarga el proyecto completo como `proyecto-18.json`.
   **Importar JSON** restaura el proyecto completo desde ese archivo (por ejemplo, el del repositorio).
   **Restablecer desde el repositorio** vuelve a cargar `data/proyecto-18.json`.
4. En el módulo **Documento**, revise la lista de verificación y pulse **Generar PDF**.
   Si modifica cualquier dato y vuelve a generar, el cambio aparece en el PDF.

### Ejecutar en el computador

El sistema es un sitio estático (HTML, CSS y JavaScript, sin compilación). Desde la carpeta del repositorio:

```
python -m http.server 8000
```

y abra http://localhost:8000. (Si abre `index.html` directamente como archivo, el navegador no deja leer
`data/proyecto-18.json`; en ese caso use **Importar JSON**.)

## Estructura del repositorio

```
index.html            página única
css/estilo.css        estilos
js/util.js            utilidades y cálculos compartidos
js/estado.js          datos en memoria, persistencia en el navegador, exportar/importar JSON
js/tabla.js           tabla editable genérica
js/main.js            arranque, menú y enrutador
js/<modulo>.js        un archivo por módulo
js/pdf.js             generador del documento técnico
vendor/pdf-lib.min.js biblioteca pdf-lib (licencia MIT)
data/proyecto-18.json datos del proyecto
```

## Seguridad de los datos

El repositorio no contiene llaves privadas, secretos MFA, códigos QR, códigos de emergencia, contraseñas ni
credenciales. Las evidencias se cargan con las IP públicas ocultas parcialmente.

## Créditos

Generación de PDF con [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT).
