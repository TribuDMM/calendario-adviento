(() => {
  "use strict";

  const WEB = "https://www.demamiamami.com";
  // La copia que está subida a demamiamami.com se sube a mano por FTP, así que sus
  // planes se quedarían como el día que se subió. Para que no pase, esa copia lee
  // los planes del calendario de GitHub, que se revisa solo cada tres horas. Si
  // GitHub no contestara, tira de su propia copia y al menos enseña algo.
  const PLANES_AL_DIA = "https://tribudmm.github.io/calendario-adviento/datos/eventos.json";
  const COPIA_SUBIDA_A_MANO = location.hostname.endsWith("demamiamami.com");
  const AGENDA = `${WEB}/eventos-y-actividades-para-ninos/`;
  // Páginas de las que sacamos los planes. El calendario no enlaza nunca a ellas:
  // si el enlace de entradas apunta ahí, no se pone el botón «Entradas» y el plan
  // se abre en De Mami a Mami con «Ver el plan». El botón solo sale cuando lleva a
  // la web oficial del sitio o a una venta de entradas de verdad.
  const AGENDAS_AJENAS = [
    "mmalaga.es", "planastico.com", "mundomenudo.com", "valenkids.com",
    "valenciaextra.com", "planomato.com", "ladiversiva.com", "agendamenuda.es",
    "yuzin.com",
  ];
  const ORDEN =[7, 18, 3, 12, 24, 21, 1, 15, 9, 5, 22, 14, 19, 2, 10, 6, 17, 13, 4, 20, 11, 16, 8, 23];
  const FORMA = { 24: "grande", 6: "ancha", 13: "ancha", 19: "ancha" };
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  // Si un día no queda un plan distinto, la casilla propone una salida.
  // No es un evento de la agenda: no lleva hora ni entradas inventadas.
  const FOTO = "https://upload.wikimedia.org/wikipedia/commons/thumb";
  const CARTEL = "https://es.web.img3.acsta.net/img/8f/e8/8fe8b608ec20d98ec4e84941dece21dd.jpg";
  const PELI = "https://www.sensacine.com/peliculas/pelicula-1000018369/";
  const TEXTO_PELI = "Ratones al ataque: Operación Navidad está en cines desde el 13 de noviembre. Es de dibujos, para todos los públicos, dura unos 80 minutos y va de una familia de ratones a la que se le tuerce la Navidad. El horario cambia, así que miradlo el mismo día.";
  const CULTURA = {
    Granada: [
      { titulo: "Paseo por la Alhambra con niños", lugar: "Alhambra y Generalife, Granada", enlace: "https://www.alhambra-patronato.es/", imagen: `${FOTO}/2/26/View_of_Alhambra_from_gardens_of_Generalife-3.jpg/960px-View_of_Alhambra_from_gardens_of_Generalife-3.jpg`, texto: "Los jardines del Generalife se hacen sin prisa. Hay fuentes, setos y sitios para parar. Conviene mirar antes si hace falta entrada." },
      { titulo: "Ratones al ataque: Operación Navidad", lugar: "Kinépolis Granada", enlace: PELI, imagen: CARTEL, texto: `${TEXTO_PELI} Hoy la ponen en Kinépolis.` },
      { titulo: "Parque de las Ciencias", lugar: "Parque de las Ciencias, Granada", enlace: "https://www.parqueciencias.com/", imagen: `${FOTO}/5/51/Parque_de_las_Ciencias_de_Granada_%286290731423%29.jpg/960px-Parque_de_las_Ciencias_de_Granada_%286290731423%29.jpg`, texto: "Una mañana de museo para tocar y probar. Si el día está bueno, el exterior también da para un rato." },
      { titulo: "Atardecer en el mirador de San Nicolás", lugar: "Mirador de San Nicolás, Albaicín", imagen: `${FOTO}/c/cf/Alhambra_evening_panorama_Mirador_San_Nicolas_sRGB-1.jpg/960px-Alhambra_evening_panorama_Mirador_San_Nicolas_sRGB-1.jpg`, texto: "Subid con tiempo, parad a mirar la Alhambra y bajad por donde las piernas aguanten. El chocolate, al volver." },
      { titulo: "Bajada por la Cuesta del Rey Chico", lugar: "Albaicín, Granada", imagen: `${FOTO}/9/91/Alhambra_from_below_Paseo_de_los_Tristes_Granada_Spain.jpg/960px-Alhambra_from_below_Paseo_de_los_Tristes_Granada_Spain.jpg`, texto: "Un paseo corto entre el Albaicín y el Paseo de los Tristes. Mejor de día y con calzado que no resbale." },
      { titulo: "Tarde en el Parque García Lorca", lugar: "Parque Federico García Lorca, Granada", imagen: "https://upload.wikimedia.org/wikipedia/commons/4/44/Parque_Federico_Garc%C3%ADa_Lorca%2C_Granada.jpg", texto: "Para correr, merendar en un banco y volver a casa sin más plan. Sirve si el día anterior ya hubo espectáculo." },
      { titulo: "Luces y belenes del centro", lugar: "Centro de Granada", imagen: `${FOTO}/0/00/Christmas_lights.jpg/960px-Christmas_lights.jpg`, texto: "Una vuelta por las calles del centro a ver luces y belenes. Cada uno elige el que más le guste y se vota al final." },
      { titulo: "Jardines del Carmen de los Mártires", lugar: "Carmen de los Mártires, Granada", imagen: `${FOTO}/d/d1/Jard%C3%ADn_de_El_Carmen_de_los_M%C3%A1rtires_%28Granada%29.jpg/960px-Jard%C3%ADn_de_El_Carmen_de_los_M%C3%A1rtires_%28Granada%29.jpg`, texto: "Jardines en alto, con vistas. Se recorren despacio y se acaba cuando los peques pidan merendar." },
      { titulo: "Cuentos en la biblioteca", lugar: "Biblioteca de Andalucía, Granada", imagen: `${FOTO}/4/49/Biblioteca_de_Andaluc%C3%ADa.jpg/960px-Biblioteca_de_Andaluc%C3%ADa.jpg`, texto: "Pasad por la biblioteca y preguntaos si hoy hay cuentos. Si no hay, elegid uno y lo leéis allí mismo." },
    ],
    Málaga: [
      { titulo: "La Alcazaba con niños", lugar: "Alcazaba, Málaga", imagen: `${FOTO}/a/aa/Alcazaba%2C_M%C3%A1laga%2C_Espa%C3%B1a%2C_2023-05-20%2C_DD_12.jpg/960px-Alcazaba%2C_M%C3%A1laga%2C_Espa%C3%B1a%2C_2023-05-20%2C_DD_12.jpg`, texto: "Murallas, patios y vistas al puerto. Se hace en un rato corto y se baja andando hacia el centro." },
      { titulo: "Ratones al ataque: Operación Navidad", lugar: "Yelmo o Multicines Rosaleda, Málaga", enlace: PELI, imagen: CARTEL, texto: `${TEXTO_PELI} En Málaga la ponen en Yelmo Plaza Mayor, Yelmo Vialia y la Rosaleda.` },
      { titulo: "Paseo por el Palmeral de las Sorpresas", lugar: "Muelle Uno, Málaga", imagen: `${FOTO}/8/8a/Palmeral_de_las_Sorpresas%2C_Malaga_2023.jpg/960px-Palmeral_de_las_Sorpresas%2C_Malaga_2023.jpg`, texto: "Un paseo llano junto al mar, con sitio para sentarse. Sirve aunque haga aire, si vais abrigados." },
      { titulo: "Teatro Romano y una vuelta por el centro", lugar: "Teatro Romano, Málaga", imagen: `${FOTO}/7/79/M%C3%A1laga_-_Teatro_Romano_y_Alcazaba_4.jpg/960px-M%C3%A1laga_-_Teatro_Romano_y_Alcazaba_4.jpg`, texto: "Se mira desde fuera o se entra si está abierto. Luego, calle Larios hasta que alguien pida un chocolate." },
    ],
    Murcia: [
      { titulo: "Paseo por el Malecón", lugar: "Paseo del Malecón, Murcia", imagen: `${FOTO}/d/d5/Paseo_del_Malec%C3%B3n_en_Murcia.jpg/960px-Paseo_del_Malec%C3%B3n_en_Murcia.jpg`, texto: "Un paseo llano junto a la huerta, con sombra y bancos. Se hace en un rato y se vuelve por el centro." },
      { titulo: "Ratones al ataque: Operación Navidad", lugar: "Los cines de Murcia", enlace: PELI, imagen: CARTEL, texto: `${TEXTO_PELI} En Murcia mirad Cinesa Nueva Condomina, Yelmo o Neocine, que no está en todos.` },
      { titulo: "La catedral y una vuelta por el centro", lugar: "Catedral de Santa María, Murcia", imagen: `${FOTO}/6/68/Catedral_de_Santa_Mar%C3%ADa%2C_Murcia%2C_Espa%C3%B1a%2C_2022-07-12%2C_DD_27-29_HDR.jpg/960px-Catedral_de_Santa_Mar%C3%ADa%2C_Murcia%2C_Espa%C3%B1a%2C_2022-07-12%2C_DD_27-29_HDR.jpg`, texto: "Se mira la fachada desde la plaza y se sigue por las calles de alrededor. Acaba en chocolate si alguien lo pide." },
      { titulo: "Mañana en el Jardín Botánico", lugar: "Jardín Botánico del Malecón, Murcia", imagen: `${FOTO}/6/68/Jardin_Botanico_de_Murcia.jpg/960px-Jardin_Botanico_de_Murcia.jpg`, texto: "Para correr entre plantas y parar a merendar en un banco. Sirve si el día anterior ya hubo espectáculo." },
      { titulo: "Terra Natura, si apetece un zoo", lugar: "Terra Natura, Murcia", imagen: `${FOTO}/5/5b/Suricatas_Terra_Natura_Murcia.jpg/960px-Suricatas_Terra_Natura_Murcia.jpg`, texto: "Para un día entero. Mirad el horario antes de salir y dejad la comida resuelta." },
      { titulo: "Luces junto al río Segura", lugar: "Riberas del Segura, Murcia", imagen: `${FOTO}/1/1b/Murcia%2C_R%C3%ADo_Segura._noche.jpg/960px-Murcia%2C_R%C3%ADo_Segura._noche.jpg`, texto: "Una vuelta al caer la tarde por los puentes a ver las luces. Cada uno elige el rincón que más le guste." },
    ],
    Valencia: [
      { titulo: "Museo de las Ciencias con niños", lugar: "Ciudad de las Artes y las Ciencias, Valencia", enlace: "https://www.cac.es/", imagen: `${FOTO}/6/64/Museo_Pr%C3%ADncipe_Felipe%2C_Ciudad_de_las_Artes_y_las_Ciencias%2C_Valencia%2C_Espa%C3%B1a%2C_2014-06-29%2C_DD_56.JPG/960px-Museo_Pr%C3%ADncipe_Felipe%2C_Ciudad_de_las_Artes_y_las_Ciencias%2C_Valencia%2C_Espa%C3%B1a%2C_2014-06-29%2C_DD_56.JPG`, texto: "Una mañana para mirar y probar cosas. Si no da para todo el recinto, con el museo basta." },
      { titulo: "Ratones al ataque: Operación Navidad", lugar: "Los cines de Valencia", enlace: PELI, imagen: CARTEL, texto: `${TEXTO_PELI} En Valencia mirad Kinépolis, Yelmo, Cinesa, ABC u Ocine, que no está en todos.` },
      { titulo: "Bici o paseo por el Jardín del Turia", lugar: "Jardín del Turia, Valencia", imagen: `${FOTO}/e/e2/Jard%C3%AD_del_T%C3%BAria_de_Val%C3%A8ncia%2C_riuet.JPG/960px-Jard%C3%AD_del_T%C3%BAria_de_Val%C3%A8ncia%2C_riuet.JPG`, texto: "El río es llano y largo. Elegid un tramo corto, llevad agua y volved por donde habéis venido." },
      { titulo: "Bioparc, si apetece un zoo", lugar: "Bioparc, Valencia", enlace: "https://bioparcvalencia.es/", imagen: `${FOTO}/3/31/Bioparc_Valencia_II_%282787453634%29.jpg/960px-Bioparc_Valencia_II_%282787453634%29.jpg`, texto: "Para un día entero. Mirad el horario antes de salir y dejad la comida resuelta." },
    ],
    "": [
      { titulo: "Ratones al ataque: Operación Navidad", lugar: "El cine que tengáis cerca", enlace: PELI, imagen: CARTEL, texto: TEXTO_PELI },
      { titulo: "Luces del barrio", lugar: "Vuestro barrio", imagen: `${FOTO}/0/00/Christmas_lights.jpg/960px-Christmas_lights.jpg`, texto: "Salid a ver las luces y elegid entre todos el escaparate más bonito." },
      { titulo: "Un belén para buscar el detalle", lugar: "El belén que tengáis más cerca", texto: "Visitad un belén y jugad a encontrar el animal más pequeño." },
      { titulo: "Cuentos en la biblioteca", lugar: "La biblioteca más cercana", texto: "Preguntad si hoy hay cuentos. Si no hay, elegid uno y lo leéis allí." },
    ],
  };

  const $ = (sel) => document.querySelector(sel);
  const params = new URLSearchParams(location.search);
  const verTodo = params.get("vista") === "todo";

  const estado = {
    anio: null,
    hoy: null,
    eventos: [],
    ciudad: params.get("ciudad") || localStorage.getItem("dmm-adviento-ciudad") || "",
    reparto: [],
  };

  function hoyEnMadrid() {
    const forzado = params.get("hoy");
    if (forzado && /^\d{4}-\d{2}-\d{2}$/.test(forzado)) return forzado;
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  }

  const iso = (anio, mes, dia) => `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
  const diaDeAdviento = (n) => iso(estado.anio, 12, n);

  function diasEntre(a, b) {
    return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
  }

  function fechaLarga(f) {
    const d = new Date(`${f}T12:00:00Z`);
    return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
  }

  function fechaCorta(f) {
    const d = new Date(`${f}T12:00:00Z`);
    return `${d.getUTCDate()} ${MESES_CORTOS[d.getUTCMonth()]}`;
  }

  const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function normal(texto) {
    return String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  // Devuelve el enlace de entradas solo si vale la pena enseñarlo: tiene que ser
  // de fuera (dentro ya está «Ver el plan») y no puede ser una agenda ajena.
  // Si no vale, devuelve "" y la ficha se queda sin el botón «Entradas».
  function enlaceEntradas(url) {
    const limpio = String(url || "").trim().replace(/&#0*38;/g, "&").replace(/&amp;/g, "&");
    if (!limpio || limpio.startsWith(WEB)) return "";
    let host;
    try {
      host = new URL(limpio, WEB).hostname.toLowerCase();
    } catch {
      return "";
    }
    const ajena = AGENDAS_AJENAS.some((d) => host === d || host.endsWith(`.${d}`));
    return ajena ? "" : limpio;
  }

  function ciudadesDe(ev) {
    return String(ev.ciudad || "").split(",").map((c) => c.trim()).filter(Boolean);
  }

  function enCiudad(ev, ciudad) {
    return !ciudad || ciudadesDe(ev).some((c) => normal(c) === normal(ciudad));
  }

  function abiertas() {
    try {
      return new Set(JSON.parse(localStorage.getItem(`dmm-adviento-${estado.anio}`) || "[]"));
    } catch {
      return new Set();
    }
  }

  function marcarAbierta(n) {
    const set = abiertas();
    set.add(n);
    localStorage.setItem(`dmm-adviento-${estado.anio}`, JSON.stringify([...set]));
  }

  function sePuedeAbrir(n) {
    return verTodo || diaDeAdviento(n) <= estado.hoy;
  }

  // Un mismo plan puede venir en varias fichas (una por sesión): se cuenta por título.
  const clavePlan = (ev) => normal(ev.titulo) || String(ev.id);

  // Un plan largo no puede ocupar el calendario: como mucho dos casillas.
  // Si ese día ya no queda otro, la casilla pasa a plan en casa.
  const TOPE = 2;

  // Reparte un plan principal por casilla, buscando variedad:
  // 1) el plan que menos veces ha salido; 2) a igualdad, el que lleva más días sin salir;
  // 3) el que empieza ese mismo día; 4) en «Todas», otra ciudad distinta a la del día anterior;
  // 5) el más corto, con foto y con hora. Los planes largos (un mes entero) van rotando.
  function repartir() {
    const lista = estado.eventos.filter((ev) => enCiudad(ev, estado.ciudad));
    const usos = new Map();
    const ultimoDia = new Map();
    const ideasUsadas = new Set();
    let ciudadAnterior = "";
    estado.reparto = [];
    for (let n = 1; n <= 24; n++) {
      const dia = diaDeAdviento(n);
      const repiteCiudad = (ev) => !estado.ciudad && ciudadAnterior !== "" && ciudadesDe(ev)[0] === ciudadAnterior;
      const candidatos = lista
        .filter((ev) => ev.inicio <= dia && dia <= ev.fin && (usos.get(clavePlan(ev)) || 0) < TOPE)
        .sort((a, b) =>
          (usos.get(clavePlan(a)) || 0) - (usos.get(clavePlan(b)) || 0) ||
          (ultimoDia.get(clavePlan(a)) || 0) - (ultimoDia.get(clavePlan(b)) || 0) ||
          (b.inicio === dia) - (a.inicio === dia) ||
          repiteCiudad(a) - repiteCiudad(b) ||
          diasEntre(a.inicio, a.fin) - diasEntre(b.inicio, b.fin) ||
          Boolean(b.imagen) - Boolean(a.imagen) ||
          Boolean(b.hora) - Boolean(a.hora)
        );
      const principal = candidatos[0] || null;
      if (principal) {
        const k = clavePlan(principal);
        usos.set(k, (usos.get(k) || 0) + 1);
        ultimoDia.set(k, n);
        ciudadAnterior = ciudadesDe(principal)[0] || "";
      }
      const idea = principal ? null : ideaDelDia(n, ideasUsadas);
      const otros = principal ? candidatos.filter((o) => clavePlan(o) !== clavePlan(principal)) : [];
      estado.reparto[n] = { dia, principal, idea, otros: otros.slice(0, 4) };
    }
  }

  function ideaDelDia(n, usadas) {
    const bolsa = CULTURA[estado.ciudad] || CULTURA[""];
    const libre = bolsa.find((idea) => !usadas.has(idea.titulo));
    const idea = libre || bolsa[(n - 1) % bolsa.length];
    usadas.add(idea.titulo);
    return idea;
  }

  function pintarCiudades() {
    const desde = diaDeAdviento(1);
    const hasta = diaDeAdviento(24);
    const cuenta = new Map();
    for (const ev of estado.eventos) {
      if (ev.fin < desde || ev.inicio > hasta) continue;
      for (const c of ciudadesDe(ev)) cuenta.set(c, (cuenta.get(c) || 0) + 1);
    }
    const ciudades = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"));
    if (estado.ciudad && !ciudades.some(([c]) => normal(c) === normal(estado.ciudad))) estado.ciudad = "";

    const caja = $("#ciudades");
    caja.innerHTML = "";
    const opciones = [["", "Todas"], ...ciudades.map(([c]) => [c, c])];
    for (const [valor, texto] of opciones) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(normal(valor) === normal(estado.ciudad)));
      b.textContent = texto;
      b.addEventListener("click", () => {
        estado.ciudad = valor;
        localStorage.setItem("dmm-adviento-ciudad", valor);
        pintarCiudades();
        repartir();
        pintarCalendario();
      });
      caja.appendChild(b);
    }
  }

  function pintarCalendario() {
    const caja = $("#calendario");
    const vistas = abiertas();
    caja.innerHTML = "";
    for (const n of ORDEN) {
      const { dia, principal, idea } = estado.reparto[n];
      const b = document.createElement("button");
      b.type = "button";
      b.className = `casilla ${FORMA[n] || ""}`;
      b.dataset.dia = n;
      const abrible = sePuedeAbrir(n);
      const esHoy = dia === estado.hoy;
      const yaAbierta = abrible && vistas.has(n);
      let etiqueta = "";

      if (!abrible) {
        b.classList.add("cerrada");
        const faltan = diasEntre(estado.hoy, dia);
        etiqueta = faltan === 1 ? "Mañana" : `Faltan ${faltan} días`;
        b.setAttribute("aria-label", `Casilla ${n}, cerrada. ${etiqueta}.`);
      } else if (yaAbierta) {
        b.classList.add("abierta");
        const foto = principal?.imagen || idea?.imagen;
        if (foto) b.style.setProperty("--foto", `url("${foto.replace(/"/g, "%22")}")`);
        etiqueta = principal ? principal.titulo : (idea ? idea.titulo : "Plan en casa");
        b.setAttribute("aria-label", `Casilla ${n}, abierta: ${etiqueta}`);
      } else {
        etiqueta = esHoy ? "¡Ábrela!" : "Sin abrir";
        b.setAttribute("aria-label", `Casilla ${n}. ${esHoy ? "Es la de hoy." : ""}`);
      }
      if (esHoy) b.classList.add("hoy");

      b.innerHTML = `<span class="numero">${n}</span><span class="etiqueta">${escapar(etiqueta)}</span>`;
      b.addEventListener("click", () => abrir(n, true));
      caja.appendChild(b);
    }

    const total = Math.min(24, Math.max(0, verTodo ? 24 : diasEntre(diaDeAdviento(1), estado.hoy) + 1));
    const hechas = [...vistas].filter((n) => sePuedeAbrir(n)).length;
    $("#progreso").textContent = total ? `Llevas ${hechas} de ${total} casillas abiertas en este móvil.` : "";
  }

  function pintarCuenta() {
    const primera = diaDeAdviento(1);
    const nochebuena = diaDeAdviento(24);
    let texto;
    if (estado.hoy < primera) {
      const faltan = diasEntre(estado.hoy, primera);
      texto = faltan === 1 ? "Mañana se abre la primera casilla" : `Faltan ${faltan} días para la primera casilla`;
    } else if (estado.hoy <= nochebuena) {
      const faltan = diasEntre(estado.hoy, nochebuena);
      const n = Number(estado.hoy.slice(8));
      texto = faltan === 0 ? "¡Hoy es Nochebuena! Se abre la última casilla" : `Hoy se abre la casilla ${n} · faltan ${faltan} ${faltan === 1 ? "día" : "días"} para Nochebuena`;
    } else {
      texto = "¡Feliz Navidad! Todas las casillas están abiertas";
    }
    $("#cuenta").textContent = texto;
  }

  function cuandoEs(ev, dia) {
    const partes = [];
    const finTexto = fechaCorta(ev.fin) + (Number(ev.fin.slice(0, 4)) !== estado.anio ? ` de ${ev.fin.slice(0, 4)}` : "");
    if (ev.inicio === ev.fin) partes.push(capital(fechaLarga(ev.inicio)));
    else if (ev.inicio < dia) partes.push(`Hasta el ${finTexto}`);
    else partes.push(`Del ${fechaCorta(ev.inicio)} al ${finTexto}`);
    if (ev.hora && ev.hora_fin) partes.push(`de ${ev.hora} a ${ev.hora_fin}h`);
    else if (ev.hora) partes.push(`a las ${ev.hora}h`);
    return partes.join(", ");
  }

  function fichaHTML(n) {
    const { dia, principal: ev, otros } = estado.reparto[n];
    const titulo = `<p class="ficha-dia">${escapar(capital(fechaLarga(dia)))}</p>`;

    if (!ev) {
      const idea = estado.reparto[n].idea;
      const sitio = idea?.enlace
        ? `<a class="boton" href="${escapar(idea.enlace)}" target="_blank" rel="noopener">Ver el sitio</a>`
        : `<a class="boton" href="${AGENDA}" target="_blank" rel="noopener">Ver la agenda</a>`;
      const donde = idea?.lugar
        ? `<ul class="datos"><li><span class="icono" aria-hidden="true">⌖</span><span><strong>Dónde:</strong> ${escapar(idea.lugar)}</span></li></ul>`
        : "";
      const fotoIdea = idea?.imagen
        ? `<img class="ficha-foto" src="${escapar(idea.imagen)}" alt="" loading="lazy">`
        : `<div class="ficha-sin-foto">${n}</div>`;
      return `
        ${fotoIdea}
        <div class="ficha">
          ${titulo}
          <h2 id="ventana-titulo">${escapar(idea ? idea.titulo : "Hoy, plan en familia")}</h2>
          ${donde}
          <p class="idea">${escapar(idea ? idea.texto : "Salid a ver las luces del barrio.")}</p>
          <p class="ficha-texto">Este día no hay un plan publicado. Es una idea para salir, y si subimos uno a la agenda la casilla lo cambiará.</p>
          <div class="botones">
            ${sitio}
            <button class="boton secundario" type="button" data-compartir="${n}">Compartir</button>
          </div>
        </div>`;
    }

    const foto = ev.imagen
      ? `<img class="ficha-foto" src="${escapar(ev.imagen)}" alt="" loading="lazy">`
      : `<div class="ficha-sin-foto">${n}</div>`;
    const datos = [
      `<li><span class="icono" aria-hidden="true">◷</span><span><strong>Cuándo:</strong> ${escapar(cuandoEs(ev, dia))}</span></li>`,
    ];
    if (ev.lugar || ev.ciudad) {
      const lugar = [ev.lugar, ev.ciudad && !normal(ev.lugar).includes(normal(ev.ciudad)) ? ev.ciudad : ""].filter(Boolean).join(" · ");
      datos.push(`<li><span class="icono" aria-hidden="true">⌖</span><span><strong>Dónde:</strong> ${escapar(lugar)}</span></li>`);
    }
    if (ev.categoria) datos.push(`<li><span class="icono" aria-hidden="true">✦</span><span>${escapar(ev.categoria)}${ev.gratis ? ' <span class="sello">Gratis</span>' : ""}</span></li>`);
    else if (ev.gratis) datos.push(`<li><span class="icono" aria-hidden="true">✦</span><span class="sello">Gratis</span></li>`);

    const url = enlaceEntradas(ev.entradas);
    const entradas = url
      ? `<a class="boton secundario" href="${escapar(url)}" target="_blank" rel="noopener">Entradas</a>`
      : "";

    const mas = otros.length
      ? `<div class="otros"><h3>Más planes ese día</h3><ul>${otros.map((o) => `
          <li><a href="${escapar(o.enlace)}" target="_blank" rel="noopener">
            ${o.imagen ? `<img src="${escapar(o.imagen)}" alt="" loading="lazy">` : ""}
            <span>${escapar(o.titulo)}<small>${escapar([o.ciudad, o.hora ? `${o.hora}h` : ""].filter(Boolean).join(" · "))}</small></span>
          </a></li>`).join("")}</ul></div>`
      : "";

    return `
      ${foto}
      <div class="ficha">
        ${titulo}
        <h2 id="ventana-titulo">${escapar(ev.titulo)}</h2>
        <ul class="datos">${datos.join("")}</ul>
        ${ev.texto ? `<p class="ficha-texto">${escapar(ev.texto)}</p>` : ""}
        <div class="botones">
          <a class="boton" href="${escapar(ev.enlace)}" target="_blank" rel="noopener">Ver el plan</a>
          ${entradas}
          <button class="boton secundario" type="button" data-compartir="${n}">Compartir</button>
        </div>
        ${mas}
      </div>`;
  }

  function avisar(texto) {
    const a = $("#aviso");
    a.textContent = texto;
    a.classList.add("visible");
    clearTimeout(avisar.t);
    avisar.t = setTimeout(() => a.classList.remove("visible"), 2600);
  }

  function abrir(n, desdeClick) {
    if (!estado.reparto[n]) return;
    if (!sePuedeAbrir(n)) {
      if (desdeClick) {
        const faltan = diasEntre(estado.hoy, diaDeAdviento(n));
        avisar(faltan === 1 ? "Esta casilla se abre mañana" : `Esta casilla se abre dentro de ${faltan} días`);
      }
      return;
    }
    marcarAbierta(n);
    $("#ventana-cuerpo").innerHTML = fichaHTML(n);
    const v = $("#ventana");
    if (!v.open) v.showModal();
    if (desdeClick) history.replaceState(null, "", `${location.pathname}${location.search}#dia-${n}`);
    pintarCalendario();
  }

  async function compartir(n) {
    const { principal, idea } = estado.reparto[n];
    const url = `${location.origin}${location.pathname}#dia-${n}`;
    const nombre = principal ? principal.titulo : idea?.titulo;
    const titulo = nombre ? `Casilla ${n}: ${nombre}` : `Casilla ${n} del Calendario de Adviento`;
    try {
      if (navigator.share) {
        await navigator.share({ title: titulo, text: "Calendario de Adviento de De Mami a Mami", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      avisar("Enlace copiado");
    } catch {
      /* compartir cancelado */
    }
  }

  async function conTiempo(url, ms = 8000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }

  function limpiar(html) {
    const d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function resumen(texto, largo = 260) {
    if (texto.length <= largo) return texto;
    return texto.slice(0, largo).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "") + "…";
  }

  async function sumarRecientes(desde) {
    if (!desde) return [];
    const conocidos = new Set(estado.eventos.map((e) => e.id));
    const recibidos = await conTiempo(`${WEB}/wp-json/wp/v2/events?modified_after=${encodeURIComponent(desde)}&per_page=100&_fields=id,link,title,event-location,event-type`);
    if (!Array.isArray(recibidos)) return [];
    const lista = recibidos.filter((e) => !conocidos.has(e.id));
    if (!lista.length) return [];
    const ids = [...new Set(lista.flatMap((e) => [...(e["event-location"] || []), ...(e["event-type"] || [])]))];
    const [lugares, tipos] = await Promise.all([
      conTiempo(`${WEB}/wp-json/wp/v2/event-location?include=${ids.join(",")}&per_page=100&_fields=id,name`).catch(() => []),
      conTiempo(`${WEB}/wp-json/wp/v2/event-type?include=${ids.join(",")}&per_page=100&_fields=id,name`).catch(() => []),
    ]);
    const nombre = new Map([...lugares, ...tipos].map((t) => [t.id, limpiar(t.name)]));
    const detalles = await Promise.all(lista.map((e) =>
      conTiempo(`${WEB}/wp-json/get_event_details/v1/data/${e.id}/0`).catch(() => null)));
    // Este punto de la web no da bien la hora ni el día de fin: hasta la siguiente
    // revisión del calendario el evento nuevo entra como plan de un día y sin hora.
    return lista.map((e, i) => {
      const d = detalles[i];
      const inicio = d && /^\d{4}-\d{2}-\d{2}/.test(d.event_start_date || "") ? d.event_start_date.slice(0, 10) : null;
      if (!inicio) return null;
      // Sin foto o sin título no entra: la casilla se vería coja o en blanco.
      // Mismo criterio que el script que prepara los datos.
      if (!d.event_img_url || !limpiar(e.title?.rendered)) return null;
      const texto = limpiar(d.event_desc);
      return {
        id: e.id,
        titulo: limpiar(e.title?.rendered),
        enlace: e.link,
        inicio,
        fin: inicio,
        hora: null,
        hora_fin: null,
        lugar: limpiar(d.event_loc),
        ciudad: (e["event-location"] || []).map((id) => nombre.get(id)).filter(Boolean).join(", "),
        categoria: (e["event-type"] || []).map((id) => nombre.get(id)).filter(Boolean).join(", "),
        imagen: d.event_img_url || "",
        entradas: enlaceEntradas(d.event_tcket_url),
        organiza: limpiar(d.hosted_by),
        texto: resumen(texto),
        gratis: /\b(gratis|gratuit[oa]s?|entrada libre|sin coste)\b/i.test(texto),
      };
    }).filter(Boolean);
  }

  function mezclar(nuevos) {
    if (!nuevos.length) return false;
    const porId = new Map(estado.eventos.map((e) => [e.id, e]));
    for (const ev of nuevos) porId.set(ev.id, ev);
    estado.eventos = [...porId.values()];
    return true;
  }

  function pintarTodo() {
    pintarCuenta();
    pintarCiudades();
    repartir();
    pintarCalendario();
  }

  function abrirDesdeEnlace() {
    const m = location.hash.match(/^#dia-(\d{1,2})$/);
    if (m) abrir(Number(m[1]), false);
  }

  async function empezar() {
    estado.hoy = hoyEnMadrid();
    const [a, m] = estado.hoy.split("-").map(Number);
    estado.anio = m >= 10 ? a : a - 1;

    let datos = { eventos: [] };
    const sello = `v=${estado.hoy}-${new Date().getHours()}`;
    const fuentes = COPIA_SUBIDA_A_MANO
      ? [`${PLANES_AL_DIA}?${sello}`, `datos/eventos.json?${sello}`]
      : [`datos/eventos.json?${sello}`];
    let cargado = false;
    for (const fuente of fuentes) {
      try {
        datos = await conTiempo(fuente, 15000);
        cargado = true;
        break;
      } catch {
        /* probamos con la siguiente */
      }
    }
    if (!cargado) avisar("No se han podido cargar los planes");
    if (datos.anio) estado.anio = datos.anio;
    estado.eventos = datos.eventos || [];
    if (datos.actualizado) {
      const d = new Date(datos.actualizado);
      $("#actualizado").textContent = `Planes revisados el ${d.getDate()} de ${MESES[d.getMonth()]} a las ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}h.`;
    }
    pintarTodo();
    abrirDesdeEnlace();

    try {
      if (mezclar(await sumarRecientes(datos.ultimo_cambio_web))) {
        pintarCiudades();
        repartir();
        pintarCalendario();
      }
    } catch {
      /* si la web tarda, nos quedamos con la copia del día */
    }
  }

  document.addEventListener("click", (e) => {
    const cerrar = e.target.closest("[data-cerrar]");
    if (cerrar || e.target === $("#ventana")) $("#ventana").close();
    const comp = e.target.closest("[data-compartir]");
    if (comp) compartir(Number(comp.dataset.compartir));
  });

  $("#ventana").addEventListener("close", () => {
    if (location.hash) history.replaceState(null, "", `${location.pathname}${location.search}`);
  });

  window.addEventListener("hashchange", abrirDesdeEnlace);

  empezar();
})();
