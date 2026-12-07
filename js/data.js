/* Datos de demostración del prototipo.
   Todos los valores (precios, teléfonos, direcciones, nombres) son de ejemplo
   y deben reemplazarse por la información oficial del municipio. */

const PILAR_CENTER = [-31.6792, -63.8797];
const PALACIO = { nombre: "Palacio Municipal", dir: "Plaza principal · Pilar, Córdoba", lat: -31.6789, lng: -63.8792 };

const CATEGORIAS = [
  { id: "documentacion", nombre: "Documentación", icon: "🪪" },
  { id: "transito", nombre: "Tránsito", icon: "🚗" },
  { id: "comercio", nombre: "Comercio e industria", icon: "🏪" },
  { id: "tasas", nombre: "Tasas y pagos", icon: "💳" },
  { id: "obras", nombre: "Obras privadas", icon: "🏗️" },
  { id: "social", nombre: "Desarrollo social", icon: "🤝" },
];

const TRAMITES = [
  {
    slug: "pasaporte", titulo: "Pasaporte", cat: "documentacion", icon: "🛂", turno: true, online: false, destacado: true,
    resumen: "Tramitá tu pasaporte argentino en el Centro de Documentación municipal, sin viajar a la ciudad de Córdoba.",
    que: "El pasaporte es el documento de viaje que acredita tu identidad y nacionalidad para salir del país. Lo emite el RENAPER y podés iniciarlo en el Centro de Documentación de Pilar, con turno previo. Tiene una validez de 10 años para mayores de 18 y de 5 años para menores.",
    requisitos: {
      "Mayores de 18 años": [
        "DNI vigente (tarjeta, no se acepta la constancia de DNI en trámite).",
        "Pasaporte anterior, si tenés uno (vigente o vencido).",
        "Comprobante de pago de la tasa nacional (se puede abonar en el lugar).",
        "Presentarse personalmente: se toman foto, firma y huellas digitales.",
      ],
      "Menores de 18 años": [
        "DNI vigente del menor.",
        "Presencia del menor y de ambos padres con sus DNI, o de uno con autorización del otro.",
        "Partida de nacimiento si el DNI no consigna los datos filiatorios.",
        "En caso de tutela: resolución judicial que la acredite.",
      ],
    },
    costos: [
      ["Pasaporte regular", "15 días hábiles", "$ 70.000"],
      ["Pasaporte exprés", "96 horas hábiles", "$ 160.000"],
      ["Pasaporte exprés 24 hs", "24 horas hábiles", "$ 260.000"],
    ],
    costosNota: "Valores de referencia para la demostración. El monto vigente lo fija el RENAPER y puede cambiar.",
    pasos: [
      ["Sacá tu turno online", "Elegí el día y horario que te queden cómodos desde la sección Turnos."],
      ["Prepará la documentación", "Revisá la lista de requisitos y marcá lo que ya tenés."],
      ["Presentate en el Centro de Documentación", "Llegá 10 minutos antes con tu DNI. Se toman tus datos biométricos."],
      ["Aboná la tasa", "Podés pagar con tarjeta de débito, crédito o en efectivo."],
      ["Recibí tu pasaporte", "Llega por correo a tu domicilio o lo retirás en el municipio, según elijas."],
    ],
    donde: { lugar: "Centro de Documentación – Palacio Municipal", dir: "Plaza principal, Pilar", horario: "Lunes a viernes de 7:30 a 12:30 hs", tel: "(03572) 000-000 int. 120" },
    faq: [
      ["¿Puedo viajar con el pasaporte vencido?", "No. Para salir del país necesitás un pasaporte vigente. Los países del Mercosur aceptan el DNI vigente."],
      ["¿Cómo sigo el estado de mi trámite?", "Desde Mi Argentina o con el número de trámite que figura en tu comprobante."],
      ["¿Qué pasa si pierdo el turno?", "Podés cancelarlo y sacar otro desde Mis turnos. Te pedimos avisar para liberar el horario a otro vecino."],
      ["¿Puede tramitarlo otra persona por mí?", "No, el trámite es personal porque se toman foto, firma y huellas."],
    ],
  },
  {
    slug: "dni", titulo: "DNI", cat: "documentacion", icon: "🪪", turno: true, destacado: true,
    resumen: "Nuevo ejemplar, actualización de los 5–8 y 14 años, cambio de domicilio y extravío.",
    que: "Gestioná tu Documento Nacional de Identidad en el Registro Civil local. Incluye actualizaciones obligatorias, cambio de domicilio y nuevos ejemplares por robo o extravío.",
    requisitos: { "General": ["DNI anterior o denuncia de extravío.", "Constancia de domicilio si hay cambio.", "Para menores: presencia de madre, padre o tutor con DNI."] },
    costos: [["Nuevo ejemplar / cambio de domicilio", "15 días hábiles", "$ 6.000"], ["DNI exprés", "24 a 72 hs", "$ 30.000"], ["Actualización 5–8 y 14 años", "15 días hábiles", "Sin cargo"]],
    pasos: [["Sacá turno", "Elegí fecha y horario."], ["Presentate con la documentación", "Se toman foto y huellas."], ["Recibí tu DNI", "Llega por correo a tu domicilio."]],
    donde: { lugar: "Registro Civil Pilar", dir: "Calle de ejemplo 123", horario: "Lunes a viernes de 7 a 13 hs", tel: "(03572) 000-000 int. 121" },
    faq: [["¿Cuándo tengo que actualizar el DNI?", "Entre los 5 y 8 años y a partir de los 14 años."]],
  },
  {
    slug: "licencia-de-conducir", titulo: "Licencia de conducir", cat: "transito", icon: "🚗", turno: true, destacado: true,
    resumen: "Original, renovación, ampliación de categoría y duplicado de tu licencia nacional.",
    que: "La Licencia Nacional de Conducir habilita a circular en todo el país. En Pilar podés tramitar el original, renovarla, ampliar categoría o pedir un duplicado.",
    requisitos: { "Original": ["DNI con domicilio en Pilar.", "Curso de educación vial aprobado.", "Examen psicofísico, teórico y práctico.", "Grupo sanguíneo.", "Libre deuda de infracciones (CENAT)."], "Renovación": ["DNI.", "Licencia anterior.", "Examen psicofísico.", "Pago del CENAT."] },
    costos: [["Original (5 años)", "En el día", "$ 25.000"], ["Renovación", "En el día", "$ 20.000"], ["Duplicado", "En el día", "$ 12.000"]],
    pasos: [["Pagá el CENAT", "Desde la web nacional."], ["Sacá turno", "Elegí fecha y horario."], ["Rendí los exámenes", "Psicofísico, teórico y práctico."], ["Retirá tu licencia", "Te la entregamos impresa en el momento."]],
    donde: { lugar: "Dirección de Tránsito", dir: "Calle de ejemplo 456", horario: "Lunes a viernes de 7 a 12 hs", tel: "(03572) 000-000 int. 130" },
    faq: [["¿Puedo manejar con la licencia vencida?", "No. Hay 90 días de tolerancia solo si tenés turno de renovación."]],
  },
  {
    slug: "habilitacion-comercial", titulo: "Habilitación comercial", cat: "comercio", icon: "🏪", turno: true, online: true, destacado: true,
    resumen: "Habilitá tu comercio, industria o servicio en la ciudad de Pilar.",
    que: "Todo local comercial, industrial o de servicios necesita la habilitación municipal para funcionar. El trámite verifica las condiciones de seguridad, higiene y uso de suelo.",
    requisitos: { "Personas humanas": ["DNI del titular.", "Constancia de CUIT/AFIP.", "Contrato de alquiler o escritura del local.", "Plano o croquis del local.", "Certificado de bomberos.", "Libre deuda de tasas municipales."], "Sociedades": ["Estatuto y acta de designación de autoridades.", "CUIT de la sociedad.", "Mismos requisitos del local."] },
    costos: [["Habilitación comercio general", "10 días hábiles", "$ 35.000"], ["Rubro alimenticio", "15 días hábiles", "$ 50.000"]],
    pasos: [["Iniciá online o con turno", "Cargá los datos y adjuntá documentación."], ["Inspección del local", "Un inspector visita el comercio."], ["Retirá el certificado", "Y sumá tu comercio a la Guía Comercial de Pilar."]],
    donde: { lugar: "Oficina de Comercio", dir: "Palacio Municipal", horario: "Lunes a viernes de 7 a 13 hs", tel: "(03572) 000-000 int. 140" },
    faq: [["¿Mi comercio aparece en la guía?", "Sí, una vez habilitado podés registrarlo en la Guía Comercial para que figure en el mapa."]],
  },
  {
    slug: "tasas-municipales", titulo: "Pago de tasas municipales", cat: "tasas", icon: "💳", online: true, destacado: true,
    resumen: "Consultá y pagá la tasa de servicios a la propiedad, comercio y automotor.",
    que: "Consultá tu deuda, descargá cupones y pagá online con tarjeta, transferencia o en los puntos de cobro habilitados.",
    requisitos: { "General": ["Número de cuenta o partida.", "DNI o CUIT del titular."] },
    costos: [["Pago anual anticipado", "—", "10% de descuento"], ["Débito automático", "—", "5% de descuento"]],
    pasos: [["Ingresá tu número de cuenta", "Lo encontrás en tu cupón."], ["Elegí las cuotas a pagar", "Podés pagar varias juntas."], ["Pagá online", "Tarjeta, transferencia o QR."]],
    donde: { lugar: "Rentas Municipales", dir: "Palacio Municipal", horario: "Lunes a viernes de 7 a 13 hs", tel: "(03572) 000-000 int. 110" },
    faq: [["¿Puedo adherirme a débito automático?", "Sí, desde Rentas o en la oficina con tu CBU."]],
  },
  { slug: "libre-deuda", titulo: "Certificado de libre deuda", cat: "tasas", icon: "📄", online: true, destacado: true, resumen: "Solicitá el libre deuda de inmuebles, comercios o automotores." },
  { slug: "patente-automotor", titulo: "Patente automotor", cat: "transito", icon: "🚙", online: true, resumen: "Alta, baja y pago del impuesto automotor municipal." },
  { slug: "infracciones", titulo: "Consulta de infracciones", cat: "transito", icon: "🚦", online: true, resumen: "Consultá y pagá multas de tránsito o presentá un descargo." },
  { slug: "partidas", titulo: "Partidas de nacimiento, matrimonio y defunción", cat: "documentacion", icon: "📜", turno: true, resumen: "Pedí copias de actas del Registro Civil." },
  { slug: "planos-de-obra", titulo: "Presentación de planos de obra", cat: "obras", icon: "📐", turno: true, resumen: "Permisos de edificación, ampliaciones y regularización de obras." },
  { slug: "conexion-servicios", titulo: "Conexión de agua y cloacas", cat: "obras", icon: "🚰", resumen: "Solicitá la conexión domiciliaria a la red." },
  { slug: "carnet-manipulador", titulo: "Carnet de manipulación de alimentos", cat: "comercio", icon: "🍽️", turno: true, resumen: "Curso y carnet obligatorio para trabajar con alimentos." },
  { slug: "ayuda-social", titulo: "Asistencia social", cat: "social", icon: "🤝", turno: true, resumen: "Programas de acompañamiento, módulos alimentarios y ayudas económicas." },
  { slug: "tarifa-social", titulo: "Tarifa social", cat: "social", icon: "🏠", resumen: "Solicitá el beneficio de tasa reducida para tu vivienda." },
];

const RUBROS = [
  { id: "Gastronomía", icon: "🍕" },
  { id: "Almacén y súper", icon: "🛒" },
  { id: "Salud", icon: "💊" },
  { id: "Indumentaria", icon: "👕" },
  { id: "Servicios", icon: "🔧" },
  { id: "Alojamiento", icon: "🛏️" },
  { id: "Agro", icon: "🌾" },
  { id: "Otros", icon: "🏬" },
];

const COMERCIOS_DEMO = [
  { id: "c1", nombre: "Panadería La Espiga", rubro: "Gastronomía", dir: "Calle de ejemplo 210", tel: "3572000001", horario: "Lun a sáb 7–13 y 17–21", lat: -31.6801, lng: -63.8812, desc: "Pan casero, facturas y tortas por encargo." },
  { id: "c2", nombre: "Pizzería Don Pilar", rubro: "Gastronomía", dir: "Calle de ejemplo 455", tel: "3572000002", horario: "Mar a dom 20–00", lat: -31.6776, lng: -63.8771, desc: "Pizzas a la piedra y empanadas. Delivery." },
  { id: "c3", nombre: "Súper El Molino", rubro: "Almacén y súper", dir: "Calle de ejemplo 89", tel: "3572000003", horario: "Todos los días 8–21", lat: -31.6810, lng: -63.8770, desc: "Almacén, carnicería y verdulería." },
  { id: "c4", nombre: "Farmacia Central", rubro: "Salud", dir: "Frente a la plaza", tel: "3572000004", horario: "Lun a sáb 8–21", lat: -31.6786, lng: -63.8805, desc: "Obras sociales, perfumería y turnos de guardia." },
  { id: "c5", nombre: "Tienda Río Segundo", rubro: "Indumentaria", dir: "Calle de ejemplo 300", tel: "3572000005", horario: "Lun a sáb 9–13 y 17–20:30", lat: -31.6770, lng: -63.8820, desc: "Ropa urbana y calzado para toda la familia." },
  { id: "c6", nombre: "Gomería y Lubricentro Ruta 9", rubro: "Servicios", dir: "Ruta Nac. 9, acceso", tel: "3572000006", horario: "Lun a sáb 8–19", lat: -31.6832, lng: -63.8745, desc: "Cambio de aceite, cubiertas y auxilio." },
  { id: "c7", nombre: "Hospedaje El Sol", rubro: "Alojamiento", dir: "Calle de ejemplo 12", tel: "3572000007", horario: "Recepción 24 hs", lat: -31.6760, lng: -63.8790, desc: "Habitaciones con desayuno y cochera." },
  { id: "c8", nombre: "Agroinsumos Pilar", rubro: "Agro", dir: "Parque industrial", tel: "3572000008", horario: "Lun a vie 7–17", lat: -31.6850, lng: -63.8860, desc: "Semillas, fertilizantes y asesoramiento técnico." },
  { id: "c9", nombre: "Heladería Dulce Río", rubro: "Gastronomía", dir: "Costanera", tel: "3572000009", horario: "Todos los días 14–00", lat: -31.6750, lng: -63.8755, desc: "Helado artesanal frente al río." },
  { id: "c10", nombre: "Ferretería San José", rubro: "Servicios", dir: "Calle de ejemplo 640", tel: "3572000010", horario: "Lun a sáb 8–12:30 y 16:30–20", lat: -31.6815, lng: -63.8830, desc: "Herramientas, pinturería y electricidad." },
];

const NOTICIAS = [
  { id: 1, cat: "Obras", fecha: "2026-12-05", icon: "🏗️", color: "#E9DCEB", titulo: "Avanza la pavimentación de 12 nuevas cuadras", bajada: "Los trabajos alcanzan a barrios del sector norte y mejoran la conectividad con la ruta.", cuerpo: "La Municipalidad continúa con el plan de pavimentación urbana. En esta etapa se intervienen 12 cuadras que beneficiarán a más de 300 familias. Las obras incluyen cordón cuneta, desagües pluviales y señalización. Se solicita a los vecinos circular con precaución en las zonas de trabajo." },
  { id: 2, cat: "Trámites", fecha: "2026-12-03", icon: "🛂", color: "#FFF1D6", titulo: "Ya se puede sacar el pasaporte en Pilar", bajada: "El Centro de Documentación incorporó el trámite con turnos online.", cuerpo: "Los vecinos ya no necesitan viajar para tramitar el pasaporte. El turno se solicita desde la web municipal y el documento llega al domicilio. La atención es de lunes a viernes por la mañana." },
  { id: 3, cat: "Cultura", fecha: "2026-11-29", icon: "🎶", color: "#E3F5EC", titulo: "Llega una nueva edición de la Fiesta del Río", bajada: "Tres noches de música, gastronomía y artesanos en la costanera.", cuerpo: "La tradicional fiesta vuelve con artistas locales y regionales, patio de comidas con emprendedores de Pilar y feria de artesanos. La entrada es libre y gratuita." },
  { id: 4, cat: "Salud", fecha: "2026-11-26", icon: "💉", color: "#E4EEFB", titulo: "Campaña de vacunación en los barrios", bajada: "Equipos de salud recorren los barrios con el calendario completo.", cuerpo: "Se aplican vacunas del calendario nacional para todas las edades. Es necesario llevar DNI y carnet de vacunación." },
  { id: 5, cat: "Comercio", fecha: "2026-11-20", icon: "🏪", color: "#FBE5E3", titulo: "Lanzamos la Guía Comercial digital de Pilar", bajada: "Los comercios locales ya pueden registrarse y aparecer en el mapa de la ciudad.", cuerpo: "La nueva herramienta permite a cada comercio cargar sus datos, horarios y ubicación para que los vecinos y visitantes los encuentren fácilmente y lleguen con Google Maps." },
  { id: 6, cat: "Ambiente", fecha: "2026-11-15", icon: "♻️", color: "#E3F5EC", titulo: "Nuevos puntos limpios para reciclar", bajada: "Se instalaron contenedores diferenciados en plazas y escuelas.", cuerpo: "Los puntos limpios reciben plásticos, cartón, vidrio y latas. El material se destina a la planta de separación local." },
];

const AGENDA = [
  { fecha: "2026-12-12", titulo: "Feria de emprendedores", lugar: "Plaza principal · 18 hs" },
  { fecha: "2026-12-14", titulo: "Bicicleteada familiar", lugar: "Costanera · 9 hs" },
  { fecha: "2026-12-19", titulo: "Fiesta del Río – 1ª noche", lugar: "Anfiteatro municipal · 21 hs" },
  { fecha: "2026-12-23", titulo: "Encendido del árbol navideño", lugar: "Plaza principal · 20:30 hs" },
];

const SERVICIOS = {
  recoleccion: { titulo: "Recolección de residuos", icon: "🚛", texto: "La recolección domiciliaria se realiza de lunes a sábado. Sacá los residuos en el horario indicado para tu zona y separá los reciclables para los días martes y viernes.", items: [["Zona centro", "Lunes a sábado · desde las 21 hs"], ["Zona norte y sur", "Lunes a sábado · desde las 7 hs"], ["Reciclables", "Martes y viernes"], ["Ramas y escombros", "Solicitalo desde Reclamos"]] },
  salud: { titulo: "Salud · Dispensarios", icon: "🏥", texto: "Red de atención primaria de la salud con consultorios, vacunatorio y farmacia.", items: [["Dispensario central", "Lunes a viernes 7–19 hs"], ["Vacunatorio", "Lunes a viernes 8–12 hs"], ["Guardia", "24 horas · 107"]] },
  deportes: { titulo: "Deportes", icon: "⚽", texto: "Escuelas deportivas municipales gratuitas para chicos, jóvenes y adultos mayores.", items: [["Fútbol infantil", "Polideportivo · Lun, mié y vie"], ["Vóley", "Polideportivo · Mar y jue"], ["Natación de verano", "Pileta municipal · enero y febrero"], ["Gimnasia adultos mayores", "Centro de jubilados"]] },
  cultura: { titulo: "Cultura y Educación", icon: "🎭", texto: "Talleres culturales, biblioteca y propuestas educativas para todas las edades.", items: [["Talleres de música y danza", "Casa de la Cultura"], ["Biblioteca municipal", "Lunes a viernes 8–19 hs"], ["Punto digital", "Capacitaciones gratuitas"]] },
  "accion-social": { titulo: "Desarrollo Social", icon: "🤝", texto: "Acompañamiento a familias, adultos mayores y personas con discapacidad.", items: [["Asistencia alimentaria", "Con turno"], ["Programa adultos mayores", "Centro de día"], ["Género y diversidad", "Atención confidencial"]] },
  turismo: { titulo: "Qué hacer en Pilar", icon: "🌅", texto: "Pilar, a orillas del río Xanaes (Río Segundo), te espera con su costanera, su capilla histórica y la calidez de su gente.", items: [["Costanera del río", "Paseo, mates y atardeceres"], ["Capilla histórica", "Patrimonio de la ciudad"], ["Fiesta del Río", "Diciembre"], ["Gastronomía local", "Ver guía de comercios"]] },
};
