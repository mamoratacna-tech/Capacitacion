# Samara University · Gestión de capacitación con Google Sheets

Aplicación para gestionar cursos, personal, instructores, CMCAP, asistencia y reportes.
La base de trabajo proviene de los 28 archivos de `Capacitación - Samara.zip`.
La versión original se conserva en el historial de Git (0db82b8).

- [Código de la aplicación](SAMARA/ACTUALIZAR) · 24 archivos.
- [Catálogos originales](SAMARA/SOLO_SI_NO_EXISTEN) · datos iniciales y áreas temáticas SIRCE.
- Herramientas del editor · [Diagnostico.gs](SAMARA/Diagnostico.gs) y [LocalizarError.gs](SAMARA/LocalizarError.gs).

Se usaron los nombres `Acceso.html` para `Acesso.html` y `CatalogoSIRCE.html`
para `CategoriaSIRCE.html`, tal como los solicitan Code.gs e Index.html.
Se mantuvo la mayúscula de `Diagnostico.gs` del repositorio.

## Renglones de capacitación en RHF0005

[Descargar los dos archivos](descargas/SAMARA_RHF0005_RENGLONES.zip) · [Instalación y uso](SAMARA/RHF0005_RENGLONES.txt)

La vista previa e impresión del RHF0005 conservan los renglones de **FECHA**
y **CAPACITACIÓN**. Los cursos adicionales continúan en el mismo formato.
Las firmas y los comentarios permanecen juntos al final.

## Revisión y descarga SIRCE

[Descargar los tres archivos](descargas/SAMARA_REVISION_SIRCE.zip) · [Instalación y uso](SAMARA/REVISION_SIRCE.txt)

En **Listados de asistencia → Exportar listados de cursos para SIRCE**,
revisa la selección, corrige expedientes y descarga Excel o ZIP incluso
si hay claves pendientes. Marca las listas en verde después de subirlas
al portal de SIRCE.

## Revisión de empleados activos

[Descargar App y Estilos](descargas/SAMARA_REVISION_ACTIVOS.zip) · [Instalación y uso](SAMARA/REVISION_ACTIVOS.txt)

**Cargar empleados activos** separa los movimientos por pestaña. Puedes
omitir aumentos de escolaridad y revisar las bajas antes de guardar. Si el
archivo contiene solo parte del personal, desmarca la opción de lista completa.

## Asistencia para varios cursos

[Descargar App y EstilosListados](descargas/SAMARA_ASISTENCIA_MULTIPLE.zip) · [Instalación y uso](SAMARA/ASISTENCIA_MULTIPLE.txt)

En **Listados de asistencia → Nueva lista → Varios cursos**, captura el grupo
una sola vez o reutiliza una lista. Ajusta las asistencias por curso y verifica
las firmas para generar listas independientes con la misma fecha y planta.

## Frecuencia y participantes del programa

[Descargar Programa y Reportes](descargas/SAMARA_PROGRAMA_FRECUENCIA.zip) · [Instalación y reglas](SAMARA/PROGRAMA_FRECUENCIA.txt)

Los cursos por ingreso consideran las altas del año programado. Los anuales
incluyen al personal elegible sin importar su año de ingreso. Las brigadas
y comisiones pueden usar las listas de asistencia o una selección manual.

## Resumen por departamento

[Descargar la actualización](descargas/SAMARA_RESUMEN_DEPARTAMENTOS.zip) · [Instalación](SAMARA/RESUMEN_DEPARTAMENTOS.txt)

Si ya instalaste el resumen por departamento, actualiza solo [Acceso.html](SAMARA/ACTUALIZAR/Acceso.html) para limitar la espera al entrar. En la primera instalación del resumen, actualiza también App.html y Resumen.html.
Selecciona **Todos los meses** para ver el total anual o abre un
departamento para consultar su detalle.

## Descargar los archivos

1. Abre [SAMARA_ARCHIVOS_COMPLETOS.zip](descargas/SAMARA_ARCHIVOS_COMPLETOS.zip).
2. Pulsa **Download raw file** (icono de descarga) o **View raw**.
3. Descomprime el ZIP y abre **SAMARA/LEEME_PRIMERO.txt**.

También puedes pulsar el botón verde **Code → Download ZIP** para descargar
el repositorio entero.

## Historial de entregas anteriores

Última adecuación anterior a esta base en GitHub — [Nivelación sin cambio de puesto y seguimiento de mitad de periodo](descargas/SAMARA_EVALUACIONES_NIVELACION_NO_ENTREGO.zip).
Puesto actual bloqueado en nivelaciones, × roja para eliminar movimientos con
confirmación y estado «Jefe inmediato no entregó» exclusivo de mitad de periodo,
sin alertas de vencimiento ni realización ficticia.
[Instrucciones](SAMARA/EVALUACIONES_NIVELACION_NO_ENTREGO.txt): sustituye tres archivos completos.

Entrega anterior: [Promociones y nivelaciones como registro](descargas/SAMARA_PROMOCIONES_NIVELACIONES.zip).
Selector Promoción / Nivelación, formatos con el movimiento elegido y consulta
por fecha de registro, sin alertas ni tarjetas de vencimiento en ese apartado.
[Instrucciones](SAMARA/PROMOCIONES_NIVELACIONES.txt): sustituye tres archivos completos.

Entrega anterior: [Evaluaciones de promoción](descargas/SAMARA_EVALUACIONES_PROMOCIONES.zip).
Agregar promoción con empleado, puesto del catálogo, salario opcional y periodo
de cursos. Seguimiento, filtros e impresión con tipo Promoción según clasificación actual.
[Instrucciones](SAMARA/EVALUACIONES_PROMOCIONES.txt): sustituye cuatro archivos completos.

Entrega anterior: [Descargar evaluaciones de indirectos en Word](descargas/SAMARA_EVALUACIONES_WORD_INDIRECTOS.zip).
Botón Word junto a Imprimir, con el formato original y el anexo CMCAP editables;
incluye las capacitaciones del periodo y los datos del colaborador.
[Instrucciones](SAMARA/EVALUACIONES_WORD_INDIRECTOS.txt): sustituye dos archivos completos.

Entrega anterior: [Capacitación por periodo y anexo CMCAP](descargas/SAMARA_EVALUACIONES_PERIODO_ANEXO_CMCAP.zip).
RHF0005 para Almacenista I, II y III; cursos del periodo evaluado y continuación;
anexo aprobado para Performance Review y mitad de periodo de indirectos.
[Instrucciones](SAMARA/EVALUACIONES_PERIODO_ANEXO_CMCAP.txt): sustituye cuatro archivos completos.

Entrega anterior: [Planta y actualización del seguimiento](descargas/SAMARA_EVALUACIONES_PLANTA_SEGUIMIENTO.zip).
Filtro de planta siempre visible y botón Actualizar estado junto al seguimiento;
la tabla indica si la evaluación firmada ya fue recibida.
[Instrucciones](SAMARA/EVALUACIONES_PLANTA_SEGUIMIENTO.txt): sustituye solo Evaluaciones.html.

Entrega anterior: [Alertas visuales de Evaluaciones](descargas/SAMARA_EVALUACIONES_ALERTAS_VISUALES.zip).
Estado inicia en Todos. Alertas al entrar, contadores por urgencia, días restantes
y seguimiento separado. La entrega conserva la firma por colaborador y retira las inferiores.
[Instrucciones](SAMARA/EVALUACIONES_ALERTAS_VISUALES.txt): sustituye solo Evaluaciones.html.

Entrega anterior: [Seguimiento, vista previa y exámenes](descargas/SAMARA_EVALUACIONES_PREVIA_EXAMENES.zip).
Ingreso y tipo corregidos en RHF0005F, seguimiento por colores, entrega por
departamento rediseñada y vista previa para evaluaciones y seis exámenes del área.
[Instrucciones](SAMARA/EVALUACIONES_PREVIA_EXAMENES.txt): sustituye cinco archivos y crea dos HTML.

Entrega anterior: [Evaluación, semanas e impresión RHF0005](descargas/SAMARA_EVALUACIONES_SEMANAS_RHF0005.zip).
Sección propia después de Administración, cuatro opciones, filtro semanal,
impresión por departamento y capacitación anual en el RHF0005 sin cruces rojas.
[Instrucciones](SAMARA/EVALUACIONES_SEMANAS_RHF0005.txt). Sustituye cinco archivos.

Entrega anterior: [Personal → Evaluaciones y menú desplegable](descargas/SAMARA_PERSONAL_EVALUACIONES_EXCEL.zip).
Tres campos de contrato en Personal, compatibles con el Excel proporcionado;
plantas 20/21 y cuatro apartados bajo Evaluaciones en el menú izquierdo.
[Instrucciones](SAMARA/PERSONAL_EVALUACIONES_EXCEL.txt). Sustituye seis archivos.

Entrega anterior: [Evaluaciones por departamento y contratos PDF](descargas/SAMARA_EVALUACIONES_DEPARTAMENTOS.zip).
Cuatro apartados: Mitad de periodo, Renovación, Anual y Promociones (reservado).
Carga el PDF de contratos en Personal, revisa sus coincidencias y consulta los
pendientes por departamento. [Instrucciones](SAMARA/EVALUACIONES_DEPARTAMENTOS_CONTRATOS.txt).

Última actualización: [Módulo Evaluaciones](descargas/SAMARA_EVALUACIONES.zip).
Contratos en Personal, mitad de periodo y renovación calculadas, anuales en abril
desde 2027, exclusión por evaluación realizada e historial. Incluye los formatos
Word/Excel originales autollenados y la lista de autorización para supervisores.
[Instrucciones](SAMARA/EVALUACIONES.txt). Sustituye cinco archivos y crea dos HTML.

Última corrección: [Alta de empleados con permisos de Personal](descargas/SAMARA_CORRECCION_ALTA_PERSONAL_PERMISOS.zip).
Corrige la carga de catálogos con perfiles limitados y permite el alta manual
con Personal en Captura / edición. Sustituye solo App.html.
[Instrucciones](SAMARA/CORRECCION_ALTA_PERSONAL_PERMISOS.txt).

Última actualización: [Continuidad de captura, Personal y plantas SIRCE](descargas/SAMARA_CONTINUIDAD_PERSONAL_PLANTAS.zip).
Recupera la sesión sin recargar, conserva cambios de registros distintos y agrega
grupos plegables y planta en Personal. SIRCE utiliza la planta de cada empleado:
Planta 1 **862341**, Planta 2 **873691**.
[Instrucciones](SAMARA/CONTINUIDAD_PERSONAL_PLANTAS.txt). Sustituye los siete archivos juntos.

Última corrección: [Guardar listados después de capturar la fecha](descargas/SAMARA_CORRECCION_FECHA_LISTADOS.zip).
Si ya instalaste la lectura local, sustituye solo App.html y publica una nueva versión.
[Instrucciones](SAMARA/CORRECCION_FECHA_LISTADOS.txt).

Lectura local: [Lectura local de PDF, sin Gemini](descargas/SAMARA_PDF_LOCAL_SIN_GEMINI.zip).
Admite solo PDF: extrae texto o utiliza OCR local para escaneos. Cada página queda
como borrador; escritura manuscrita y firmas requieren revisión manual.
[Instrucciones](SAMARA/LECTURA_PDF_LOCAL.txt).

Panel sin la S: [archivos](descargas/SAMARA_UNIVERSITY_PANEL_SIN_S.zip) e
[instrucciones](SAMARA/PANEL_SIN_S.txt).

Nombre de la aplicación: [archivos](descargas/SAMARA_UNIVERSITY_NOMBRE.zip) e
[instrucciones](SAMARA/SAMARA_UNIVERSITY_NOMBRE.txt).

Panel lateral: [archivos](descargas/SAMARA_PANEL_LATERAL_NEGRO.zip) e
[instrucciones](SAMARA/PANEL_LATERAL_NEGRO.txt).

Notificaciones: [archivos](descargas/SAMARA_NOTIFICACIONES_USUARIOS.zip) e
[instrucciones](SAMARA/NOTIFICACIONES_USUARIOS.txt).

Reportes: [archivos](descargas/SAMARA_REPORTES_INTEGRADOS.zip) e
[instrucciones](SAMARA/REPORTES_INTEGRADOS.txt).

Resumen: [archivos](descargas/SAMARA_RESUMEN_INTEGRADO.zip) e
[instrucciones](SAMARA/RESUMEN_INTEGRADO.txt).

Diseño de Empleados: [archivos](descargas/SAMARA_EMPLEADOS_DISENO_APROBADO.zip) e
[instrucciones](SAMARA/EMPLEADOS_DISENO_APROBADO.txt).

## Ver el código

Los archivos completos están en [SAMARA/ACTUALIZAR](SAMARA/ACTUALIZAR).
Haz clic en un nombre de archivo para abrirlo y revisar su contenido en GitHub.

## Actualizar tu proyecto de Google Apps Script

Abre tu proyecto existente en https://script.google.com. Sustituye el contenido
de los archivos con los de **ACTUALIZAR**. Crea los HTML faltantes con su nombre
sin la extensión `.html`.

Conserva tus **DatosIniciales**, **CatalogoSIRCE**, hojas de Google y propiedades
**DB_ID**, **SIRCE_ID** y claves existentes. **SOLO_SI_NO_EXISTEN** contiene copias
de los dos catálogos recibidos. Úsalas solo si faltan en el proyecto. El manifiesto de **CONFIGURACION** es una referencia.

Después de guardar: **Implementar → Gestionar implementaciones → Editar →
Nueva versión → Implementar**. Abre de nuevo la aplicación.

## Estado de verificación

Se probaron localmente permisos y sesión, captura manual, filtros por año, borradores,
reintento por página y lectura real de PDF con texto y PDF escaneado con Tesseract
en español dentro del navegador. No se envía el documento a un servicio de lectura.
Las herramientas se descargan bajo demanda. La conexión real con Google Sheets
y la publicación deben comprobarse en la cuenta propietaria.
