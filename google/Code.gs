// Boda Soraya y Carlos: guarda cada respuesta en esta hoja y avisa por correo.
// Si lo dejas vacío, los avisos llegan a la cuenta de Google que instala el script.
// Para otra dirección (o varias, separadas por comas), escríbela entre las comillas.
const CORREO = "";

const HOJA = "Respuestas";
const COLUMNAS = ["Fecha", "Nombre", "Asistencia", "Autobús", "Alergias", "Preboda", "Plato", "Talla"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.web) return responder_({ ok: true }); // casilla trampa: es un robot
  const nombre = limpiar_(p.nombre, 120);
  if (!nombre || !["Sí", "No"].includes(p.asistencia)) return responder_({ ok: false });
  const datos = [nombre, p.asistencia, limpiar_(p.autobus, 30), limpiar_(p.v ? p.dieta : p.alergias, 1000),
    limpiar_(p.preboda, 10), limpiar_(p.plato, 20), limpiar_(p.talla, 10)];

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // Un texto que empiece por = + - @ se guarda como texto, no como fórmula.
    hoja_().appendRow([new Date()].concat(datos.map((t) => (/^[=+\-@]/.test(t) ? "'" + t : t))));
  } finally {
    lock.releaseLock();
  }

  // La respuesta ya está guardada: si el correo falla, no se pierde.
  try {
    MailApp.sendEmail({
      to: destino_(),
      subject: "Boda: " + nombre.replace(/\s+/g, " ") + (p.asistencia === "Sí" ? " viene" : " no viene"),
      body: datos.map((t, i) => COLUMNAS[i + 1] + ": " + (t || "-")).join("\n") +
        "\n\nTodas las respuestas: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      name: "Web de la boda",
    });
  } catch (err) {
    console.error("No se pudo enviar el correo: " + err);
  }
  return responder_({ ok: true });
}

// Ejecútala una vez a mano para dar permisos: crea la pestaña y envía un correo de prueba.
function probar() {
  hoja_();
  MailApp.sendEmail(destino_(), "Prueba de la web de la boda",
    "Si lees esto, los avisos por correo funcionan.");
}

function destino_() { return CORREO || Session.getEffectiveUser().getEmail(); }
function limpiar_(t, max) { return String(t || "").trim().slice(0, max); }
function responder_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) {
    h = libro.insertSheet(HOJA);
    h.setFrozenRows(1);
  }
  if (h.getRange(1, 6).getValue() !== COLUMNAS[5]) {
    h.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS]);
    separar_(h);
  }
  return h;
}

// Reparte en columnas las respuestas antiguas que llegaron juntas en «Alergias».
function separar_(h) {
  const n = h.getLastRow() - 1;
  if (n < 1) return;
  const r = h.getRange(2, 5, n, 4);
  r.setValues(r.getValues().map((f) => {
    const m = /^Preboda: (.*?) \| Plato: (.*?) \| Talla: (.*?) \| Alergias: ([\s\S]*)$/.exec(f[0]);
    if (!m) return f;
    const alergias = m[4] === "ninguna" ? "" : m[4];
    return [/^[=+\-@]/.test(alergias) ? "'" + alergias : alergias, m[1], m[2], m[3] === "-" ? "" : m[3]];
  }));
}
