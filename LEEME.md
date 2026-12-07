# Municipalidad de Pilar (Córdoba): prototipo web

Abrí `index.html` en el navegador con doble clic. No hace falta instalar nada. El mapa necesita internet.

## Secciones
- **Inicio**: buscador, accesos rápidos, trámites destacados, mapa de comercios, noticias y agenda.
- **Trámites**: guía con filtros. La ficha modelo es **Pasaporte**, con requisitos tildables, costos, paso a paso, mapa y preguntas frecuentes.
- **Turnos online**: elegís trámite, fecha, horario y cargás tus datos. Al final recibís un código y podés agendarlo en Google Calendar. En "Mis turnos" los ves y cancelás.
- **Comercios**: guía con mapa, filtros por rubro y botón "Cómo llegar" a Google Maps. El alta se hace en 3 pasos y la ubicación se marca con un clic en el mapa, con el GPS o pegando un enlace de Google Maps.
- **Reclamos**: elegís el tipo, marcás el lugar en el mapa y seguís el reclamo con su número.
- **Municipio**, **Servicios**, **Noticias**, **Contacto**, búsqueda global (tecla `/`), asistente virtual y opciones de accesibilidad (tamaño de texto y alto contraste).

## Importante
- Los precios, teléfonos, direcciones y nombres son **datos de ejemplo**. Están en `js/data.js` y hay que cambiarlos por los oficiales.
- Los turnos, comercios y reclamos se guardan **solo en el navegador** (localStorage). Para usarlo de verdad hace falta un backend con base de datos y un panel de administración.
