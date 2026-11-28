const SEGUNDOS_POR_PREGUNTA = 30;

const PREGUNTAS = [
  {
    texto: "1. El interés compuesto calcula interés sobre...",
    opciones: ["Solo impuestos", "Solo capital inicial siempre", "Capital e intereses acumulados", "Inventario"],
    correcta: 2,
    explicacion: "El interés compuesto se calcula sobre el capital más los intereses generados previamente, por eso el crecimiento es exponencial."
  },
  {
    texto: "2. El valor presente permite...",
    opciones: ["Comparar flujos en distintos momentos", "Contratar personal", "Segmentar", "Crear organigramas"],
    correcta: 0,
    explicacion: "El valor presente descuenta flujos futuros a valor de hoy, permitiendo compararlos en un mismo momento."
  },
  {
    texto: "3. Un VPN positivo suele indicar...",
    opciones: ["Destrucción segura de valor", "Creación de valor bajo los supuestos", "Inflación", "Ausencia de riesgo"],
    correcta: 1,
    explicacion: "VPN > 0 significa que el proyecto agrega valor, siempre según los supuestos del flujo de efectivo y la tasa de descuento."
  },
  {
    texto: "4. La TIR es la tasa que...",
    opciones: ["Maximiza ventas", "Fija salario", "Iguala activo/pasivo", "Hace VPN igual a cero"],
    correcta: 3,
    explicacion: "La TIR es la tasa de descuento que hace que el VPN del proyecto sea exactamente cero."
  },
  {
    texto: "5. Una AFORE administra...",
    opciones: ["Fondos para el retiro", "Aduanas", "Marcas", "Inventarios"],
    correcta: 0,
    explicacion: "Las AFORES son administradoras de fondos para el retiro; gestionan las cuentas individuales de los trabajadores."
  },
  {
    texto: "6. Un estudio descriptivo busca...",
    opciones: ["Probar causalidad necesariamente", "Fijar precios", "Caracterizar un fenómeno", "Calcular impuestos"],
    correcta: 2,
    explicacion: "El estudio descriptivo especifica propiedades y caracteriza el fenómeno; no prueba causalidad por sí mismo."
  },
  {
    texto: "7. Una muestra es...",
    opciones: ["Todo el universo", "Subconjunto de la población", "Una tasa", "Un pasivo"],
    correcta: 1,
    explicacion: "La muestra es un subconjunto representativo de la población (universo) del que se recolectan los datos."
  },
  {
    texto: "8. La observación es...",
    opciones: ["Técnica de recolección", "Sociedad mercantil", "Cuenta", "Estrategia de precio"],
    correcta: 0,
    explicacion: "La observación es una técnica de recolección de datos: registrar sistemáticamente lo que ocurre."
  },
  {
    texto: "9. La dispersión indica...",
    opciones: ["Liderazgo", "Tamaño de empresa", "Misión", "Separación de datos respecto al centro"],
    correcta: 3,
    explicacion: "La dispersión mide qué tan alejados o agrupados están los datos respecto a su valor central (media, mediana)."
  },
  {
    texto: "10. El gráfico de control ayuda a...",
    opciones: ["Definir marca", "Reclutar", "Vigilar estabilidad del proceso", "Registrar capital"],
    correcta: 2,
    explicacion: "El gráfico de control monitorea la variabilidad de un proceso a lo largo del tiempo y detecta cuando sale de control."
  }
];

const STATS_KEY = "quizFyM_stats_v1";
const LETRAS = ["A", "B", "C", "D"];
const $ = id => document.getElementById(id);

let actual = 0;
let aciertos = 0;
let respondida = false;
let resultados = [];
let tiempoRestante = SEGUNDOS_POR_PREGUNTA;
let temporizador = null;
let inicioQuiz = 0;

function cargarStats() {
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY));
    if (s && typeof s === "object") {
      return { best: s.best ?? null, attempts: s.attempts ?? 0, history: Array.isArray(s.history) ? s.history : [] };
    }
  } catch (e) { /* stats corruptas: se reinician */ }
  return { best: null, attempts: 0, history: [] };
}

function guardarStats(stats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

function mostrarToast(texto) {
  const t = $("toast");
  t.textContent = texto;
  t.classList.add("visible");
  setTimeout(() => t.classList.remove("visible"), 2200);
}

function irAPantalla(nombre) {
  ["pantalla-inicio", "pantalla-quiz", "pantalla-resultado"].forEach(id => {
    $(id).classList.toggle("oculto", id !== nombre);
  });
}

function pintarInicio() {
  const stats = cargarStats();
  $("inicio-record").textContent = stats.best === null ? "—" : `${stats.best}/10`;
  $("inicio-intentos").textContent = stats.attempts;

  const bloque = $("bloque-historial");
  const lista = $("lista-historial");
  lista.innerHTML = "";
  if (stats.history.length === 0) {
    bloque.classList.add("oculto");
    return;
  }
  bloque.classList.remove("oculto");
  stats.history.slice(0, 5).forEach(item => {
    const li = document.createElement("li");
    const fecha = new Date(item.date);
    const cuando = isNaN(fecha) ? "" : fecha.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
    li.innerHTML = `<span>${item.score}/${item.total}</span><span>${cuando}</span>`;
    lista.appendChild(li);
  });
}

function iniciarQuiz() {
  actual = 0;
  aciertos = 0;
  resultados = [];
  inicioQuiz = Date.now();
  irAPantalla("pantalla-quiz");
  mostrarPregunta();
}

function detenerTemporizador() {
  if (temporizador) {
    clearInterval(temporizador);
    temporizador = null;
  }
}

function pintarTiempo() {
  const pct = Math.max(0, (tiempoRestante / SEGUNDOS_POR_PREGUNTA) * 100);
  const barra = $("tiempo-restante");
  barra.style.width = `${pct}%`;
  barra.classList.toggle("urgente", tiempoRestante <= 10);
  $("texto-tiempo").textContent = `${Math.ceil(Math.max(0, tiempoRestante))} s`;
}

function iniciarTemporizador() {
  detenerTemporizador();
  tiempoRestante = SEGUNDOS_POR_PREGUNTA;
  pintarTiempo();
  temporizador = setInterval(() => {
    tiempoRestante -= 0.1;
    if (tiempoRestante <= 0) {
      tiempoRestante = 0;
      pintarTiempo();
      detenerTemporizador();
      agotado();
    } else {
      pintarTiempo();
    }
  }, 100);
}

function mostrarPregunta() {
  respondida = false;
  const p = PREGUNTAS[actual];
  $("contador").textContent = `Pregunta ${actual + 1} de ${PREGUNTAS.length}`;
  $("marcador").textContent = `${aciertos} aciertos`;
  $("barra").style.width = `${(actual / PREGUNTAS.length) * 100}%`;
  $("texto-pregunta").textContent = p.texto;
  $("retro").className = "retroalimentacion";
  $("btn-siguiente").disabled = true;
  $("btn-siguiente").textContent = actual === PREGUNTAS.length - 1 ? "Ver resultado" : "Siguiente";

  const cont = $("opciones");
  cont.innerHTML = "";
  p.opciones.forEach((op, i) => {
    const btn = document.createElement("button");
    btn.className = "opcion";
    btn.innerHTML = `<span class="letra">${LETRAS[i]})</span><span>${op}</span>`;
    btn.addEventListener("click", () => responder(i, btn));
    cont.appendChild(btn);
  });

  iniciarTemporizador();
}

function revelarRespuestas(indiceElegido, correcto) {
  const p = PREGUNTAS[actual];
  const botones = document.querySelectorAll(".opcion");
  botones.forEach((b, i) => {
    b.disabled = true;
    if (i === p.correcta) b.classList.add("correcta");
  });
  if (indiceElegido !== null && !correcto) {
    botones[indiceElegido].classList.add("incorrecta");
  }
}

function responder(indice, _btn) {
  if (respondida) return;
  respondida = true;
  detenerTemporizador();
  const p = PREGUNTAS[actual];
  const correcto = indice === p.correcta;
  if (correcto) aciertos++;
  resultados.push(correcto);

  revelarRespuestas(indice, correcto);

  const retro = $("retro");
  retro.classList.add("visible", correcto ? "ok" : "mal");
  retro.textContent = (correcto ? "✅ ¡Correcto! " : "❌ Incorrecto. ") + p.explicacion;

  $("marcador").textContent = `${aciertos} aciertos`;
  $("btn-siguiente").disabled = false;
}

function agotado() {
  if (respondida) return;
  respondida = true;
  resultados.push(false);

  revelarRespuestas(null, false);

  const p = PREGUNTAS[actual];
  const retro = $("retro");
  retro.classList.add("visible", "mal");
  retro.textContent = `⏰ Se acabó el tiempo. ${p.explicacion}`;

  $("btn-siguiente").disabled = false;
}

$("btn-siguiente").addEventListener("click", () => {
  if (actual < PREGUNTAS.length - 1) {
    actual++;
    mostrarPregunta();
  } else {
    finalizarQuiz();
  }
});

function finalizarQuiz() {
  detenerTemporizador();
  const total = PREGUNTAS.length;
  const segundos = Math.round((Date.now() - inicioQuiz) / 1000);
  const stats = cargarStats();

  const esRecord = stats.best === null || aciertos > stats.best;
  if (esRecord) stats.best = aciertos;
  stats.attempts += 1;
  stats.history.unshift({ score: aciertos, total, date: new Date().toISOString(), timeSec: segundos });
  stats.history = stats.history.slice(0, 10);
  guardarStats(stats);

  irAPantalla("pantalla-resultado");
  $("res-puntaje").textContent = `${aciertos} / ${total}`;
  $("res-record").classList.toggle("oculto", !esRecord);
  $("res-tiempo").textContent = `Tiempo total: ${Math.floor(segundos / 60)}m ${segundos % 60}s`;

  let emoji, mensaje;
  if (aciertos >= 9)      { emoji = "🏆"; mensaje = "¡Excelente! Dominas los conceptos."; }
  else if (aciertos >= 7) { emoji = "👍"; mensaje = "¡Buen resultado! Repasa los detalles que fallaste."; }
  else if (aciertos >= 5) { emoji = "📚"; mensaje = "Aprobado, pero conviene repasar los temas."; }
  else                    { emoji = "🔁"; mensaje = "Necesitas repasar los temas. ¡Inténtalo de nuevo!"; }
  $("res-emoji").textContent = emoji;
  $("res-mensaje").textContent = mensaje;

  const resumen = $("res-resumen");
  resumen.innerHTML = "";
  PREGUNTAS.forEach((p, i) => {
    const fila = document.createElement("div");
    fila.className = "fila " + (resultados[i] ? "acierto" : "fallo");
    fila.innerHTML = resultados[i]
      ? `✅ <strong>${i + 1}</strong> — Correcta`
      : `❌ <strong>${i + 1}</strong> — Correcta: ${p.opciones[p.correcta]}`;
    resumen.appendChild(fila);
  });
}

$("btn-comenzar").addEventListener("click", iniciarQuiz);
$("btn-reintentar").addEventListener("click", iniciarQuiz);
$("btn-inicio").addEventListener("click", () => {
  pintarInicio();
  irAPantalla("pantalla-inicio");
});
$("btn-salir").addEventListener("click", () => {
  detenerTemporizador();
  pintarInicio();
  irAPantalla("pantalla-inicio");
});
$("btn-limpiar").addEventListener("click", () => {
  guardarStats({ best: null, attempts: 0, history: [] });
  pintarInicio();
  mostrarToast("Historial eliminado");
});

$("btn-compartir").addEventListener("click", async () => {
  const texto = `Obtuve ${aciertos}/${PREGUNTAS.length} en el Quiz de Finanzas y Metodología 🎯`;
  if (navigator.share) {
    try {
      await navigator.share({ title: "Quiz Finanzas y Metodología", text: texto });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(texto);
    mostrarToast("Resultado copiado al portapapeles");
  } catch (e) {
    mostrarToast(texto);
  }
});

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

pintarInicio();
