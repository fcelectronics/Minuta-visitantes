# Minuta digital de portería · Full Circle Electronics

Registro digital de ingreso y salida de proveedores, visitantes, transportadores y contratistas.
Reemplaza la minuta física de portería.

**Arquitectura** (igual a la encuesta de satisfacción):

```
Tablet en portería ──► Página en GitHub Pages ──► Flujo de Power Automate (HTTP) ──┬─► Lista "Minuta Porteria Colombia" (Cota, Medellín)
  (?sede=cota)           index.html + config.js        un solo flujo, separa por país   └─► Lista "Minuta Porteria Mexico"   (Cuautitlán Izcalli)
                                                                                           firma como adjunto en cada registro
```

| Archivo | Qué es |
|---|---|
| `index.html` | La aplicación completa (pantallas de ingreso, salida y personas dentro de la sede). |
| `config.js` | Lo único que se edita: URL del flujo, clave, sedes con su país y dirección, tipos, destinos, y los textos y campos de cada país (documento, ARL o seguro, autorización de datos, leyenda legal y enlace a la política de datos). |
| `logo-color.png` / `logo-blanco.png` | Logos de Full Circle (versión a color en el inicio, versión blanca en el encabezado). |

Paleta institucional (tomada del logo): azul `#000086` y verde `#1CB938`. Se cambia en las variables `:root` al inicio de `index.html`.
| `README.md` | Esta guía. |

Si `FLOW_URL` está vacío, la página funciona en **modo demo**: guarda todo en el navegador para probarla sin SharePoint.

### Sedes y diferencias por país

| Sede | Enlace de la tablet | País |
|---|---|---|
| Cota | `?sede=cota` | Colombia |
| Medellín | `?sede=medellin` | Colombia |
| Cuautitlán Izcalli | `?sede=izcalli` (también funciona `?sede=mexico`) | México |

| Campo o texto | Colombia | México |
|---|---|---|
| Documento | Cédula (solo números) | Identificación oficial: INE, pasaporte o licencia (letras y números) |
| Seguro | ARL | Seguridad social / seguro (IMSS, gastos médicos, no aplica) |
| Placa | Detecta carro o moto con el formato colombiano | Texto libre |
| Autorización y leyenda legal | Ley 1581 de 2012 y Decreto 1377 de 2013; SG-SST (Decreto 1072 de 2015) | Aviso de privacidad simplificado según la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (vigente desde el 21 de marzo de 2025); derechos ARCO |
| Dirección del responsable | La de la sede de la tablet | La de la sede de la tablet |

**Cómo se elige la sede:** la primera vez que se abre la página en una tablet, aparece la pantalla "¿En qué sede está esta tablet?" con las sedes agrupadas por país. La tablet la recuerda. Para cambiarla, toca la etiqueta de la sede en el encabezado (arriba a la derecha). También se puede fijar desde el enlace con `?sede=...`.

La página envía `pais` en cada solicitud, para que el flujo guarde en la lista correcta.

**"MODO DEMO"** aparece mientras `FLOW_URL` esté vacío en `config.js`. Desaparece al pegar la URL del flujo de Power Automate.

---

## 1. Listas de SharePoint

Crea **dos listas con exactamente las mismas columnas**:
- **Minuta Porteria Colombia**: Sede = Cota, Medellín.
- **Minuta Porteria Mexico**: Sede = Cuautitlán Izcalli.

Pueden estar en el mismo sitio o en sitios distintos (por ejemplo, uno por país). Lo importante es que cada país tenga sus propios permisos.
Crea cada columna **primero con el nombre interno** (sin tildes ni espacios) y después cámbiale el nombre visible si quieres. Así el flujo no se rompe.

| Nombre interno | Tipo | Notas |
|---|---|---|
| `Title` | (ya existe) | Se usa para el **nombre completo**. Renómbrala a "Nombre". |
| `RegistroID` | Una línea de texto | Identificador único que genera la página. **Indexar.** |
| `Sede` | Elección. Colombia: Cota, Medellín. México: Cuautitlán Izcalli. | **Indexar.** |
| `Estado` | Elección: Adentro, Salió | **Indexar.** |
| `TipoIngreso` | Elección: Proveedor, Visitante, Transportador, Contratista | |
| `Cedula` | Una línea de texto | Documento: cédula en Colombia, identificación oficial en México. Texto, no número. Nombre visible sugerido: "Documento". **Indexar.** |
| `Empresa` | Una línea de texto | |
| `ARL` | Una línea de texto | En México guarda la seguridad social o el seguro. Nombre visible sugerido en México: "Seguro". |
| `Destino` | Elección: Bodega, Oficinas, Almacén, Auditoría, Otro | |
| `PersonaVisita` | Una línea de texto | |
| `Motivo` | Una línea de texto | |
| `Placa` | Una línea de texto | |
| `TipoVehiculo` | Una línea de texto | Carro / Moto / Remolque / Otro (lo detecta la página). |
| `IngresaEquipos` | Elección: Sí, No | |
| `EquiposIngreso` | Varias líneas de texto | Tipo, marca y serial. |
| `EquiposSalida` | Varias líneas de texto | Lo que retira al salir. |
| `EmergenciaNombre` | Una línea de texto | |
| `EmergenciaTelefono` | Una línea de texto | |
| `Novedades` | Varias líneas de texto | |
| `NovedadSalida` | Una línea de texto | |
| `FechaHoraIngreso` | Fecha y hora | Hora de la tablet al registrar (sirve también si se registró sin conexión). |
| `FechaHoraSalida` | Fecha y hora | |
| `AutorizaDatos` | Sí/No | |

Configuración de la lista:
- Deja como obligatoria **solo** la columna `Title`. Si marcas otras como obligatorias, la acción "Actualizar elemento" del flujo pide llenarlas todas.
- **Indexa** `RegistroID`, `Cedula`, `Estado` y `Sede` (Configuración de la lista > Columnas indizadas). Con esto los filtros siguen funcionando cuando la lista pase de 5.000 registros.
- Datos adjuntos habilitados (vienen activos por defecto). La firma queda como `firma_<cedula>_<id>.png` en cada registro.
- Vistas sugeridas: **"Adentro ahora"** (Estado = Adentro, agrupada por Sede) y **"Hoy"** (FechaHoraIngreso = [Hoy]).
- Permisos: solo seguridad, operaciones y Cumplimiento. La tablet **no** necesita acceso a la lista, porque escribe a través del flujo.

---

## 2. Flujo de Power Automate: "Minuta Porteria - API"

Es un solo flujo que recibe todas las solicitudes de la página y decide qué hacer según el campo `accion`.

### 2.1 Disparador
**Cuando se recibe una solicitud HTTP** (*When an HTTP request is received*)
- Método: `POST`
- **Quién puede desencadenar el flujo: Cualquiera** (igual que en la encuesta; la tablet no inicia sesión).
- Esquema JSON del cuerpo:

```json
{
  "type": "object",
  "properties": {
    "accion": { "type": "string" },
    "clave": { "type": "string" },
    "sede": { "type": "string" },
    "pais": { "type": "string" },
    "registroId": { "type": "string" },
    "fechaHoraIngreso": { "type": "string" },
    "fechaHoraSalida": { "type": "string" },
    "tipo": { "type": "string" },
    "cedula": { "type": "string" },
    "nombre": { "type": "string" },
    "empresa": { "type": "string" },
    "arl": { "type": "string" },
    "destino": { "type": "string" },
    "visita": { "type": "string" },
    "motivo": { "type": "string" },
    "placa": { "type": "string" },
    "tipoVehiculo": { "type": "string" },
    "equipos": { "type": "string" },
    "equiposDesc": { "type": "string" },
    "equiposSalida": { "type": "string" },
    "emerNombre": { "type": "string" },
    "emerTel": { "type": "string" },
    "novedades": { "type": "string" },
    "novedadSalida": { "type": "string" },
    "autorizaDatos": { "type": "boolean" },
    "firmaPng": { "type": "string" }
  }
}
```

> Este disparador es un conector **Premium**. Como la encuesta ya lo usa, la licencia del dueño del flujo debería cubrirlo. Confírmalo con TI si el flujo queda a nombre de otra persona.

### 2.2 Validar la clave
**Condición:** `triggerBody()?['clave']` **es igual a** la misma clave que pongas en `config.js`.
- **No:** acción **Respuesta** con código `401` y cuerpo `{"ok": false}`. Fin.
- **Sí:** continúa con el Switch.

### 2.3 Elegir la lista según el país

Hay dos formas de hacerlo; usa la que te resulte más cómoda:

- **Recomendada:** antes del Switch, agrega una **Condición** `triggerBody()?['pais']` **es igual a** `México`.
  - Arma el Switch completo (sección 2.4) en la rama **No** (Colombia), apuntando a *Minuta Porteria Colombia*.
  - Cópialo a la rama **Sí** (México) con "Copiar en el portapapeles" y cambia solo el sitio y la lista en cada acción de SharePoint a *Minuta Porteria Mexico*.
- **Alternativa:** dos flujos idénticos, uno por país. En ese caso, cada país tiene su propia URL, pero la página usa una sola `FLOW_URL`. Por eso, para esta alternativa habría que agregar en `config.js` una URL por país (pídemelo si la prefieren).

### 2.4 Switch sobre `triggerBody()?['accion']`

En **todas** las acciones "Respuesta" usa:
- Encabezados: `Content-Type: application/json` y `Access-Control-Allow-Origin: *`

#### Caso `ingreso`
1. **Obtener elementos** (para evitar duplicados si la tablet reintenta un envío)
   - Consulta de filtro: `RegistroID eq '@{triggerBody()?['registroId']}'`
   - Número superior: `1`
2. **Condición:** `length(body('Obtener_elementos')?['value'])` es igual a `0`
   - **Sí:**
     - **Crear elemento** en la lista del país:
       - Title = `nombre`
       - RegistroID = `registroId`
       - Sede = `sede`
       - Estado = `Adentro`
       - TipoIngreso = `tipo`
       - Cedula = `cedula`
       - Empresa = `empresa`
       - ARL = `arl`
       - Destino = `destino`
       - PersonaVisita = `visita`
       - Motivo = `motivo`
       - Placa = `placa`
       - TipoVehiculo = `tipoVehiculo`
       - IngresaEquipos = `equipos`
       - EquiposIngreso = `equiposDesc`
       - EmergenciaNombre = `emerNombre`
       - EmergenciaTelefono = `emerTel`
       - Novedades = `novedades`
       - FechaHoraIngreso = `fechaHoraIngreso`
       - AutorizaDatos = `autorizaDatos`
     - **Agregar datos adjuntos** (SharePoint):
       - Id. = `ID` del elemento creado
       - Nombre del archivo = `concat('firma_', triggerBody()?['cedula'], '_', triggerBody()?['registroId'], '.png')`
       - Contenido = `base64ToBinary(triggerBody()?['firmaPng'])`
3. **Respuesta** `200`: `{"ok": true}`

#### Caso `salida`
1. **Obtener elementos**
   - Filtro: `RegistroID eq '@{triggerBody()?['registroId']}'`
   - Número superior: `1`
2. **Actualizar elemento**
   - Id. = `first(body('Obtener_elementos_2')?['value'])?['ID']`
   - Title = `first(body('Obtener_elementos_2')?['value'])?['Title']`
   - Estado = `Salió`
   - FechaHoraSalida = `fechaHoraSalida`
   - EquiposSalida = `equiposSalida`
   - NovedadSalida = `novedadSalida`
3. **Respuesta** `200`: `{"ok": true}`

#### Caso `buscar` (autocompletar visitantes frecuentes)
1. **Obtener elementos**
   - Filtro: `Cedula eq '@{triggerBody()?['cedula']}'`
   - Ordenar por: `Created desc`
   - Número superior: `1`
2. **Respuesta** `200`. El cuerpo es este, cambiando `Obtener_elementos_3` por el nombre real de tu acción:

```
{
  "ok": true,
  "encontrado": @{greater(length(body('Obtener_elementos_3')?['value']), 0)},
  "nombre": "@{first(body('Obtener_elementos_3')?['value'])?['Title']}",
  "empresa": "@{first(body('Obtener_elementos_3')?['value'])?['Empresa']}",
  "arl": "@{first(body('Obtener_elementos_3')?['value'])?['ARL']}",
  "emerNombre": "@{first(body('Obtener_elementos_3')?['value'])?['EmergenciaNombre']}",
  "emerTel": "@{first(body('Obtener_elementos_3')?['value'])?['EmergenciaTelefono']}"
}
```

#### Caso `abiertos` (lista de personas dentro de la sede)
1. **Obtener elementos**
   - Filtro: `Sede eq '@{triggerBody()?['sede']}' and Estado eq 'Adentro'`
   - Número superior: `500`
2. **Seleccionar** (*Select*), desde `value`:
   - `registroId` → `item()?['RegistroID']`
   - `nombre` → `item()?['Title']`
   - `cedula` → `item()?['Cedula']`
   - `empresa` → `item()?['Empresa']`
   - `destino` → `item()?['Destino']?['Value']`
   - `fechaHoraIngreso` → `item()?['FechaHoraIngreso']`
   - `equipos` → `item()?['IngresaEquipos']?['Value']`
3. **Respuesta** `200`: `{"ok": true, "registros": @{body('Seleccionar')}}`

#### Predeterminado
**Respuesta** `400`: `{"ok": false}`

Guarda el flujo, copia la **URL HTTP** que genera el disparador y pégala en `FLOW_URL` dentro de `config.js`.

### 2.5 Flujo programado opcional: "Minuta Porteria - Personas sin salida"
- Haz uno por país:
  - Colombia: todos los días a las 7:00 p. m., zona horaria de Bogotá.
  - México: todos los días a las 7:00 p. m., zona horaria de Ciudad de México.
- Obtener elementos de la lista del país con el filtro `Estado eq 'Adentro'`.
- Si hay resultados, enviar un correo o mensaje de Teams a seguridad u operaciones con la lista (nombre, empresa, sede, hora de ingreso), para cerrar las salidas que no se registraron.

---

## 3. Publicar en GitHub Pages

1. Crea el repositorio (por ejemplo `minuta-porteria`) en la misma cuenta u organización de la encuesta.
2. Sube `index.html`, `config.js`, `logo-color.png`, `logo-blanco.png` y `README.md` a la rama `main` (todos en la raíz).
3. Ve a **Settings > Pages > Deploy from a branch > main / (root)**.
4. La página queda en `https://<cuenta>.github.io/minuta-porteria/`.
5. En cada tablet, abre la URL con la sede:
   - Cota: `https://<cuenta>.github.io/minuta-porteria/?sede=cota`
   - Medellín: `https://<cuenta>.github.io/minuta-porteria/?sede=medellin`
   - Cuautitlán Izcalli: `https://<cuenta>.github.io/minuta-porteria/?sede=izcalli`

   La tablet recuerda la sede, y con ella el país, los textos legales y los campos.
6. En Chrome, usa **Agregar a pantalla de inicio** y activa la **fijación de pantalla** de Android (o el modo quiosco), para que la tablet no se use para otra cosa.

---

## 4. Funcionamiento sin conexión

Si la red de portería falla, el ingreso o la salida queda guardado en la tablet y se envía solo cuando vuelve la conexión:
- La página reintenta cada minuto y cada vez que detecta que volvió la red.
- Una barra amarilla muestra cuántos registros están pendientes por enviar.
- La hora que queda en SharePoint es la del registro en la tablet, no la del envío.

---

## 5. Seguridad y datos personales (revisar con Cumplimiento y TI)

- **Textos legales por país:** están en `config.js`, dentro de `PAISES` (`avisoPrivacidad` y `leyendaLegal`). Cumplimiento debe validar los de Colombia y el área legal de México los de México.
- **Razón social:** "Full Circle Electronics" en los dos países (campo `razonSocial` de cada país).
- **Política de datos y aviso integral:** si existe el enlace a la política de tratamiento de datos (Colombia) o al aviso de privacidad integral (México), ponlo en `urlPoliticaDatos`. En México es muy recomendable tenerlo, porque el aviso de la página es la versión simplificada. Es un borrador basado en la Ley 1581 de 2012 y **Cumplimiento debe validarlo** antes de salir a producción. También deben definir el tiempo de conservación de los registros.
- **La URL del flujo es el verdadero secreto.** GitHub Pages en el plan gratuito publica un repositorio público, así que `config.js` (URL y clave) es visible para quien lo busque:
  - La clave solo filtra envíos casuales.
  - Si la URL se filtra, regenera el disparador en Power Automate y actualiza `config.js`.
  - Para mayor protección, TI puede evaluar más adelante publicar la página en Azure Static Web Apps con acceso restringido.
- **Autocompletar por cédula:** quien escriba una cédula en la tablet ve el nombre, la empresa, la ARL y el contacto de emergencia del último registro. Si Cumplimiento prefiere no mostrar el contacto de emergencia, quita `emerNombre` y `emerTel` de la respuesta del caso `buscar`.
- **Firmas:** se guardan como imagen adjunta en cada registro de la lista, así que quedan con los mismos permisos de la lista.

---

## 6. Pruebas antes de salir a producción

- [ ] Abrir la página sin `FLOW_URL` (modo demo) con `?sede=cota`, `?sede=medellin` y `?sede=izcalli`, y probar un ingreso y una salida en cada una.
- [ ] Confirmar que un registro de Cuautitlán Izcalli llega a la lista de México y uno de Cota o Medellín a la de Colombia.
- [ ] Configurar `FLOW_URL` y `CLAVE` y registrar un ingreso real. Verificar en la lista que llegaron todos los campos y la firma adjunta.
- [ ] Registrar la salida desde la lista "Personas dentro de la sede" y desde la búsqueda por cédula.
- [ ] Volver a registrar la misma cédula y comprobar que se autocompletan los datos.
- [ ] Desactivar el wifi de la tablet, registrar un ingreso, activarlo y confirmar que llega a SharePoint.
- [ ] Enviar una clave equivocada y comprobar que el flujo responde `401` y no guarda nada.
