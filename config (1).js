// ============================================================
//  Minuta digital de portería - Full Circle Electronics
//  Configuración: este es el único archivo que hay que editar.
// ============================================================
window.MINUTA_CONFIG = {
  // URL del flujo de Power Automate (disparador "Cuando se recibe una solicitud HTTP").
  // Si se deja vacía, la página funciona en MODO DEMO y guarda los datos solo en el navegador.
  FLOW_URL: "",

  // Clave compartida que el flujo valida antes de guardar (filtro básico, ver README).
  CLAVE: "",

  // Sedes disponibles. Cada tablet se configura con ?sede=Cota (o Medellín) en la URL.
  SEDES: ["Cota", "Medellín"],

  TIPOS: ["Proveedor", "Visitante", "Transportador", "Contratista"],

  DESTINOS: ["Bodega", "Oficinas"],

  // Sugerencias del campo ARL (se puede escribir otra).
  ARL: ["Sura", "Positiva", "Colmena", "AXA Colpatria", "Seguros Bolívar", "La Equidad", "Seguros Alfa", "No aplica"],

  // Texto de autorización de tratamiento de datos. VALIDAR CON CUMPLIMIENTO antes de publicar.
  AVISO_PRIVACIDAD:
    "Autorizo a Full Circle Electronics a tratar mis datos personales (nombre, documento, empresa, ARL, " +
    "contacto de emergencia y firma) con el fin de controlar el ingreso y la salida de sus instalaciones, " +
    "garantizar la seguridad de las personas y los activos, y atender emergencias, conforme a la Ley 1581 " +
    "de 2012 y su política de tratamiento de datos. Puedo conocer, actualizar, rectificar y solicitar la " +
    "supresión de mis datos a través de los canales de la compañía.",

  // Leyenda legal que aparece al pie de todas las pantallas. VALIDAR CON CUMPLIMIENTO.
  // Cada elemento de la lista es un párrafo.
  LEYENDA_LEGAL: [
    "Full Circle Electronics, como responsable del tratamiento, recolecta los datos personales registrados en esta minuta " +
    "con la única finalidad de controlar el acceso a sus instalaciones, proteger a las personas y los activos bajo su " +
    "custodia y atender situaciones de emergencia, en cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013 " +
    "(compilado en el Decreto 1074 de 2015). Como titular, tienes derecho a conocer, actualizar, rectificar y solicitar " +
    "la supresión de tus datos, y a revocar la autorización otorgada, en los términos de la política de tratamiento de datos de la compañía.",
    "Todo visitante, proveedor o contratista que ingrese a las áreas operativas debe contar con afiliación vigente a una ARL " +
    "y acatar las normas de seguridad y salud en el trabajo de la compañía (Decreto 1072 de 2015). El ingreso y la salida " +
    "de equipos o medios de almacenamiento de información deben declararse en este registro y pueden ser verificados por el personal de seguridad.",
    "La información consignada en este registro es confidencial y de uso exclusivo de Full Circle Electronics. " +
    "Al firmar, declaras que los datos suministrados son verídicos."
  ],

  // Enlace a la política de tratamiento de datos publicada por la empresa (opcional; si queda vacío no se muestra).
  URL_POLITICA_DATOS: ""
};
