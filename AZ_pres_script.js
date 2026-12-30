document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);

  // 1. Cargar textos simples
  const camposTexto = ["numero", "fecha", "validez", "instrumento", "observaciones"];
  camposTexto.forEach(campo => {
    const valor = params.get(campo);
    const elemento = document.getElementById(campo);
    if (elemento && valor) {
      elemento.textContent = valor.trim();
    }
  });

  // Actualizar el título de la pestaña para que el PDF se guarde con el número
  const numPresupuesto = params.get("numero") ? params.get("numero").trim() : "0000";
  document.title = `Presupuesto_${numPresupuesto}`;

  // 2. Procesar los 5 ítems de detalle y calcular la suma
  let sumaTotal = 0;

  for (let i = 0; i < 5; i++) {
    const detalleRaw = params.get(`detalle${i}`);
    const precioRaw = params.get(`precio${i}`);

    const detalle = detalleRaw ? detalleRaw.trim() : "";
    const precioNum = limpiarNumero(precioRaw);

    const fila = document.getElementById(`fila${i}`);
    const celdaDetalle = document.getElementById(`detalle${i}`);
    const celdaPrecio = document.getElementById(`precio${i}`);

    if (!detalle && precioNum === 0) {
      fila.classList.add("fila-oculta");
    } else {
      celdaDetalle.textContent = detalle.charAt(0).toUpperCase() + detalle.slice(1);
      celdaPrecio.textContent = precioNum > 0 ? formatearMoneda(precioNum) : "";
      sumaTotal += precioNum;
    }
  }

  // 3. Mostrar Total numérico y Total en letras
  const totalFormateado = formatearMoneda(sumaTotal);
  document.getElementById("total").textContent = totalFormateado;
  
  const precioManual = params.get("precio");
  if (precioManual && precioManual.trim() !== "") {
    document.getElementById("precio-letras").textContent = precioManual.trim();
  } else {
    document.getElementById("precio-letras").textContent = numeroALetras(sumaTotal);
  }

  // 4. Configurar botones flotantes
  const instrumentoTxt = params.get("instrumento") ? params.get("instrumento").trim() : "Presupuesto";
  const urlActual = window.location.href;

  // Botón Imprimir / Guardar PDF
  document.getElementById("btn-imprimir").addEventListener("click", () => {
    window.print();
  });

  // Botón WhatsApp
  document.getElementById("btn-whatsapp").addEventListener("click", () => {
    const mensaje = `Hola, te envío el *Presupuesto N° ${numPresupuesto}*\n` +
                    `• *Instrumento:* ${instrumentoTxt}\n` +
                    `• *Total:* ${totalFormateado}\n\n` +
                    `Puedes verlo y descargarlo aquí:\n${urlActual}`;
    const urlWsp = `https://wa.me{encodeURIComponent(mensaje)}`;
    window.open(urlWsp, "_blank");
  });

  // Botón Email
  document.getElementById("btn-email").addEventListener("click", () => {
    const asunto = `Presupuesto N° ${numPresupuesto} - Escribanía Zaffaroni`;
    const cuerpo = `Estimado/a,\n\n` +
                   `Adjunto el enlace con el detalle del Presupuesto N° ${numPresupuesto}:\n` +
                   `- Instrumento: ${instrumentoTxt}\n` +
                   `- Total: ${totalFormateado}\n\n` +
                   `Ver presupuesto completo: ${urlActual}\n\n` +
                   `Saludos cordiales,\n` +
                   `Escribanía Zaffaroni\n` +
                   `Junín N° 1154, Piso 10, Oficina 1 - Corrientes`;
    const urlMail = `mailto:?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    window.location.href = urlMail;
  });
});

// Convierte texto de URL a número JS válido
function limpiarNumero(valor) {
  if (!valor) return 0;
  let limpio = valor.toString().replace(/[^0-9.,-]/g, "");
  if (limpio.includes(",") && limpio.includes(".")) {
    limpio = limpio.replace(/\./g, "").replace(",", ".");
  } else if (limpio.includes(",")) {
    limpio = limpio.replace(",", ".");
  }
  const num = parseFloat(limpio);
  return isNaN(num) ? 0 : num;
}

// Formatea a estilo argentino: $ 15.000,00
function formatearMoneda(numero) {
  return "$ " + numero.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Conversor de números a letras (Soporta hasta cientos de miles de millones)
function numeroALetras(cantidad) {
  if (cantidad === 0) return "Cero pesos.";

  const enteros = Math.floor(cantidad);
  const centavos = Math.round((cantidad - enteros) * 100);

  let letras = convertirEnteros(enteros).trim();
 // letras = letras.charAt(0).toUpperCase() + letras.slice(1);

  // Regla gramatical: "un millón DE pesos" / "dos millones DE pesos" si termina en 000.000
  let moneda = enteros === 1 ? "Peso, " : "Pesos, ";
  if (enteros >= 1000000 && enteros % 1000000 === 0) {
    moneda = "Pesos, ";
  }

  let resultado = moneda + letras;

  if (centavos > 0) {
    const letrasCentavos = convertirEnteros(centavos).trim();
    const palabraCentavos = centavos === 1 ? " centavo" : " centavos";
    resultado += " con " + letrasCentavos + palabraCentavos;
  }

  return resultado + ".";
}

function convertirEnteros(n) {
  if (n === 0) return "";
  if (n === 100) return "cien";

  const unidades = ["", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
  const especiales = ["diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve"];
  const decenas = ["", "", "veinte", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const centenas = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

  if (n < 10) return unidades[n];
  if (n < 20) return especiales[n - 10];
  if (n < 30) return n === 20 ? "veinte" : "veinti" + unidades[n - 20];
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    return decenas[d] + (u > 0 ? " y " + unidades[u] : "");
  }
  if (n < 1000) {
    const c = Math.floor(n / 100);
    const resto = n % 100;
    return centenas[c] + (resto > 0 ? " " + convertirEnteros(resto) : "");
  }
  if (n < 1000000) {
    const miles = Math.floor(n / 1000);
    const resto = n % 1000;
    const textoMiles = miles === 1 ? "mil" : convertirEnteros(miles) + " mil";
    return textoMiles + (resto > 0 ? " " + convertirEnteros(resto) : "");
  }
  if (n < 1000000000000) {
    const millones = Math.floor(n / 1000000);
    const resto = n % 1000000;
    const textoMillones = millones === 1 ? "un millón" : convertirEnteros(millones) + " millones";
    return textoMillones + (resto > 0 ? " " + convertirEnteros(resto) : "");
  }
  return n.toString();
}

