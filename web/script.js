"use strict";

let datos = [];
let graficaLagrange = null;
let graficaSpline = null;
let graficaBiseccion = null;
let graficaDerivada = null;
let graficaTrapecio = null;
let graficaSimpson = null;
let graficaEuler = null;
let graficaRk4 = null;
let splinesActuales = [];

const COLORES = {
  guinda: "#e11d48",
  guindaSuave: "rgba(225, 29, 72, 0.14)",
  dorado: "#c69a2b",
  marino: "#1c2b3a",
  verde: "#059669"
};

const $ = (id) => document.getElementById(id);

function numero(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
  if (v === null || v === undefined || String(v).trim() === "") return NaN;

  let s = String(v).trim().replace(/\s/g, "");

  if (s.includes(",") && !s.includes(".")) s = s.replace(",", ".");
  else if (s.includes(",") && s.includes(".")) s = s.replace(/,/g, "");

  return Number(s);
}

function fmt(v, dec = 6) {
  if (!Number.isFinite(v)) return "No definido";
  return Number(v.toPrecision(dec)).toString();
}

function mensaje(id, texto, error = false) {
  const el = $(id);
  if (!el) return;
  el.textContent = texto;
  el.classList.toggle("error", error);
  if (error) el.classList.remove("success");
}

/* =========================================================
   MEJORA VISUAL AUTOMÁTICA: ETIQUETAS EN CADA CAJA Y TABLA X/Y
   ========================================================= */
function inicializarEtiquetasYTabla() {
  const etiquetas = {
    tiempoLagrange: "Tiempo t a evaluar",
    tiempoSpline: "Tiempo t a evaluar",
    intervaloBiseccion: "Intervalo [t₀, t₁]",
    frecuenciaObjetivo: "Frecuencia objetivo (Hz)",
    toleranciaBiseccion: "Tolerancia",
    tiempoDerivada: "Tiempo t a evaluar",
    pasoDerivada: "Paso h",
    trapecioA: "Límite inferior (a)",
    trapecioB: "Límite superior (b)",
    trapecioN: "Subintervalos (n)",
    simpsonA: "Límite inferior (a)",
    simpsonB: "Límite superior (b)",
    simpsonN: "Subintervalos par (n)",
    eulerFuncion: "Ecuación dy/dt = f(t, y)",
    eulerT0: "Tiempo inicial (t₀)",
    eulerY0: "Valor inicial (y₀)",
    eulerTmax: "Tiempo final (t_max)",
    eulerH: "Tamaño de paso (h)",
    rk4Funcion: "Ecuación dy/dt = f(t, y)",
    rk4T0: "Tiempo inicial (t₀)",
    rk4Y0: "Valor inicial (y₀)",
    rk4Tmax: "Tiempo final (t_max)",
    rk4H: "Tamaño de paso (h)"
  };

  Object.entries(etiquetas).forEach(([id, texto]) => {
    const input = $(id);
    if (!input || input.dataset.conEtiqueta) return;
    input.dataset.conEtiqueta = "1";

    const grupo = document.createElement("div");
    grupo.style.display = "flex";
    grupo.style.flexDirection = "column";
    grupo.style.alignItems = "flex-start";
    grupo.style.gap = "4px";

    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = texto;
    label.style.fontSize = "0.78rem";
    label.style.fontWeight = "600";
    label.style.color = "#475569";

    input.parentNode.insertBefore(grupo, input);
    grupo.appendChild(label);
    grupo.appendChild(input);
  });

  // Alinea los botones de calcular con las cajitas con etiqueta
  document.querySelectorAll(".calc-controls").forEach(contenedor => {
    contenedor.style.alignItems = "flex-end";
  });

  // Prepara la tabla de datos cargados (X, Y) visible al subir Excel
  const cuerpo = $("cuerpoTabla");
  if (cuerpo) {
    const tabla = cuerpo.closest("table");
    if (tabla && !tabla.dataset.preparada) {
      tabla.dataset.preparada = "1";
      tabla.classList.remove("hidden");

      const wrap = document.createElement("div");
      wrap.id = "contenedorTablaExcel";
      wrap.className = "table-wrap hidden";
      wrap.style.maxWidth = "740px";
      wrap.style.margin = "14px auto 0 auto";

      const thead = document.createElement("thead");
      thead.innerHTML = `
        <tr>
          <th colspan="3" style="background:#e2e8f0; color:#0f172a; font-size:0.92rem;">Datos Cargados (X = Tiempo, Y = Frecuencia)</th>
        </tr>
        <tr>
          <th>#</th>
          <th>X (Tiempo)</th>
          <th>Y (Frecuencia)</th>
        </tr>
      `;
      tabla.insertBefore(thead, cuerpo);

      tabla.parentNode.insertBefore(wrap, tabla);
      wrap.appendChild(tabla);
    }
  }
}

document.addEventListener("DOMContentLoaded", inicializarEtiquetasYTabla);

function limpiarResultados() {
  [
    "resultadoLagrange", "resultadoSpline", "resultadoBiseccion",
    "resultadoDerivada", "resultadoTrapecio", "resultadoSimpson",
    "resultadoEuler", "resultadoRk4",
    "polinomioLagrange", "polinomiosSpline"
  ].forEach(id => {
    if ($(id)) $(id).replaceChildren();
  });

  if ($("tablaIteraciones")) {
    $("tablaIteraciones").innerHTML =
      '<tr><td colspan="6" class="empty">Aún no se ha ejecutado bisección.</td></tr>';
  }
  if ($("tablaEuler")) {
    $("tablaEuler").innerHTML =
      '<tr><td colspan="3" class="empty">Aún no se ha ejecutado el cálculo.</td></tr>';
  }
  if ($("tablaRk4")) {
    $("tablaRk4").innerHTML =
      '<tr><td colspan="3" class="empty">Aún no se ha ejecutado el cálculo.</td></tr>';
  }

  [
    "graficaLagrange", "graficaSpline", "graficaBiseccion",
    "graficaDerivada", "graficaTrapecio", "graficaSimpson",
    "graficaEuler", "graficaRk4"
  ].forEach(destruirGrafica);
}

function destruirGrafica(id) {
  const mapa = {
    graficaLagrange,
    graficaSpline,
    graficaBiseccion,
    graficaDerivada,
    graficaTrapecio,
    graficaSimpson,
    graficaEuler,
    graficaRk4
  };

  if (mapa[id]) mapa[id].destroy();

  if (id === "graficaLagrange") graficaLagrange = null;
  if (id === "graficaSpline") graficaSpline = null;
  if (id === "graficaBiseccion") graficaBiseccion = null;
  if (id === "graficaDerivada") graficaDerivada = null;
  if (id === "graficaTrapecio") graficaTrapecio = null;
  if (id === "graficaSimpson") graficaSimpson = null;
  if (id === "graficaEuler") graficaEuler = null;
  if (id === "graficaRk4") graficaRk4 = null;
}

function validarDatos(lista) {
  if (lista.length < 2) {
    throw new Error("Se necesitan al menos dos puntos numéricos.");
  }

  for (const p of lista) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      throw new Error("Hay valores vacíos o no numéricos en el archivo.");
    }
  }

  lista.sort((a, b) => a.x - b.x);

  for (let i = 1; i < lista.length; i++) {
    if (lista[i].x === lista[i - 1].x) {
      throw new Error(
        "Hay tiempos repetidos. Cada tiempo debe ser único para estos cálculos."
      );
    }
  }

  return lista;
}

function detectarColumnas(fila) {
  const nombres = fila.map(v => String(v ?? "").trim().toLowerCase());

  const idxTiempo = nombres.findIndex(s =>
    /tiempo|time|segundo|seconds|seg\b|^t$|^x$/.test(s)
  );

  const idxFrecuencia = nombres.findIndex(s =>
    /frecuencia|frequency|freq|hz|hertz|^y$/.test(s)
  );

  if (idxTiempo >= 0 && idxFrecuencia >= 0 && idxTiempo !== idxFrecuencia) {
    return { idxTiempo, idxFrecuencia, hayEncabezado: true };
  }

  return { idxTiempo: 0, idxFrecuencia: 1, hayEncabezado: false };
}

$("cargarExcel").addEventListener("click", async () => {
  inicializarEtiquetasYTabla();
  const archivo = $("archivoExcel").files[0];

  if (!archivo) {
    mensaje("estadoArchivo", "Selecciona un archivo Excel o CSV primero.", true);
    return;
  }

  if (typeof XLSX === "undefined") {
    mensaje(
      "estadoArchivo",
      "No se pudo cargar la librería Excel. Revisa tu conexión a internet.",
      true
    );
    return;
  }

  try {
    const extension = archivo.name.split(".").pop().toLowerCase();
    let libro;

    if (extension === "csv") {
      const texto = await archivo.text();
      libro = XLSX.read(texto, { type: "string" });
    } else {
      const buffer = await archivo.arrayBuffer();
      libro = XLSX.read(buffer, { type: "array" });
    }

    const hoja = libro.Sheets[libro.SheetNames[0]];
    const filas = XLSX.utils.sheet_to_json(hoja, {
      header: 1,
      defval: ""
    });

    if (!filas.length) {
      throw new Error("La primera hoja del archivo está vacía.");
    }

    const columnas = detectarColumnas(filas[0]);
    const inicio = columnas.hayEncabezado ? 1 : 0;

    const nuevosDatos = [];

    for (let i = inicio; i < filas.length; i++) {
      const fila = filas[i];
      if (!fila || fila.length === 0) continue;

      const x = numero(fila[columnas.idxTiempo]);
      const y = numero(fila[columnas.idxFrecuencia]);

      if (Number.isNaN(x) && Number.isNaN(y)) continue;

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new Error(
          `La fila ${i + 1} no tiene valores numéricos válidos en X e Y.`
        );
      }

      nuevosDatos.push({ x, y });
    }

    datos = validarDatos(nuevosDatos);
    limpiarResultados();
    mostrarDatos();
    prepararIntervalos();

    document.querySelectorAll(".method-card").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".method-panel").forEach(p => p.classList.add("hidden"));

    mensaje(
      "estadoArchivo",
      `Archivo "${archivo.name}" cargado correctamente (${datos.length} puntos X, Y).`,
      false
    );
    $("estadoArchivo").classList.add("success");
  } catch (e) {
    datos = [];
    mostrarDatos();
    prepararIntervalos();
    if ($("contenedorTablaExcel")) $("contenedorTablaExcel").classList.add("hidden");
    mensaje("estadoArchivo", e.message || "No se pudo leer el archivo.", true);
  }
});

function mostrarDatos() {
  const cuerpo = $("cuerpoTabla");
  const wrap = $("contenedorTablaExcel");
  if (!cuerpo) return;
  cuerpo.replaceChildren();

  if (!datos.length) {
    if (wrap) wrap.classList.add("hidden");
    return;
  }

  datos.forEach((p, i) => {
    const tr = document.createElement("tr");
    [i + 1, fmt(p.x), fmt(p.y)].forEach(valor => {
      const td = document.createElement("td");
      td.textContent = valor;
      tr.appendChild(td);
    });
    cuerpo.appendChild(tr);
  });

  if (wrap) wrap.classList.remove("hidden");
  if ($("cantidadPuntos")) $("cantidadPuntos").textContent = datos.length;
  if ($("tiempoMinimo")) $("tiempoMinimo").textContent = fmt(datos[0].x);
  if ($("tiempoMaximo")) $("tiempoMaximo").textContent = fmt(datos[datos.length - 1].x);
}

document.querySelectorAll(".method-card").forEach(boton => {
  boton.addEventListener("click", () => {
    inicializarEtiquetasYTabla();
    const metodo = boton.dataset.metodo;

    if (!datos.length && metodo !== "euler" && metodo !== "rk4") {
      mensaje("estadoArchivo", "Primero debes cargar un Excel con datos X e Y.", true);
      return;
    }

    document.querySelectorAll(".method-card").forEach(b => b.classList.remove("active"));
    boton.classList.add("active");

    document.querySelectorAll(".method-panel").forEach(p => p.classList.add("hidden"));

    const panel = {
      lagrange: "panelLagrange",
      splines: "panelSplines",
      biseccion: "panelBiseccion",
      derivada: "panelDerivada",
      trapecio: "panelTrapecio",
      simpson: "panelSimpson",
      euler: "panelEuler",
      rk4: "panelRk4"
    }[metodo];

    $(panel).classList.remove("hidden");

    if (metodo === "lagrange") ejecutarLagrange();
    if (metodo === "splines") ejecutarSplines();
    if (metodo === "biseccion") {
      construirSplines();
      dibujarGraficaBiseccion(null);
    }
    if (metodo === "derivada") {
      construirSplines();
      ejecutarDerivada();
    }
    if (metodo === "trapecio") {
      construirSplines();
      if (!$("trapecioA").value) $("trapecioA").value = datos[0].x;
      if (!$("trapecioB").value) $("trapecioB").value = datos[datos.length - 1].x;
      ejecutarTrapecio();
    }
    if (metodo === "simpson") {
      construirSplines();
      if (!$("simpsonA").value) $("simpsonA").value = datos[0].x;
      if (!$("simpsonB").value) $("simpsonB").value = datos[datos.length - 1].x;
      ejecutarSimpson();
    }
    if (metodo === "euler") ejecutarEuler();
    if (metodo === "rk4") ejecutarRk4();
  });
});

/* =========================
   LAGRANGE
========================= */

function lagrange(x) {
  const n = datos.length;
  for (let i = 0; i < n; i++) {
    if (Math.abs(x - datos[i].x) < 1e-12) return datos[i].y;
  }

  let subconjunto = datos;
  if (n > 15) {
    subconjunto = [...datos]
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
      .slice(0, 10)
      .sort((a, b) => a.x - b.x);
  }

  let total = 0;
  for (let i = 0; i < subconjunto.length; i++) {
    let termino = subconjunto[i].y;
    for (let j = 0; j < subconjunto.length; j++) {
      if (i !== j) {
        termino *= (x - subconjunto[j].x) / (subconjunto[i].x - subconjunto[j].x);
      }
    }
    total += termino;
  }

  return total;
}

function mostrarPolinomioLagrange() {
  const contenedor = $("polinomioLagrange");
  contenedor.replaceChildren();

  const titulo = document.createElement("div");
  titulo.className = "formula-item";
  titulo.textContent = datos.length > 15
    ? `Interpolación de Lagrange por ventana local (10 nodos cercanos de ${datos.length} puntos para evitar oscilaciones extremas).`
    : `P(x) = Σ yᵢ Lᵢ(x), con ${datos.length} puntos; grado máximo ${datos.length - 1}.`;
  contenedor.appendChild(titulo);

  const muestra = datos.slice(0, Math.min(datos.length, 8));
  muestra.forEach((p, i) => {
    let factores = "";
    for (let j = 0; j < muestra.length; j++) {
      if (i === j) continue;
      factores += ` · (x − ${fmt(muestra[j].x)}) / (${fmt(p.x)} − ${fmt(muestra[j].x)})`;
    }
    const item = document.createElement("div");
    item.className = "formula-item";
    item.textContent = `T${i}(x) = ${fmt(p.y)}${factores}`;
    contenedor.appendChild(item);
  });
}

function ejecutarLagrange() {
  if (!datos.length) return;

  mostrarPolinomioLagrange();

  const x = numero($("tiempoLagrange").value);

  if (Number.isFinite(x)) {
    const y = lagrange(x);
    mensaje(
      "resultadoLagrange",
      `Para t = ${fmt(x)}, el valor interpolado es f(t) ≈ ${fmt(y)}.`
    );
  } else {
    mensaje(
      "resultadoLagrange",
      "Ingresa un tiempo t arriba para estimar su valor interpolado."
    );
  }

  dibujarGraficaLagrange();
}

$("calcularLagrange").addEventListener("click", ejecutarLagrange);

function dibujarGraficaLagrange() {
  destruirGrafica("graficaLagrange");

  const xmin = datos[0].x;
  const xmax = datos[datos.length - 1].x;
  const curva = [];

  for (let i = 0; i <= 250; i++) {
    const x = xmin + (xmax - xmin) * i / 250;
    curva.push({ x, y: lagrange(x) });
  }

  graficaLagrange = new Chart($("graficaLagrange"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Interpolación de Lagrange",
          data: curva,
          showLine: true,
          pointRadius: 0,
          borderColor: COLORES.guinda,
          backgroundColor: COLORES.guinda,
          borderWidth: 2
        },
        {
          label: "Datos originales (X, Y)",
          data: datos,
          pointRadius: 4,
          showLine: false,
          borderColor: COLORES.marino,
          backgroundColor: COLORES.dorado,
          borderWidth: 1.5
        }
      ]
    },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia)")
  });
}

/* =========================
   SPLINES CÚBICOS NATURALES
========================= */

function construirSplines() {
  const n = datos.length;
  splinesActuales = [];

  if (n < 2) return;

  const h = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(datos[i + 1].x - datos[i].x);
  }

  const alpha = Array(n).fill(0);

  for (let i = 1; i < n - 1; i++) {
    alpha[i] =
      3 / h[i] * (datos[i + 1].y - datos[i].y) -
      3 / h[i - 1] * (datos[i].y - datos[i - 1].y);
  }

  const l = Array(n).fill(0);
  const mu = Array(n).fill(0);
  const z = Array(n).fill(0);
  const c = Array(n).fill(0);
  const b = Array(n - 1).fill(0);
  const d = Array(n - 1).fill(0);
  const a = datos.slice(0, n - 1).map(p => p.y);

  l[0] = 1;

  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (datos[i + 1].x - datos[i - 1].x) - h[i - 1] * mu[i - 1];

    if (l[i] === 0) throw new Error("No se pudo calcular el spline.");

    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }

  l[n - 1] = 1;
  c[n - 1] = 0;

  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (datos[j + 1].y - datos[j].y) / h[j] -
      h[j] * (c[j + 1] + 2 * c[j]) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }

  for (let i = 0; i < n - 1; i++) {
    splinesActuales.push({
      x0: datos[i].x,
      x1: datos[i + 1].x,
      a: a[i],
      b: b[i],
      c: c[i],
      d: d[i]
    });
  }

  return splinesActuales;
}

function indiceSpline(x) {
  const eps = 1e-12;
  if (x < datos[0].x - eps || x > datos[datos.length - 1].x + eps) return -1;

  for (let i = 0; i < splinesActuales.length; i++) {
    if (x >= splinesActuales[i].x0 - eps && x <= splinesActuales[i].x1 + eps) {
      return i;
    }
  }

  return -1;
}

function evaluarSplineEnTramo(s, x) {
  const dx = x - s.x0;
  return s.a + s.b * dx + s.c * dx * dx + s.d * dx * dx * dx;
}

function spline(x) {
  const i = indiceSpline(x);
  if (i < 0) throw new Error("El tiempo está fuera del rango de los datos.");

  return evaluarSplineEnTramo(splinesActuales[i], x);
}

function ejecutarSplines() {
  if (!datos.length) return;

  try {
    construirSplines();
    const contenedor = $("polinomiosSpline");
    contenedor.replaceChildren();

    splinesActuales.forEach((s, i) => {
      const item = document.createElement("div");
      item.className = "formula-item";
      item.textContent =
        `S${i + 1}(x), x ∈ [${fmt(s.x0)}, ${fmt(s.x1)}]: ` +
        `${fmt(s.a)} + (${fmt(s.b)})(x − ${fmt(s.x0)}) + ` +
        `(${fmt(s.c)})(x − ${fmt(s.x0)})² + ` +
        `(${fmt(s.d)})(x − ${fmt(s.x0)})³`;
      contenedor.appendChild(item);
    });

    const x = numero($("tiempoSpline").value);

    if (Number.isFinite(x)) {
      const y = spline(x);
      const i = indiceSpline(x);
      mensaje(
        "resultadoSpline",
        `Para t = ${fmt(x)}, el valor estimado es f(t) ≈ ${fmt(y)} (Tramo S${i + 1}: [${fmt(splinesActuales[i].x0)}, ${fmt(splinesActuales[i].x1)}]).`
      );
    } else {
      mensaje(
        "resultadoSpline",
        `Se calcularon ${splinesActuales.length} tramos cúbicos. Ingresa un tiempo t arriba para estimar el valor.`
      );
    }

    dibujarGraficaSpline();
  } catch (e) {
    mensaje("resultadoSpline", e.message, true);
  }
}

$("calcularSpline").addEventListener("click", ejecutarSplines);

function dibujarGraficaSpline() {
  destruirGrafica("graficaSpline");

  const curva = [];

  splinesActuales.forEach(s => {
    const pasos = 40;
    for (let j = 0; j <= pasos; j++) {
      const x = s.x0 + (s.x1 - s.x0) * j / pasos;
      curva.push({ x, y: evaluarSplineEnTramo(s, x) });
    }
  });

  graficaSpline = new Chart($("graficaSpline"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Spline cúbico natural",
          data: curva,
          showLine: true,
          pointRadius: 0,
          borderColor: COLORES.guinda,
          backgroundColor: COLORES.guinda,
          borderWidth: 2
        },
        {
          label: "Datos originales (X, Y)",
          data: datos,
          pointRadius: 4,
          showLine: false,
          borderColor: COLORES.marino,
          backgroundColor: COLORES.dorado,
          borderWidth: 1.5
        }
      ]
    },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia)")
  });
}

/* =========================
   BISECCIÓN
========================= */

function prepararIntervalos() {
  const select = $("intervaloBiseccion");
  if (!select) return;
  select.replaceChildren();

  if (datos.length < 2) {
    select.add(new Option("Carga primero los datos", ""));
    select.disabled = true;
    return;
  }

  for (let i = 0; i < datos.length - 1; i++) {
    const texto = `[${fmt(datos[i].x)}, ${fmt(datos[i + 1].x)}]`;
    select.add(new Option(texto, String(i)));
  }

  select.disabled = false;
}

function ejecutarBiseccion() {
  if (datos.length < 2) {
    mensaje("resultadoBiseccion", "Carga al menos dos puntos.", true);
    return;
  }

  const objetivo = numero($("frecuenciaObjetivo").value);
  const tolerancia = numero($("toleranciaBiseccion").value);
  const indice = Number($("intervaloBiseccion").value);

  if (!Number.isFinite(objetivo)) {
    mensaje("resultadoBiseccion", "Ingresa una frecuencia objetivo válida.", true);
    return;
  }

  if (!Number.isFinite(tolerancia) || tolerancia <= 0) {
    mensaje("resultadoBiseccion", "La tolerancia debe ser mayor que cero.", true);
    return;
  }

  if (!Number.isInteger(indice) || indice < 0 || indice >= datos.length - 1) {
    mensaje("resultadoBiseccion", "Selecciona un intervalo válido.", true);
    return;
  }

  try {
    construirSplines();

    const s = splinesActuales[indice];
    let a = s.x0;
    let b = s.x1;

    const g = x => evaluarSplineEnTramo(s, x) - objetivo;
    let fa = g(a);
    let fb = g(b);

    const filas = [];
    let raiz = null;

    if (Math.abs(fa) <= tolerancia) {
      raiz = a;
    } else if (Math.abs(fb) <= tolerancia) {
      raiz = b;
    } else if (fa * fb > 0) {
      mensaje(
        "resultadoBiseccion",
        `No hay cambio de signo en [${fmt(a)}, ${fmt(b)}] (g(a) = ${fmt(fa)}, g(b) = ${fmt(fb)}). Prueba otra frecuencia objetivo o cambia el intervalo.`,
        true
      );
      $("tablaIteraciones").innerHTML =
        '<tr><td colspan="6" class="empty">No se realizaron iteraciones porque el intervalo no encierra una raíz.</td></tr>';
      dibujarGraficaBiseccion(objetivo);
      return;
    }

    let iteracion = 0;
    const maxIteraciones = 500;

    while (raiz === null && iteracion < maxIteraciones) {
      iteracion++;

      const c = (a + b) / 2;
      const fc = g(c);
      const error = (b - a) / 2;

      filas.push([iteracion, a, b, c, fc, error]);

      if (Math.abs(fc) <= tolerancia || error <= tolerancia) {
        raiz = c;
        break;
      }

      if (fa * fc < 0) {
        b = c;
        fb = fc;
      } else {
        a = c;
        fa = fc;
      }
    }

    if (raiz === null) {
      mensaje("resultadoBiseccion", "Se alcanzó el máximo de iteraciones sin cumplir la tolerancia.", true);
    } else {
      mensaje(
        "resultadoBiseccion",
        `Tiempo aproximado: t ≈ ${fmt(raiz)} | Frecuencia objetivo: ${fmt(objetivo)} | Iteraciones: ${iteracion}.`
      );
    }

    mostrarIteraciones(filas);
    dibujarGraficaBiseccion(objetivo, raiz);
  } catch (e) {
    mensaje("resultadoBiseccion", e.message, true);
  }
}

$("calcularBiseccion").addEventListener("click", ejecutarBiseccion);

function mostrarIteraciones(filas) {
  const tbody = $("tablaIteraciones");
  tbody.replaceChildren();

  if (!filas.length) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="empty">La raíz se encontró en un extremo del intervalo; no se necesitaron iteraciones.</td></tr>';
    return;
  }

  filas.forEach(fila => {
    const tr = document.createElement("tr");
    fila.forEach((valor, i) => {
      const td = document.createElement("td");
      td.textContent = i === 0 ? String(valor) : fmt(valor);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function dibujarGraficaBiseccion(objetivo, raiz = null) {
  destruirGrafica("graficaBiseccion");

  if (datos.length < 2) return;

  construirSplines();

  const curvas = [];
  splinesActuales.forEach(s => {
    for (let j = 0; j <= 30; j++) {
      const x = s.x0 + (s.x1 - s.x0) * j / 30;
      curvas.push({ x, y: evaluarSplineEnTramo(s, x) });
    }
  });

  const datasets = [
    {
      label: "Frecuencia estimada (Splines)",
      data: curvas,
      showLine: true,
      pointRadius: 0,
      borderColor: COLORES.guinda,
      borderWidth: 2
    },
    {
      label: "Datos originales (X, Y)",
      data: datos,
      showLine: false,
      pointRadius: 4,
      borderColor: COLORES.marino,
      backgroundColor: COLORES.dorado
    }
  ];

  if (Number.isFinite(objetivo)) {
    datasets.push({
      label: "Frecuencia objetivo",
      data: [
        { x: datos[0].x, y: objetivo },
        { x: datos[datos.length - 1].x, y: objetivo }
      ],
      showLine: true,
      pointRadius: 0,
      borderColor: COLORES.marino,
      borderDash: [6, 5],
      borderWidth: 2
    });
  }

  if (Number.isFinite(raiz)) {
    datasets.push({
      label: "Tiempo encontrado",
      data: [{ x: raiz, y: spline(raiz) }],
      showLine: false,
      pointRadius: 7,
      borderColor: COLORES.verde,
      backgroundColor: COLORES.verde
    });
  }

  graficaBiseccion = new Chart($("graficaBiseccion"), {
    type: "scatter",
    data: { datasets },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia)")
  });
}

/* =========================
   DIFERENCIAS CENTRADAS
========================= */

function ejecutarDerivada() {
  if (datos.length < 2) return;

  try {
    construirSplines();
    const xmin = datos[0].x;
    const xmax = datos[datos.length - 1].x;

    let t = numero($("tiempoDerivada").value);
    const h = numero($("pasoDerivada").value);

    if (!Number.isFinite(t)) {
      t = (xmin + xmax) / 2;
      $("tiempoDerivada").value = fmt(t);
    }

    if (!Number.isFinite(h) || h <= 0) {
      mensaje("resultadoDerivada", "El paso h debe ser mayor que cero.", true);
      return;
    }

    if (t - h < xmin || t + h > xmax) {
      mensaje(
        "resultadoDerivada",
        `t − h y t + h deben estar dentro de [${fmt(xmin)}, ${fmt(xmax)}]. Reduce h o cambia t.`,
        true
      );
      return;
    }

    const fMas = spline(t + h);
    const fMenos = spline(t - h);
    const derivadaEnT = (fMas - fMenos) / (2 * h);
    const ft = spline(t);

    const serieDerivada = [];
    for (let i = 0; i < datos.length; i++) {
      const xi = datos[i].x;
      let df;
      if (i === 0) {
        df = (datos[1].y - datos[0].y) / (datos[1].x - datos[0].x);
      } else if (i === datos.length - 1) {
        df = (datos[i].y - datos[i - 1].y) / (datos[i].x - datos[i - 1].x);
      } else {
        df = (datos[i + 1].y - datos[i - 1].y) / (datos[i + 1].x - datos[i - 1].x);
      }
      serieDerivada.push({ x: xi, y: df });
    }

    mensaje(
      "resultadoDerivada",
      `En t = ${fmt(t)} (h = ${fmt(h)}): f(t) ≈ ${fmt(ft)} | Derivada f'(t) ≈ ${fmt(derivadaEnT)}.`
    );

    dibujarGraficaDerivada(serieDerivada, t, derivadaEnT);
  } catch (e) {
    mensaje("resultadoDerivada", e.message, true);
  }
}

$("calcularDerivada").addEventListener("click", ejecutarDerivada);

function dibujarGraficaDerivada(serieDerivada, tEvaluado, derivadaEnT) {
  destruirGrafica("graficaDerivada");

  graficaDerivada = new Chart($("graficaDerivada"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Datos Originales f(x)",
          data: datos,
          showLine: true,
          pointRadius: 3.5,
          borderColor: COLORES.guinda,
          backgroundColor: COLORES.guinda,
          borderWidth: 2
        },
        {
          label: "Derivada f'(x)",
          data: serieDerivada,
          showLine: true,
          borderDash: [5, 4],
          pointRadius: 3.5,
          borderColor: COLORES.verde,
          backgroundColor: COLORES.verde,
          borderWidth: 2
        },
        {
          label: "Punto evaluado f'(t)",
          data: [{ x: tEvaluado, y: derivadaEnT }],
          showLine: false,
          pointRadius: 7,
          borderColor: COLORES.marino,
          backgroundColor: COLORES.dorado,
          borderWidth: 2
        }
      ]
    },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia) / Derivada")
  });
}

/* =========================
   MÉTODO DEL TRAPECIO
========================= */

function ejecutarTrapecio() {
  if (datos.length < 2) return;

  try {
    construirSplines();
    const xmin = datos[0].x;
    const xmax = datos[datos.length - 1].x;

    const a = numero($("trapecioA").value);
    const b = numero($("trapecioB").value);
    const n = Math.floor(numero($("trapecioN").value));

    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) {
      mensaje("resultadoTrapecio", "Ingresa límites válidos con a < b.", true);
      return;
    }
    if (a < xmin || b > xmax) {
      mensaje("resultadoTrapecio", `Los límites deben estar dentro de [${fmt(xmin)}, ${fmt(xmax)}].`, true);
      return;
    }
    if (!Number.isInteger(n) || n < 1) {
      mensaje("resultadoTrapecio", "El número de subintervalos n debe ser un entero ≥ 1.", true);
      return;
    }

    const h = (b - a) / n;
    let suma = spline(a) + spline(b);
    const puntosTrapecio = [{ x: a, y: spline(a) }];

    for (let i = 1; i < n; i++) {
      const xi = a + i * h;
      const yi = spline(xi);
      suma += 2 * yi;
      puntosTrapecio.push({ x: xi, y: yi });
    }
    puntosTrapecio.push({ x: b, y: spline(b) });

    const integral = (h / 2) * suma;

    mensaje(
      "resultadoTrapecio",
      `Integral aproximada por Trapecio en [${fmt(a)}, ${fmt(b)}] con n = ${n} (h = ${fmt(h)}): ∫ f(t) dt ≈ ${fmt(integral)}.`
    );

    dibujarGraficaTrapecio(puntosTrapecio);
  } catch (e) {
    mensaje("resultadoTrapecio", e.message, true);
  }
}

$("calcularTrapecio").addEventListener("click", ejecutarTrapecio);

function dibujarGraficaTrapecio(puntosTrapecio) {
  destruirGrafica("graficaTrapecio");

  const curva = [];
  splinesActuales.forEach(s => {
    for (let j = 0; j <= 30; j++) {
      const x = s.x0 + (s.x1 - s.x0) * j / 30;
      curva.push({ x, y: evaluarSplineEnTramo(s, x) });
    }
  });

  graficaTrapecio = new Chart($("graficaTrapecio"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Curva f(t)",
          data: curva,
          showLine: true,
          pointRadius: 0,
          borderColor: COLORES.marino,
          borderWidth: 2
        },
        {
          label: "Área aproximada (Trapecios)",
          data: puntosTrapecio,
          showLine: true,
          fill: true,
          borderColor: COLORES.guinda,
          backgroundColor: COLORES.guindaSuave,
          pointRadius: 4,
          borderWidth: 2
        }
      ]
    },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia)")
  });
}

/* =========================
   REGLA DE SIMPSON 1/3
========================= */

function ejecutarSimpson() {
  if (datos.length < 2) return;

  try {
    construirSplines();
    const xmin = datos[0].x;
    const xmax = datos[datos.length - 1].x;

    const a = numero($("simpsonA").value);
    const b = numero($("simpsonB").value);
    const n = Math.floor(numero($("simpsonN").value));

    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) {
      mensaje("resultadoSimpson", "Ingresa límites válidos con a < b.", true);
      return;
    }
    if (a < xmin || b > xmax) {
      mensaje("resultadoSimpson", `Los límites deben estar dentro de [${fmt(xmin)}, ${fmt(xmax)}].`, true);
      return;
    }
    if (!Number.isInteger(n) || n < 2 || n % 2 !== 0) {
      mensaje("resultadoSimpson", "Para Simpson 1/3, n debe ser un número entero par ≥ 2.", true);
      return;
    }

    const h = (b - a) / n;
    let suma = spline(a) + spline(b);
    const puntos = [{ x: a, y: spline(a) }];

    for (let i = 1; i < n; i++) {
      const xi = a + i * h;
      const yi = spline(xi);
      suma += (i % 2 === 0 ? 2 : 4) * yi;
      puntos.push({ x: xi, y: yi });
    }
    puntos.push({ x: b, y: spline(b) });

    const integral = (h / 3) * suma;

    mensaje(
      "resultadoSimpson",
      `Integral aproximada por Simpson 1/3 en [${fmt(a)}, ${fmt(b)}] con n = ${n} (h = ${fmt(h)}): ∫ f(t) dt ≈ ${fmt(integral)}.`
    );

    dibujarGraficaSimpson(puntos);
  } catch (e) {
    mensaje("resultadoSimpson", e.message, true);
  }
}

$("calcularSimpson").addEventListener("click", ejecutarSimpson);

function dibujarGraficaSimpson(puntos) {
  destruirGrafica("graficaSimpson");

  const curva = [];
  splinesActuales.forEach(s => {
    for (let j = 0; j <= 30; j++) {
      const x = s.x0 + (s.x1 - s.x0) * j / 30;
      curva.push({ x, y: evaluarSplineEnTramo(s, x) });
    }
  });

  graficaSimpson = new Chart($("graficaSimpson"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Curva f(t)",
          data: curva,
          showLine: true,
          pointRadius: 0,
          borderColor: COLORES.guinda,
          borderWidth: 2
        },
        {
          label: "Nodos de Simpson 1/3",
          data: puntos,
          showLine: true,
          fill: true,
          backgroundColor: COLORES.guindaSuave,
          pointRadius: 4.5,
          borderColor: COLORES.marino,
          borderWidth: 1.5
        }
      ]
    },
    options: opcionesGrafica("X (Tiempo)", "Y (Frecuencia)")
  });
}

/* =========================
   UTILIDAD PARA LEER f(t, y)
========================= */

function crearFuncionEdo(expresion, tPrueba, yPrueba) {
  const limpia = expresion.trim().replace(/\^/g, "**");
  if (!limpia) throw new Error("Ingresa una ecuación para dy/dt = f(t, y).");

  const fn = new Function("t", "y", `with (Math) { return (${limpia}); }`);
  const prueba = fn(tPrueba, yPrueba);

  if (!Number.isFinite(prueba)) {
    throw new Error("La ecuación no devuelve un valor numérico válido en el punto inicial.");
  }
  return fn;
}

/* =========================
   MÉTODO DE EULER
========================= */

function ejecutarEuler() {
  const expr = $("eulerFuncion").value;
  const t0 = numero($("eulerT0").value);
  const y0 = numero($("eulerY0").value);
  const tmax = numero($("eulerTmax").value);
  const h = numero($("eulerH").value);

  if (
    !Number.isFinite(t0) || !Number.isFinite(y0) || !Number.isFinite(tmax) ||
    !Number.isFinite(h) || h <= 0 || tmax <= t0
  ) {
    mensaje("resultadoEuler", "Revisa los parámetros (h > 0 y t_max > t₀).", true);
    return;
  }

  try {
    const f = crearFuncionEdo(expr, t0, y0);
    const pasos = Math.min(Math.round((tmax - t0) / h), 1000);

    let t = t0;
    let y = y0;
    const serie = [{ x: t, y }];
    const filas = [[0, t, y]];

    for (let i = 1; i <= pasos; i++) {
      y = y + h * f(t, y);
      t = t0 + i * h;
      if (!Number.isFinite(y)) {
        throw new Error("La solución divergió. Prueba con un paso h más pequeño.");
      }
      serie.push({ x: t, y });
      filas.push([i, t, y]);
    }

    const ult = filas[filas.length - 1];
    mensaje("resultadoEuler", `Euler en t = ${fmt(ult[1])}: y(t) ≈ ${fmt(ult[2])} (en ${pasos} pasos).`);
    llenarTablaEdo("tablaEuler", filas);
    dibujarGraficaEdoSimple("graficaEuler", "Método de Euler", serie, COLORES.guinda);
  } catch (e) {
    mensaje("resultadoEuler", e.message, true);
  }
}

$("calcularEuler").addEventListener("click", ejecutarEuler);

/* =========================
   RUNGE-KUTTA (RK4)
========================= */

function ejecutarRk4() {
  const expr = $("rk4Funcion").value;
  const t0 = numero($("rk4T0").value);
  const y0 = numero($("rk4Y0").value);
  const tmax = numero($("rk4Tmax").value);
  const h = numero($("rk4H").value);

  if (
    !Number.isFinite(t0) || !Number.isFinite(y0) || !Number.isFinite(tmax) ||
    !Number.isFinite(h) || h <= 0 || tmax <= t0
  ) {
    mensaje("resultadoRk4", "Revisa los parámetros (h > 0 y t_max > t₀).", true);
    return;
  }

  try {
    const f = crearFuncionEdo(expr, t0, y0);
    const pasos = Math.min(Math.round((tmax - t0) / h), 1000);

    let t = t0;
    let y = y0;
    const serie = [{ x: t, y }];
    const filas = [[0, t, y]];

    for (let i = 1; i <= pasos; i++) {
      const k1 = f(t, y);
      const k2 = f(t + 0.5 * h, y + 0.5 * h * k1);
      const k3 = f(t + 0.5 * h, y + 0.5 * h * k2);
      const k4 = f(t + h, y + h * k3);
      y = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      t = t0 + i * h;

      if (!Number.isFinite(y)) {
        throw new Error("La solución divergió. Prueba con un paso h más pequeño.");
      }
      serie.push({ x: t, y });
      filas.push([i, t, y]);
    }

    const ult = filas[filas.length - 1];
    mensaje("resultadoRk4", `RK4 en t = ${fmt(ult[1])}: y(t) ≈ ${fmt(ult[2])} (en ${pasos} pasos).`);
    llenarTablaEdo("tablaRk4", filas);
    dibujarGraficaEdoSimple("graficaRk4", "Runge-Kutta (RK4)", serie, COLORES.verde);
  } catch (e) {
    mensaje("resultadoRk4", e.message, true);
  }
}

$("calcularRk4").addEventListener("click", ejecutarRk4);

/* =========================
   FUNCIONES AUXILIARES EDO Y GRÁFICAS
========================= */

function llenarTablaEdo(idTabla, filas) {
  const tbody = $(idTabla);
  if (!tbody) return;
  tbody.replaceChildren();
  filas.forEach(f => {
    const tr = document.createElement("tr");
    f.forEach((val, i) => {
      const td = document.createElement("td");
      td.textContent = i === 0 ? String(val) : fmt(val);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function dibujarGraficaEdoSimple(idCanvas, etiqueta, serie, color) {
  destruirGrafica(idCanvas);
  const chart = new Chart($(idCanvas), {
    type: "scatter",
    data: {
      datasets: [{
        label: etiqueta,
        data: serie,
        showLine: true,
        pointRadius: 3,
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2
      }]
    },
    options: opcionesGrafica("Tiempo (s)", "y(t)")
  });
  if (idCanvas === "graficaEuler") graficaEuler = chart;
  if (idCanvas === "graficaRk4") graficaRk4 = chart;
}

function opcionesGrafica(ejex, ejey) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "nearest",
      axis: "x",
      intersect: false
    },
    scales: {
      x: { title: { display: true, text: ejex } },
      y: { title: { display: true, text: ejey } }
    }
  };
}

// Carga automática al seleccionar el archivo Excel o CSV
$("archivoExcel").addEventListener("change", () => {
  if ($("archivoExcel").files.length > 0) {
    $("cargarExcel").click();
  }
});