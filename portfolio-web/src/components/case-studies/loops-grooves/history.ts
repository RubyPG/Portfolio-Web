/**
 * The real Git history of the shop: 176 commits from 13 to 24 December 2026,
 * without merges or automated commits. One line per commit: day, time in
 * Spain, area, changed lines and a public summary of its message. The line
 * count leaves out generated files, lockfiles and images.
 */
const log = `
13 20:23 docs 0 La raíz del repositorio pasa a ser la carpeta del proyecto
13 20:28 docs 487 Carpeta de contexto, normas en AGENTS.md y mapa del código
13 20:42 docs 49 Primera propuesta: seguir en Astro, con el catálogo en vivo
13 20:56 docs 102 Segunda propuesta: Next.js en lugar de Astro
13 21:16 store 1625 Base de la web nueva en Next.js
13 21:51 store 3398 Catálogo en vivo, reproductor y modelos 3D
13 22:03 store 28 Las ondas de la cabecera se ven como líneas
13 22:25 payments 2887 Carrito, pago, cuenta, contacto y preguntas
13 22:28 store 16 La barra del reproductor no pisa sus botones en el móvil
13 22:32 store 28 Las ondas ya no pueden verse como un panel azul
13 22:36 store 489 Controles propios en lugar de los del navegador
13 22:53 store 1264 Caja de ritmos, cambio de tema animado y SEO por producto
13 23:02 docs 3238 Skills de SEO para Claude en este repositorio
13 23:29 store 265 Auditoría de velocidad y SEO
14 00:44 store 3 Botón de compra en móviles estrechos
14 01:00 store 439 El sonido recorre las ondas, con entrada y salida suaves
14 01:11 store 48 Ondas más intensas con la música
14 01:20 store 371 Barra de reproducción con entrada, cierre y cambios suaves
14 01:28 store 37 La barra de reproducción entra siempre igual
14 01:36 store 386 Mejoras en preguntas, contacto y cuenta
14 01:40 docs 84 Guía para cambiar de alojamiento
14 02:01 docs 4 Se apaga el despliegue de la web antigua
14 02:11 docs 7324 La web nueva pasa a ser la oficial
14 02:14 docs 38687 Se retira la web de Astro
14 02:25 store 81 Entrada de las ondas en el inicio de sesión
14 21:28 store 350 Animaciones con el scroll y nueve estilos en la caja de ritmos
14 22:29 store 25 El título de los bundles espera a la franja azul
18 19:53 docs 81 Guía del alojamiento, repasada con la documentación actual
18 20:13 store 85 Ondas quietas sin gráfica y foco visible con el teclado
18 20:24 admin 3571 Panel para productos y pedidos
18 20:50 admin 2669 Reembolsos, clientes, cupones y bandeja
18 20:58 admin 2846 Banners de la portada, editables desde el panel
18 21:00 i18n 1069 Páginas por idioma y diccionario en inglés
18 21:02 i18n 563 Páginas públicas y cuenta, con diccionario
18 21:06 i18n 885 Componentes públicos traducibles
18 21:09 i18n 903 Panel traducible
18 21:15 i18n 734 Listas y fechas traducibles
18 21:17 i18n 642 Panel en español y pruebas de idiomas
18 21:21 i18n 1351 La web en español, alemán y francés
18 21:22 i18n 291 Preguntas frecuentes en español, alemán y francés
18 21:23 i18n 30 Selector de idioma, más simple
18 21:27 i18n 449 Banners por idioma, con aviso de «revisar»
18 21:29 i18n 15 Mapa del sitio con todos los idiomas
18 21:31 docs 67 Decisión escrita: la web en varios idiomas
18 21:32 docs 0 Mapa del código, con los idiomas
18 21:36 admin 6 Límite del reembolso, en español
18 21:37 admin 18 Notas de pedido, en español
18 22:43 brand 20 Logo en la cabecera, el pie y el icono
18 23:09 store 52 Página 404 con el tema y el título correctos
18 23:43 store 21 Título al compartir, en cada idioma
19 00:36 admin 58 Lista de productos más clara en el móvil
19 01:56 i18n 3 Fin de un bucle de redirecciones en inglés
19 02:17 store 57 Script para arrancar la web y abrirla
19 02:37 store 763 Modo demo con una tienda simulada
19 20:00 store 87 Compilación lista para el alojamiento y web publicada
19 20:15 admin 928 Superadministrador, avatares y barra con buscador
19 20:19 docs 2 Nota: superadministrador y barra, publicados
19 20:39 admin 433 Rango junto al avatar y equipo separado de los clientes
19 20:57 docs 2 Nota: rango y usuarios, publicados
19 21:17 accounts 401 Límite de intentos al iniciar sesión
19 21:37 admin 494 La bandeja abre al momento y responde por correo
19 21:44 docs 2 Nota: bandeja, publicada
19 22:03 accounts 248 Correo desde el buzón real, con plantilla de marca
19 22:13 docs 2 Nota: correo desde el buzón, publicado
19 22:16 accounts 1454 Correo confirmado y conexión con Google
19 22:25 accounts 60 Confirmar el correo e invitar al equipo, con la plantilla
19 22:26 accounts 54 Si el buzón falla, el correo sale por otra vía
19 22:27 docs 6 Nota: qué falla al enviar desde el buzón
19 23:05 accounts 1470 La bandeja pasa a ser un sistema de tickets
19 23:05 accounts 4 Next.js, actualizado por seguridad
19 23:12 docs 2 Nota: tickets, publicados
20 18:56 accounts 23 La invitación al equipo dice quién invita
20 18:56 accounts 207 El cliente ve sus tickets en su cuenta
20 19:11 docs 4 Nota: tickets en la cuenta, publicados
20 19:42 accounts 9 La cabecera del correo no se estira sin imágenes
20 19:44 docs 2 Nota: buzón, funcionando
20 20:26 docs 16 Nota: correo confirmado y Google, publicados
20 20:37 accounts 6 Al entrar se va a la portada
20 20:46 docs 4 Nota: entrada a la portada, publicada
20 21:03 accounts 26 Confirmar el correo abre esa cuenta
20 21:05 docs 4 Nota: confirmación del correo, publicada
20 21:12 accounts 124 La foto de perfil se guarda por cuenta
20 21:23 accounts 213 La foto de perfil sale en todos los dispositivos
20 21:26 docs 2 Nota: foto de perfil, publicada
20 23:21 accounts 85 Cargas suaves y sin saltos en la cuenta y el panel
20 23:28 accounts 30 Cabecera de la cuenta en el móvil
20 23:51 brand 243 Logo de ecualizador, desde un solo dibujo
20 23:56 docs 2 Nota: logo nuevo y repaso del móvil, publicados
21 00:04 admin 430 Modo mantenimiento con confirmación
21 00:15 docs 2 Nota: modo mantenimiento, publicado
21 00:39 accounts 44 El mantenimiento avisa bien a los buscadores
21 00:50 accounts 221 Páginas privadas sin amagos al entrar
21 00:55 docs 2 Nota: acceso sin amagos, publicado
21 01:04 accounts 17 El equipo puede entrar durante el mantenimiento
21 01:07 docs 2 Nota: acceso en mantenimiento, publicado
21 01:28 accounts 48 Sin parpadeo al entrar y salir
21 01:32 docs 2 Nota: parpadeo, arreglado
21 01:37 admin 306 Plugin propio para los ajustes del panel
21 01:43 admin 1024 Ajustes de la tienda, impuestos y correos
21 01:46 docs 2 Nota: ajustes del panel, publicados
21 01:51 admin 34 Ajustes pensados para una tienda de descargas
21 01:55 docs 2 Nota: ajustes de descargas, publicados
21 21:25 admin 118 Las pestañas de ajustes responden al pulsar
21 21:33 docs 2 Nota: pestañas de ajustes, publicadas
21 21:52 admin 50 Correos imprescindibles que no se pueden apagar
21 21:55 docs 2 Nota: correos imprescindibles, publicados
21 22:02 admin 60 El menú del panel responde al pulsar
21 22:02 admin 245 El menú del panel enseña la espera
21 22:05 docs 2 Nota: espera del panel, publicada
21 22:15 admin 112 La dirección del producto sale de su nombre
21 22:15 payments 138 La tienda pregunta a Stripe si el pedido está cobrado
21 22:21 docs 4 Nota: arreglo del pago, publicado
21 22:45 docs 2 Nota: primera compra real, completada
21 22:59 payments 6 Aviso de que el banco puede pedir confirmación
21 23:00 admin 6 El selector de opciones no se sale de su fila
21 23:03 docs 2 Nota: segunda compra y aviso del banco, publicados
21 23:12 admin 64 Volver a la lista desde cada ficha
22 00:19 accounts 3486 Newsletter con confirmación y envíos desde el panel
22 00:26 docs 2 Nota: newsletter, publicada
22 00:38 docs 6 Nota: compra de dos productos a la vez
22 00:46 payments 62 Los importes suman el total y van en el idioma
22 00:51 docs 2 Nota: importes del pago, publicados
22 01:28 payments 465 Número de pedido y datos para analizar ventas
22 01:33 brand 377 Aviso de cookies para aceptar o rechazar
22 01:36 docs 2 Nota: número de pedido y cookies, publicados
22 01:55 brand 2180 Textos legales y licencia de los bundles
22 02:03 docs 2 Nota: textos legales, publicados
22 20:50 store 916 Bundles con página propia y loops que encajan
22 20:53 docs 2 Nota: páginas de los bundles, publicadas
22 22:46 payments 930 La licencia se mete sola en los zip
22 23:27 docs 2 Nota: licencia en los zip, publicada
23 00:22 docs 2 Nota: los zip ya llevan la licencia
23 00:39 payments 1068 El texto de la licencia se cambia en el panel
23 00:51 accounts 1411 Notificaciones para clientes y equipo
23 01:18 brand 1512 Píxel de Meta y campañas en el panel
23 01:29 docs 2 Nota: píxel de Meta, publicado
23 02:29 admin 939 Estadísticas de ventas y pedidos
23 02:33 docs 6 Nota: estadísticas, publicadas
23 03:41 brand 2 Verificación de Google Search Console
23 03:43 docs 2 Nota: verificación de Google, publicada
23 15:13 brand 13 La verificación de Google, también en mantenimiento
23 15:37 admin 1442 Notas y tareas del equipo, con menciones y avisos
23 15:49 docs 2 Nota: notas del equipo, publicadas
23 16:53 docs 2 Nota: notas del equipo, probadas en la web real
23 17:27 docs 4 Nota: Meta, conectado
23 17:47 accounts 463 La contraseña se elige en la web
23 17:50 docs 2 Nota: página de contraseña, publicada
23 17:56 docs 3 Nota: alojamiento, por confirmar
23 17:56 docs 879 Documento único de pagos y decisión escrita
23 18:02 docs 4 Enlace a cómo funciona el proyecto
23 18:07 docs 4 Enlace a la tienda, explicada por temas
23 18:18 docs 7 Guía del panel, al día
23 23:49 docs 19 Documentación sin datos de la cuenta
23 23:50 admin 9 El menú de fechas ya no queda debajo de las notas
23 23:50 docs 5 Nota: el orden por defecto es por ventas
23 23:58 docs 5 Nota: comprar sin cuenta, encargado
23 23:58 docs 45 Siete decisiones aceptadas y un cambio de plan
24 00:41 docs 117 Decisión escrita: comprar sin cuenta
24 00:41 payments 670 Comprar sin cuenta
24 00:41 payments 623 Un cobro ya no se queda sin entregar
24 00:42 docs 3 Compras sin cuenta, también en el texto alemán
24 00:44 docs 6 Nota: comprar sin cuenta, sin publicar todavía
24 00:50 docs 19 Nota: comprar sin cuenta, publicado
24 02:09 docs 4 Nota: cuentas de anuncios, creadas
24 02:51 docs 2 Nota: acceso a los anuncios
24 02:56 docs 2 Nota: accesos a los anuncios, revisados
24 03:20 docs 88 Decisión escrita: píxel de TikTok
24 03:20 brand 692 Píxel de TikTok, con el mismo permiso que el de Meta
24 03:22 docs 11 Nota: píxel de TikTok, publicado
24 15:02 docs 11 Nota: píxel de TikTok, recibiendo datos
24 16:15 store 51 Una dirección inventada da 404 y no la portada
24 16:17 docs 4 Nota: arreglo de las direcciones, publicado
24 19:11 store 582 Portada fluida, sin animaciones de scroll
24 19:16 docs 7 Nota: portada fluida, publicada
24 19:20 store 33 La franja azul de los bundles queda fija
24 19:39 docs 4 Nota: franja fija, publicada
`;

/** Areas of the project, in the order they are stacked as tracks. */
export const tracks = [
  { id: "store", name: "Tienda" },
  { id: "admin", name: "Panel" },
  { id: "i18n", name: "Idiomas" },
  { id: "payments", name: "Pagos y entrega" },
  { id: "accounts", name: "Cuentas y correo" },
  { id: "brand", name: "Marca y legal" },
  { id: "docs", name: "Notas" },
] as const;

export type TrackId = (typeof tracks)[number]["id"];

export interface Commit {
  index: number;
  /** Day of December 2026. */
  day: number;
  time: string;
  track: TrackId;
  lines: number;
  text: string;
}

export interface Day {
  day: number;
  /** Commits of the day in order; empty on the three quiet days. */
  commits: Commit[];
  /** First step and length on the shared musical grid. */
  start: number;
  steps: number;
}

export const WORK_STEPS = 16;
export const QUIET_STEPS = 4;

export function parseHistory(source: string): Commit[] {
  return source
    .trim()
    .split("\n")
    .map((line, index) => {
      const [day, time, track, lines, ...text] = line.trim().split(" ");
      return {
        index,
        day: Number(day),
        time,
        track: track as TrackId,
        lines: Number(lines),
        text: text.join(" "),
      };
    });
}

/** Every calendar day from the first commit to the last, quiet ones included. */
export function groupByDay(list: readonly Commit[]): Day[] {
  const first = list[0].day;
  const last = list[list.length - 1].day;
  let start = 0;
  return Array.from({ length: last - first + 1 }, (_, offset) => {
    const day = first + offset;
    const own = list.filter((commit) => commit.day === day);
    const steps = own.length ? WORK_STEPS : QUIET_STEPS;
    const entry = { day, commits: own, start, steps };
    start += steps;
    return entry;
  });
}

export const commits = parseHistory(log);
export const days = groupByDay(commits);
export const totalSteps = days.reduce((sum, { steps }) => sum + steps, 0);

const largest = Math.max(...commits.map(({ lines }) => lines));

/** Bar height from 0 to 1. Logarithmic, so a two-line note still shows. */
export const commitLevel = (lines: number) =>
  Math.max(0.07, Math.log(lines + 1) / Math.log(largest + 1));

/** Where a commit sits on the grid: evenly spread through its day, in order. */
export function commitStep(commit: Commit, day: Day) {
  const position = day.commits.indexOf(commit);
  return day.start + ((position + 0.5) / day.commits.length) * day.steps;
}
