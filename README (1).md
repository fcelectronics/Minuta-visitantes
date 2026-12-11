# Minuta digital de portería · Full Circle Electronics

Registro digital de ingreso y salida de proveedores, visitantes, transportadores y contratistas.
Reemplaza la minuta física de portería.

**Arquitectura** (igual a la encuesta de satisfacción):

```
Tablet en portería ──► Página en GitHub Pages ──► Flujo de Power Automate (HTTP) ──► Lista de SharePoint
   (?sede=Cota)          index.html + config.js        un solo flujo con 4 acciones        "Minuta Porteria"
                                                                                           + firma como adjunto
```

| Archivo | Qué es |
|---|---|
| `index.html` | La aplicación completa (pantallas de ingreso, salida y personas dentro de la sede). |
| `config.js` | Lo único que se edita: URL del flujo, clave, sedes, tipos, destinos, ARL, texto de autorización de datos, leyenda legal del pie de página y enlace a la política de datos. |
| `logo-color.png` / `logo-blanco.png` | Logos de Full Circle (versión a color en el inicio, versión blanca en el encabezado). |

Paleta institucional (tomada del logo): azul `#000086` y verde `#1CB938`. Se cambia en las variables `:root` al inicio de `index.html`.
| `README.md` | Esta guía. |

Si `FLOW_URL` está vacío, la página funciona en **modo demo**: guarda todo en el navegador para probarla sin SharePoint.

---

## 1. Lista de SharePoint

Crea una lista llamada **Minuta Porteria** en el sitio que definan (por ejemplo, OPERATIONSLTA).
Crea cada columna **primero con el nombre interno** (sin tildes ni espacios) y después cámbiale el nombre visible si quieres. Así el flujo no se rompe.

| Nombre interno | Tipo | Notas |
|---|---|---|
| `Title` | (ya existe) | Se usa para el **nombre completo**. Renómbrala a "Nombre". |
| `RegistroID` | Una línea de texto | Identificador único que genera la página. **Indexar.** |
| `Sede` | Elección: Cota, Medellín | **Indexar.** |
| `Estado` | Elección: Adentro, Salió | **Indexar.** |
| `TipoIngreso` | Elección: Proveedor, Visitante, Transportador, Contratista | |
| `Cedula` | Una línea de texto | Texto, no número, para no perder ceros. **Indexar.** |
| `Empresa` | Una línea de texto | |
| `ARL` | Una línea de texto | |
| `Destino` | Elección: Bodega, Oficinas | |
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

### 2.3 Switch sobre `triggerBody()?['accion']`

En **todas** las acciones "Respuesta" usa:
- Encabezados: `Content-Type: application/json` y `Access-Control-Allow-Origin: *`

#### Caso `ingreso`
1. **Obtener elementos** (para evitar duplicados si la tablet reintenta un envío)
   - Consulta de filtro: `RegistroID eq '@{triggerBody()?['registroId']}'`
   - Número superior: `1`
2. **Condición:** `length(body('Obtener_elementos')?['value'])` es igual a `0`
   - **Sí:**
     - **Crear elemento** en *Minuta Porteria*:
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

### 2.4 Flujo programado opcional: "Minuta Porteria - Personas sin salida"
- Periodicidad: todos los días a las 7:00 p. m. (zona horaria de Bogotá).
- Obtener elementos con el filtro `Estado eq 'Adentro'`.
- Si hay resultados, enviar un correo o mensaje de Teams a seguridad u operaciones con la lista (nombre, empresa, sede, hora de ingreso), para cerrar las salidas que no se registraron.

---

## 3. Publicar en GitHub Pages

1. Crea el repositorio (por ejemplo `minuta-porteria`) en la misma cuenta u organización de la encuesta.
2. Sube `index.html`, `config.js`, `logo-color.png`, `logo-blanco.png` y `README.md` a la rama `main` (todos en la raíz).
3. Ve a **Settings > Pages > Deploy from a branch > main / (root)**.
4. La página queda en `https://<cuenta>.github.io/minuta-porteria/`.
5. En cada tablet, abre la URL con la sede:
   - Cota: `https://<cuenta>.github.io/minuta-porteria/?sede=Cota`
   - Medellín: `https://<cuenta>.github.io/minuta-porteria/?sede=Medellín`

   La tablet recuerda la sede.
6. En Chrome, usa **Agregar a pantalla de inicio** y activa la **fijación de pantalla** de Android (o el modo quiosco), para que la tablet no se use para otra cosa.

---

## 4. Funcionamiento sin conexión

Si la red de portería falla, el ingreso o la salida queda guardado en la tablet y se envía solo cuando vuelve la conexión:
- La página reintenta cada minuto y cada vez que detecta que volvió la red.
- Una barra amarilla muestra cuántos registros están pendientes por enviar.
- La hora que queda en SharePoint es la del registro en la tablet, no la del envío.

---

## 5. Seguridad y datos personales (revisar con Cumplimiento y TI)

- **Autorización de datos y leyenda legal:** los textos están en `config.js` (`AVISO_PRIVACIDAD` y `LEYENDA_LEGAL`). Si la empresa tiene publicada su política de tratamiento de datos, pon el enlace en `URL_POLITICA_DATOS`. Es un borrador basado en la Ley 1581 de 2012 y **Cumplimiento debe validarlo** antes de salir a producción. También deben definir el tiempo de conservación de los registros.
- **La URL del flujo es el verdadero secreto.** GitHub Pages en el plan gratuito publica un repositorio público, así que `config.js` (URL y clave) es visible para quien lo busque:
  - La clave solo filtra envíos casuales.
  - Si la URL se filtra, regenera el disparador en Power Automate y actualiza `config.js`.
  - Para mayor protección, TI puede evaluar más adelante publicar la página en Azure Static Web Apps con acceso restringido.
- **Autocompletar por cédula:** quien escriba una cédula en la tablet ve el nombre, la empresa, la ARL y el contacto de emergencia del último registro. Si Cumplimiento prefiere no mostrar el contacto de emergencia, quita `emerNombre` y `emerTel` de la respuesta del caso `buscar`.
- **Firmas:** se guardan como imagen adjunta en cada registro de la lista, así que quedan con los mismos permisos de la lista.

---

## 6. Pruebas antes de salir a producción

- [ ] Abrir la página sin `FLOW_URL` (modo demo) y probar un ingreso y una salida.
- [ ] Configurar `FLOW_URL` y `CLAVE` y registrar un ingreso real. Verificar en la lista que llegaron todos los campos y la firma adjunta.
- [ ] Registrar la salida desde la lista "Personas dentro de la sede" y desde la búsqueda por cédula.
- [ ] Volver a registrar la misma cédula y comprobar que se autocompletan los datos.
- [ ] Desactivar el wifi de la tablet, registrar un ingreso, activarlo y confirmar que llega a SharePoint.
- [ ] Enviar una clave equivocada y comprobar que el flujo responde `401` y no guarda nada.
