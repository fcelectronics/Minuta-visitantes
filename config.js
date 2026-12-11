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

  // ---------------------------------------------------------------
  // SEDES. Cada tablet se configura con ?sede=<id> en la URL:
  //   ?sede=cota   ?sede=medellin   ?sede=izcalli
  // ---------------------------------------------------------------
  SEDES: [
    {
      id: "cota",
      nombre: "Cota",
      pais: "Colombia",
      direccion: "Autopista Medellín Km 3.5, Terminal Terrestre de Carga, costado sur, Módulo 3, Bodega 26, Cota, Cundinamarca, Colombia"
    },
    {
      id: "medellin",
      nombre: "Medellín",
      pais: "Colombia",
      direccion: "Calle 16 # 55-129, Local S36, C.C. Moda Outlet, Guayabal, Medellín, Antioquia, Colombia"
    },
    {
      id: "izcalli",
      nombre: "Cuautitlán Izcalli",
      pais: "México",
      direccion: "Av. Tejocotes S/N, San Martín Obispo Park 1, Nave 4C-2, Col. San Martín Obispo, C.P. 54763, Cuautitlán Izcalli, Estado de México, México"
    }
  ],

  TIPOS: ["Proveedor", "Visitante", "Transportador", "Contratista"],

  DESTINOS: ["Bodega", "Oficinas", "Almacén", "Auditoría", "Otro"],

  // ---------------------------------------------------------------
  // TEXTOS Y CAMPOS POR PAÍS
  // En los textos legales, {razon} y {direccion} se reemplazan por la
  // razón social del país y la dirección de la sede de la tablet.
  // TODOS LOS TEXTOS LEGALES DEBEN VALIDARSE CON CUMPLIMIENTO.
  // ---------------------------------------------------------------
  PAISES: {
    "Colombia": {
      idioma: "es-CO",
      razonSocial: "Full Circle Electronics",
      documento: { etiqueta: "Cédula / documento", soloNumeros: true, ejemplo: "Número de cédula" },
      seguro: {
        etiqueta: "ARL",
        opciones: ["Sura", "Positiva", "Colmena", "AXA Colpatria", "Seguros Bolívar", "La Equidad", "Seguros Alfa", "No aplica"]
      },
      telefonoEjemplo: "Ej.: 3001234567",
      validarPlacaColombia: true,                       // detecta carro / moto con el formato colombiano
      urlPoliticaDatos: "",                             // enlace a la política de tratamiento de datos (opcional)

      avisoPrivacidad:
        "Autorizo a {razon} a tratar mis datos personales (nombre, documento, empresa, ARL, contacto de emergencia, " +
        "placa y firma) con el fin de controlar el ingreso y la salida de sus instalaciones, garantizar la seguridad de " +
        "las personas y los activos, y atender emergencias, conforme a la Ley 1581 de 2012 y su política de tratamiento " +
        "de datos. Puedo conocer, actualizar, rectificar y solicitar la supresión de mis datos a través de los canales de la compañía.",

      leyendaLegal: [
        "{razon}, con domicilio en {direccion}, como responsable del tratamiento, recolecta los datos personales " +
        "registrados en esta minuta con la única finalidad de controlar el acceso a sus instalaciones, proteger a las " +
        "personas y los activos bajo su custodia y atender situaciones de emergencia, en cumplimiento de la Ley 1581 de 2012 " +
        "y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015). Como titular, tienes derecho a conocer, actualizar, " +
        "rectificar y solicitar la supresión de tus datos, y a revocar la autorización otorgada, en los términos de la " +
        "política de tratamiento de datos de la compañía.",
        "Todo visitante, proveedor o contratista que ingrese a las áreas operativas debe contar con afiliación vigente a una " +
        "ARL y acatar las normas de seguridad y salud en el trabajo de la compañía (Decreto 1072 de 2015). El ingreso y la " +
        "salida de equipos o medios de almacenamiento de información deben declararse en este registro y pueden ser " +
        "verificados por el personal de seguridad.",
        "La información consignada en este registro es confidencial y de uso exclusivo de {razon}. Al firmar, declaras " +
        "que los datos suministrados son verídicos."
      ]
    },

    "México": {
      idioma: "es-MX",
      razonSocial: "Full Circle Electronics",
      documento: { etiqueta: "Identificación oficial (INE, pasaporte o licencia)", soloNumeros: false, ejemplo: "Folio o número de la identificación" },
      seguro: {
        etiqueta: "Seguridad social / seguro",
        opciones: ["IMSS", "Seguro de gastos médicos", "No aplica"]
      },
      telefonoEjemplo: "Ej.: 55 1234 5678",
      validarPlacaColombia: false,
      urlPoliticaDatos: "",                             // enlace al aviso de privacidad integral (recomendado en México)

      avisoPrivacidad:
        "He leído el aviso de privacidad y otorgo mi consentimiento para que {razon} trate mis datos personales " +
        "(nombre, identificación, empresa, seguridad social, contacto de emergencia, placa y firma) con la finalidad de " +
        "controlar el acceso y la salida de sus instalaciones, proteger a las personas y los bienes bajo su resguardo y " +
        "atender emergencias, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.",

      leyendaLegal: [
        "Aviso de privacidad simplificado. {razon}, con domicilio en {direccion}, es responsable del tratamiento de los " +
        "datos personales que proporcionas en este registro, los cuales se utilizarán únicamente para controlar el acceso " +
        "y la salida de sus instalaciones, proteger a las personas y los bienes bajo su resguardo y atender situaciones " +
        "de emergencia, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. " +
        "Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición (derechos ARCO) y consultar el " +
        "aviso de privacidad integral a través de los medios que la compañía pone a tu disposición.",
        "Todo visitante, proveedor o contratista que ingrese a las áreas operativas debe acatar las normas de seguridad " +
        "e higiene de la compañía. El ingreso y la salida de equipos o medios de almacenamiento de información deben " +
        "declararse en este registro y pueden ser verificados por el personal de seguridad.",
        "La información consignada en este registro es confidencial y de uso exclusivo de {razon}. Al firmar, declaras " +
        "que los datos proporcionados son verídicos."
      ]
    }
  }
};
