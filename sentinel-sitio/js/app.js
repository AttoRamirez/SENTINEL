// SENTINEL: comportamiento de la interfaz.
// No hay servidor: los equipos son datos de demostración y las preferencias
// y alertas atendidas viven en localStorage.
(function () {
  "use strict";

  const PREFIJO = "sentinel-";

  function leer(clave, porDefecto) {
    try {
      const valor = localStorage.getItem(PREFIJO + clave);
      return valor === null ? porDefecto : JSON.parse(valor);
    } catch {
      // Modo privado de algunos navegadores o un valor corrupto: se usa el valor por defecto.
      return porDefecto;
    }
  }

  function guardar(clave, valor) {
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento disponible la interfaz sigue funcionando, solo no recuerda.
    }
  }

  const aviso = document.getElementById("aviso");
  let ocultarAviso;
  function avisar(mensaje) {
    if (!aviso) return;
    aviso.querySelector("span").textContent = mensaje;
    aviso.classList.add("visible");
    clearTimeout(ocultarAviso);
    ocultarAviso = setTimeout(() => aviso.classList.remove("visible"), 3500);
  }

  // Sonidos generados con Web Audio, sin archivos que descargar.
  // Cada nota: [frecuencia, duración en s, forma de onda, frecuencia final opcional].
  // Copia texto al portapapeles y avisa en pantalla y al lector de pantalla.
  async function copiarTexto(texto, mensaje, siFalla) {
    try {
      await navigator.clipboard.writeText(texto);
      sonar("copiar");
      avisar(mensaje);
    } catch {
      // file:// y algunos navegadores bloquean el portapapeles.
      sonar("pendiente");
      avisar(siFalla);
    }
  }

  const SONIDOS = {
    tecla: [[1200, 0.04, "triangle"]],
    critico: [[440, 0.12, "square"], [330, 0.2, "square"]],
    advertencia: [[587, 0.1, "triangle"], [494, 0.14, "triangle"]],
    informativo: [[784, 0.14, "sine"]],
    inicio: [[300, 0.45, "sine", 900]],
    exito: [[523, 0.08, "sine"], [659, 0.08, "sine"], [784, 0.18, "sine"]],
    deshacer: [[784, 0.08, "sine"], [659, 0.08, "sine"], [523, 0.16, "sine"]],
    copiar: [[1047, 0.05, "triangle"], [1319, 0.08, "triangle"]],
    generar: [[659, 0.05, "triangle"], [880, 0.05, "triangle"], [740, 0.05, "triangle"], [988, 0.1, "triangle"]],
    pendiente: [[698, 0.09, "triangle"], [0, 0.05], [698, 0.12, "triangle"]],
    encender: [[660, 0.04, "sine"], [990, 0.06, "sine"]],
    apagar: [[660, 0.04, "sine"], [440, 0.06, "sine"]],
    tema: [[900, 0.3, "sine", 400]],
    exportar: [[523, 0.06, "triangle"], [523, 0.06, "triangle"], [784, 0.14, "triangle"]],
    salir: [[392, 0.1, "sine"], [262, 0.22, "sine"]]
  };

  let audio;
  function sonar(nombre, ajusteFrecuencia = 1) {
    if (!leer("sonido", true)) return;
    const notas = SONIDOS[nombre];
    if (!notas) return;
    try {
      // Un solo contexto para toda la página: crear uno por sonido agota el límite del navegador.
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      let t = audio.currentTime;
      for (const [frecuencia, duracion, forma = "sine", final] of notas) {
        if (frecuencia > 0) {
          const osc = audio.createOscillator();
          const vol = audio.createGain();
          osc.type = forma;
          osc.frequency.setValueAtTime(frecuencia * ajusteFrecuencia, t);
          if (final) osc.frequency.exponentialRampToValueAtTime(final * ajusteFrecuencia, t + duracion);
          // La onda cuadrada suena más fuerte a igual volumen, por eso se baja.
          const pico = forma === "square" ? 0.05 : 0.14;
          vol.gain.setValueAtTime(0.0001, t);
          vol.gain.exponentialRampToValueAtTime(pico, t + 0.015);
          vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
          osc.connect(vol).connect(audio.destination);
          osc.start(t);
          osc.stop(t + duracion + 0.02);
        }
        t += duracion;
      }
    } catch {
      // Navegador sin Web Audio: la acción sigue, solo que sin sonido.
    }
  }

  function aplicarTema(tema) {
    const claro = tema === "claro" || (tema === "automatico" && matchMedia("(prefers-color-scheme: light)").matches);
    if (claro) document.documentElement.setAttribute("data-tema", "claro");
    else document.documentElement.removeAttribute("data-tema");
  }
  aplicarTema(leer("tema", "oscuro"));
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (leer("tema", "oscuro") === "automatico") aplicarTema("automatico");
  });

  // Grupo de botones donde solo uno queda activo (filtros y rangos).
  function grupoExclusivo(botones, alElegir) {
    botones.forEach((boton) => {
      boton.addEventListener("click", () => {
        botones.forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
        sonar("tecla");
        alElegir?.(boton);
      });
    });
  }

  const botonMenu = document.querySelector(".boton-menu");
  function cerrarMenu() {
    document.body.classList.remove("menu-abierto");
    botonMenu?.setAttribute("aria-expanded", "false");
  }
  botonMenu?.addEventListener("click", () => {
    const abierto = document.body.classList.toggle("menu-abierto");
    botonMenu.setAttribute("aria-expanded", String(abierto));
    sonar("tecla");
  });
  document.querySelector(".velo")?.addEventListener("click", cerrarMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarMenu();
  });

  const ALERTAS = {
    disco: { titulo: "Disco al 88 %", equipo: "Portátil Lenovo", equipoId: "lenovo", nivel: "critico", historial: [52, 58, 61, 67, 74, 81, 88], recomendacion: "Libere espacio o cambie el disco. Por encima del 90 % el sistema se vuelve lento y puede fallar al actualizarse." },
    sectores: { titulo: "5 sectores dañados", equipo: "Portátil Lenovo", equipoId: "lenovo", nivel: "critico", historial: [0, 0, 1, 1, 3, 4, 5], recomendacion: "Haga una copia de seguridad hoy. Los sectores dañados suelen aumentar y anuncian el fallo del disco." },
    temperatura: { titulo: "Temperatura de 78 °C", equipo: "PC Escritorio", equipoId: "escritorio", nivel: "advertencia", historial: [60, 62, 66, 70, 72, 75, 78], recomendacion: "Limpie los ventiladores y revise que las rejillas no estén tapadas. El umbral configurado es 75 °C." },
    ram: { titulo: "RAM al 91 %", equipo: "Servidor NAS", equipoId: "nas", nivel: "advertencia", historial: [70, 74, 78, 80, 85, 88, 91], recomendacion: "Cierre servicios que no use o amplíe la memoria. Con la RAM llena el equipo empieza a usar el disco como memoria." },
    bateria: { titulo: "Batería con 412 ciclos", equipo: "Portátil Lenovo", equipoId: "lenovo", nivel: "advertencia", historial: [380, 386, 392, 398, 403, 408, 412], recomendacion: "La batería conserva el 72 % de su capacidad. Evite dejarla al 100 % conectada todo el día." },
    conexion: { titulo: "Agente sin conexión", equipo: "Tableta", equipoId: "tableta", nivel: "informativo", historial: [1, 1, 1, 1, 1, 1, 0], recomendacion: "La tableta no reporta datos desde ayer. Verifique que tenga internet y que el agente siga instalado." }
  };
  const COLOR_NIVEL = { critico: "c-crit", advertencia: "c-warn", informativo: "c-acc2" };

  function alertasAtendidas() {
    return leer("atendidas", []).filter((id) => id in ALERTAS);
  }

  function actualizarContador() {
    const pendientes = Object.keys(ALERTAS).length - alertasAtendidas().length;
    document.querySelectorAll(".contador").forEach((el) => {
      el.textContent = pendientes > 0 ? String(pendientes) : "";
    });
    document.querySelectorAll("[data-alertas-activas]").forEach((el) => {
      el.textContent = String(pendientes);
    });
  }
  actualizarContador();

  const botonAnalizar = document.getElementById("analizar");
  if (botonAnalizar) {
    const progreso = document.getElementById("progreso-analisis");
    botonAnalizar.addEventListener("click", () => {
      botonAnalizar.disabled = true;
      botonAnalizar.textContent = "Analizando 8 equipos...";
      progreso.classList.remove("activo");
      void progreso.offsetWidth; // reinicia la animación si se pulsa otra vez
      progreso.classList.add("activo");
      sonar("inicio");
      setTimeout(() => {
        botonAnalizar.disabled = false;
        botonAnalizar.textContent = "Analizar ahora";
        progreso.classList.remove("activo");
        sonar("exito");
        avisar("Análisis terminado: 5 equipos sanos y 3 con riesgo.");
      }, 2500);
    });
  }

  const buscador = document.getElementById("buscar-equipo");
  if (buscador) {
    const resultado = document.getElementById("resultado-filtro");
    let filtro = "todos";
    const filtrar = () => {
      const texto = buscador.value.trim().toLowerCase();
      let visibles = 0;
      document.querySelectorAll("[data-equipo]").forEach((el) => {
        const { nombre, estado, plataforma } = el.dataset;
        const pasaFiltro = filtro === "todos" || (filtro === "riesgo" ? estado !== "normal" : plataforma === filtro);
        const visible = pasaFiltro && nombre.toLowerCase().includes(texto);
        el.classList.toggle("oculto", !visible);
        // Las filas de la tabla repiten los mismos equipos de las tarjetas; solo se cuentan una vez.
        if (visible && el.tagName !== "TR") visibles++;
      });
      resultado.textContent = visibles === 1 ? "1 equipo" : `${visibles} equipos`;
    };
    buscador.addEventListener("input", filtrar);
    grupoExclusivo(document.querySelectorAll("[data-filtro]"), (chip) => {
      filtro = chip.dataset.filtro;
      filtrar();
    });
  }

  const detalle = document.getElementById("detalle-alerta");
  if (detalle) {
    const botonesAlerta = document.querySelectorAll("[data-alerta]");
    const botonAtender = document.getElementById("atender");
    let actual = "disco";

    const marcarAtendidas = () => {
      const atendidas = alertasAtendidas();
      botonesAlerta.forEach((b) => b.classList.toggle("atendida", atendidas.includes(b.dataset.alerta)));
    };

    const mostrar = (id) => {
      const alerta = ALERTAS[id];
      actual = id;
      detalle.className = `tarjeta detalle ${COLOR_NIVEL[alerta.nivel]}`;
      detalle.querySelector("h2").textContent = alerta.titulo;
      detalle.querySelector(".equipo-nombre").textContent = alerta.equipo;
      detalle.querySelector(".recomendacion p").textContent = alerta.recomendacion;
      document.getElementById("ver-diagnostico").href = `diagnostico.html?equipo=${alerta.equipoId}`;
      const maximo = Math.max(...alerta.historial) || 1;
      detalle.querySelectorAll(".barras-7 i").forEach((barra, i) => {
        barra.style.height = `${Math.max(8, Math.round((alerta.historial[i] / maximo) * 100))}%`;
      });
      const hecha = alertasAtendidas().includes(id);
      botonAtender.disabled = hecha;
      botonAtender.textContent = hecha ? "Alerta ya atendida" : "Marcar como atendida";
      botonesAlerta.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.alerta === id)));
    };

    botonesAlerta.forEach((boton) => {
      boton.addEventListener("click", () => {
        mostrar(boton.dataset.alerta);
        sonar(ALERTAS[boton.dataset.alerta].nivel);
        if (window.innerWidth <= 900) detalle.scrollIntoView({ behavior: "smooth" });
      });
    });

    botonAtender.addEventListener("click", () => {
      const atendidas = alertasAtendidas();
      if (!atendidas.includes(actual)) guardar("atendidas", [...atendidas, actual]);
      marcarAtendidas();
      actualizarContador();
      mostrar(actual);
      sonar("exito");
      avisar(`Alerta "${ALERTAS[actual].titulo}" marcada como atendida.`);
    });

    document.getElementById("copiar-alerta").addEventListener("click", () => {
      const a = ALERTAS[actual];
      const texto = `${a.titulo} · ${a.equipo} · nivel ${a.nivel}\nRecomendación: ${a.recomendacion}`;
      copiarTexto(texto, `Datos de la alerta "${a.titulo}" copiados.`, "No se pudo copiar. Seleccione el texto de la alerta y use Ctrl+C.");
    });

    document.getElementById("reiniciar-alertas").addEventListener("click", () => {
      guardar("atendidas", []);
      marcarAtendidas();
      actualizarContador();
      mostrar(actual);
      sonar("deshacer");
      avisar("Las 6 alertas volvieron a quedar pendientes.");
    });

    grupoExclusivo(document.querySelectorAll("[data-nivel]"), (chip) => {
      const nivel = chip.dataset.nivel;
      botonesAlerta.forEach((b) => {
        b.parentElement.hidden = nivel !== "todas" && ALERTAS[b.dataset.alerta].nivel !== nivel;
      });
    });

    marcarAtendidas();
    mostrar(actual);
  }

  const exportar = document.getElementById("exportar");
  if (exportar) {
    const tituloVista = document.getElementById("titulo-vista");
    document.querySelectorAll("input[name='tipo-informe']").forEach((opcion) => {
      opcion.addEventListener("change", () => {
        tituloVista.textContent = `Vista previa: ${opcion.dataset.nombre.toLowerCase()}`;
        sonar("tecla");
      });
    });
    grupoExclusivo(document.querySelectorAll("[data-rango]"));
    document.getElementById("equipos-informe").addEventListener("change", () => sonar("tecla"));
    exportar.addEventListener("click", () => {
      sonar("exportar");
      avisar('Se abrirá la ventana de impresión. Elija "Guardar como PDF".');
      setTimeout(() => window.print(), 600);
    });
  }

  const codigo = document.getElementById("codigo");
  if (codigo) {
    const VIGENCIA = 600; // segundos que dura un código de vinculación
    const reloj = document.getElementById("reloj");
    const anilloReloj = document.getElementById("anillo-reloj");
    const circunferencia = parseFloat(anilloReloj.getAttribute("stroke-dasharray"));
    let restante = VIGENCIA;

    const pintarReloj = () => {
      const minutos = String(Math.floor(restante / 60)).padStart(2, "0");
      const segundos = String(restante % 60).padStart(2, "0");
      reloj.textContent = `${minutos}:${segundos}`;
      anilloReloj.style.strokeDashoffset = String(circunferencia * (1 - restante / VIGENCIA));
    };
    const nuevoCodigo = () => {
      codigo.textContent = `SNT-${Math.floor(1000 + Math.random() * 9000)}`;
      restante = VIGENCIA;
      pintarReloj();
    };

    setInterval(() => {
      restante -= 1;
      if (restante <= 0) nuevoCodigo();
      else pintarReloj();
    }, 1000);
    pintarReloj();

    document.getElementById("copiar").addEventListener("click", () => {
      const texto = codigo.textContent;
      copiarTexto(texto, `Código ${texto} copiado.`, `Copie el código a mano: ${texto}`);
    });
    document.getElementById("generar").addEventListener("click", () => {
      nuevoCodigo();
      sonar("generar");
      avisar(`Nuevo código generado: ${codigo.textContent}`);
    });
    document.querySelectorAll("[data-descarga]").forEach((boton) => {
      boton.addEventListener("click", () => {
        sonar("pendiente");
        avisar(`Versión de demostración: el agente para ${boton.dataset.descarga} aún no se puede descargar.`);
      });
    });
  }

  const formulario = document.getElementById("form-ajustes");
  if (formulario) {
    const campos = formulario.elements;
    const preferencias = leer("ajustes", {});
    for (const [nombre, valor] of Object.entries(preferencias)) {
      const campo = campos.namedItem(nombre);
      if (!campo) continue;
      if (campo instanceof RadioNodeList) campo.value = valor;
      else if (campo.type === "checkbox") campo.checked = Boolean(valor);
      else campo.value = valor;
    }
    campos.sonido.checked = leer("sonido", true);
    campos.tema.value = leer("tema", "oscuro");

    const mostrarValor = (rango) => {
      document.getElementById(`${rango.id}-valor`).textContent = rango.value + rango.dataset.unidad;
    };
    formulario.querySelectorAll("input[type='range']").forEach((rango) => {
      mostrarValor(rango);
      rango.addEventListener("input", () => mostrarValor(rango));
      // El tono sube con el valor para que el umbral también se "escuche".
      rango.addEventListener("change", () => sonar("tecla", rango.value / 75));
    });

    formulario.querySelectorAll("input[type='checkbox']").forEach((interruptor) => {
      interruptor.addEventListener("change", () => {
        // El sonido se aplica al momento para poder oír el cambio sin guardar.
        if (interruptor.name === "sonido") guardar("sonido", interruptor.checked);
        sonar(interruptor.checked ? "encender" : "apagar");
      });
    });

    formulario.querySelectorAll("input[name='tema']").forEach((opcion) => {
      opcion.addEventListener("change", () => {
        aplicarTema(opcion.value);
        sonar("tema");
      });
    });

    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const datos = {};
      for (const campo of campos) {
        if (!campo.name || campo.name === "sonido" || campo.name === "tema") continue;
        datos[campo.name] = campo.type === "checkbox" ? campo.checked : campo.value;
      }
      guardar("ajustes", datos);
      guardar("tema", campos.tema.value);
      sonar("exito");
      avisar("Cambios guardados en este navegador.");
    });

    document.getElementById("cerrar-sesion").addEventListener("click", () => {
      sonar("salir");
      avisar("Versión de demostración: no hay una sesión real que cerrar.");
    });
  }

  // ---------- Diagnóstico de cada equipo (diagnostico.html?equipo=id) ----------
  const bloquesDiag = document.querySelectorAll("[data-diag]");
  if (bloquesDiag.length) {
    const id = new URLSearchParams(location.search).get("equipo") || "lenovo";
    const elegido = [...bloquesDiag].find((b) => b.dataset.diag === id);
    bloquesDiag.forEach((b) => { b.hidden = b !== elegido; });
    if (elegido) {
      document.title = `Diagnóstico: ${elegido.dataset.nombre} · SENTINEL`;
    } else {
      document.querySelector("[data-diag-error]").hidden = false;
    }
    document.querySelectorAll("[data-copiar-ficha]").forEach((boton) => {
      boton.addEventListener("click", () => {
        const bloque = boton.closest("[data-diag]");
        const filas = [...bloque.querySelectorAll("tbody tr")].map((tr) => {
          const [componente, detalle, estado] = [...tr.cells].map((c) => c.textContent.trim());
          return `${componente}: ${detalle} (${estado})`;
        });
        const texto = [bloque.dataset.nombre, bloque.querySelector(".meta").textContent, ...filas].join("\n");
        copiarTexto(texto, `Datos de ${bloque.dataset.nombre} copiados.`, "No se pudo copiar. Seleccione la ficha del equipo y use Ctrl+C.");
      });
    });
  }
})();
