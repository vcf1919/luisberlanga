/* ============================================================================
   DATOS DE LA WEB · Clínica Dr. Luis Berlanga
   Todo lo editable está aquí. Cambia el texto entre comillas y guarda.
   Lo marcado con CONFIRMAR hay que revisarlo con el doctor antes de publicar.
   ========================================================================== */
window.CONFIG = {

  // ---- La clínica -----------------------------------------------------------
  clinica: {
    nombre: "Clínica Dr. Luis Berlanga", // En Instagram ya usan "Clínicas Dr. Luis Berlanga"
    direccion: "Av. Generalitat Valenciana, 7, planta\u00a0baja",
    localidad: "46470 Catarroja (Valencia)",
    accesible: "Local accesible.",
    coordenadas: { lat: 39.4097838, lng: -0.4060572 },
    comoLlegar: "https://www.google.com/maps/dir/?api=1&destination=39.4097838,-0.4060572",
    proximamente: "Próximamente, también en Castellón.",
  },

  // ---- Contacto -------------------------------------------------------------
  contacto: {
    telefono: { visible: "664 54 33 50", enlace: "+34664543350" }, // el de Google
    telefono2: { visible: "960 91 12 98", enlace: "+34960911298" },
    // CONFIRMAR: no está comprobado que este móvil tenga WhatsApp.
    whatsapp: "34664543350",
    mensajeValoracion: "Hola, me gustaría pedir una valoración.",
    // {importe} se sustituye por la cantidad elegida
    mensajeRegalo: "Hola, me gustaría regalar una tarjeta de Berlanga Beauty Concept ({importe}).",
  },

  // ---- Horario (hora de la península) ----------------------------------------
  // 0 domingo, 1 lunes … 6 sábado. Día que no aparece = cerrado.
  horario: {
    1: ["10:00", "20:00"],
    2: ["10:00", "20:00"],
    3: ["10:00", "20:00"],
    4: ["10:00", "20:00"],
    5: ["10:00", "20:00"],
  },
  // Días sueltos cerrados, en formato "2027-01-06". CONFIRMAR festivos y vacaciones.
  festivos: [],

  // ---- Google ---------------------------------------------------------------
  google: {
    nota: "5,0",
    resenas: 290,
    enlace: "https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica%20Dr.%20Luis%20Berlanga%20Catarroja",
  },

  // ---- Qué te preocupa --------------------------------------------------------
  // CONFIRMAR CON EL DOCTOR: visto bueno médico a tratamientos y frases.
  preocupaciones: [
    {
      nombre: "Pérdida de firmeza",
      tratamientos: ["Ultherapy Prime", "Inductores de colágeno", "Radiesse", "Radiofrecuencia"],
      valora: "Medicina estética",
      frase: "El ultrasonido estimula colágeno nuevo: la mejora se nota poco a poco, no de un día para otro.",
    },
    {
      nombre: "Líneas de expresión",
      tratamientos: ["Neuromoduladores", "Ácido hialurónico", "Mesoterapia"],
      valora: "Medicina estética",
      frase: "Cada paciente responde de forma distinta a un mismo tratamiento.", // suya, Instagram 20/11/2026
    },
    {
      nombre: "Labios, nariz y mandíbula",
      tratamientos: ["Aumento de labios", "Rinomodelación", "Marcación mandibular", "Armonización"],
      valora: "Medicina estética",
      frase: "No siempre buscamos el mismo resultado.", // suya, Instagram 14/07/2026
    },
    {
      nombre: "Ojeras y surcos",
      tratamientos: ["Tratamiento de ojeras", "Surcos nasogenianos", "Pómulos"],
      valora: "Medicina estética",
      frase: "No todas las ojeras se tratan de la misma manera.", // suya, Instagram 13/11/2026
    },
    {
      nombre: "Manchas y textura",
      tratamientos: ["Láser", "Tratamientos de calidad de piel"],
      valora: "Medicina estética y dermatología",
      frase: "Antes de tratar una mancha hay que saber qué es.",
    },
    {
      nombre: "Un lunar o algo que ha cambiado",
      tratamientos: ["Consulta de dermatología", "Cirugía dermatológica"],
      valora: "Dermatología",
      frase: "Un lunar que cambia se revisa. No se espera.",
    },
    {
      nombre: "Caída del cabello",
      tratamientos: ["Consulta de dermatología"],
      valora: "Dermatología",
      frase: "Que caiga algo de pelo cada día es normal. Se estudia cuando el ciclo se altera.",
    },
    {
      nombre: "Vello",
      tratamientos: ["Depilación láser facial y corporal"],
      valora: "Berlanga Beauty Concept",
      frase: "Se adapta a tu piel y a la zona.",
    },
  ],

  // ---- Cuatro preguntas antes de decidir --------------------------------------
  // Preguntas y respuestas publicadas por la clínica el 18/11/2026:
  // https://www.instagram.com/clinicasdrluisberlanga/p/Df4UEPKGyTt/
  preguntas: [
    { p: "¿Quién me lo va a hacer?", r: "Un tratamiento médico lo hace un médico, en un centro sanitario autorizado." },
    { p: "¿Qué producto me van a poner?", r: "Puedes pedir ver la caja y su etiqueta. Es tu derecho saberlo." },
    { p: "¿Me han valorado antes?", r: "Un buen tratamiento empieza por mirar tu cara, no por el precio." },
    { p: "¿Quién me atiende si algo no sale como esperaba?", r: "Las revisiones y el seguimiento también forman parte del tratamiento." },
  ],

  // ---- Quién te ve --------------------------------------------------------------
  // rotulo: cómo se parte el nombre en líneas dentro del rótulo.
  // foto (opcional): "assets/img/nombre.webp". Si existe, el diseño la coloca solo.
  equipo: [
    {
      visible: true,
      nombre: "Dr. Luis Berlanga",
      rotulo: ["Dr. Luis", "Berlanga"],
      especialidad: "Medicina estética",
      // Formación: Instagram 20/02/2026. SEME y colegiado: ficha pública de la SEME.
      datos: ["Fundador de la clínica.", "Especialista en Medicina de Familia (MIR).", "Máster en Medicina Estética, Universidad CEU Cardenal\u00a0Herrera.", "Socio numerario de la SEME (n.º\u00a02550).", "N.º de colegiado 464623218."],
      cita: "El tratamiento no termina cuando sales de la consulta.", // Instagram 20/11/2026
      foto: "",
    },
    {
      visible: true,
      nombre: "Dr. Ernesto Lavernia",
      rotulo: ["Dr. Ernesto", "Lavernia"],
      especialidad: "Dermatología",
      datos: ["Formado en el Hospital Vall d'Hebron de\u00a0Barcelona.", "Especializado en cáncer de piel y cirugía dermatológica."], // Instagram 15/04 y 10/11/2026
      // CONFIRMAR de oído: sale de los subtítulos de https://www.instagram.com/dr.luisberlanga/reel/DZdNe-3IQg9/
      cita: "Tengo la especialidad más bonita del mundo, que es el manejo de la piel en todos sus aspectos.",
      foto: "",
    },
    {
      visible: true, // presentada por la clínica el 16/10/2026. CONFIRMAR n.º de colegiado
      nombre: "Dra. Ana Muñoz",
      rotulo: ["Dra. Ana", "Muñoz"],
      especialidad: "Medicina estética",
      datos: ["Especializada en armonización y rejuvenecimiento facial."],
      cita: "",
      foto: "",
    },
    {
      visible: false, // CONFIRMAR que sigue en la clínica: solo aparece el 10/06/2026
      nombre: "Dr. Jolbert Barrios",
      rotulo: ["Dr. Jolbert", "Barrios"],
      especialidad: "Medicina estética y láser",
      datos: [],
      cita: "",
      foto: "",
    },
  ],
  cabina: { titulo: "En Berlanga Beauty Concept", nombres: "Claudia, Cinthia, Lucía y Sara." },

  // ---- Berlanga Beauty Concept --------------------------------------------------
  beauty: {
    servicios: ["Faciales con Hidraskin", "Indiba", "Depilación láser", "Micropigmentación"],
    importes: ["100 €", "200 €", "300 €"],
    otroImporte: "Otro importe",
  },

  // ---- Opiniones ------------------------------------------------------------------
  // Copia literal de Google, sin corregir nada. Son fragmentos.
  // sigue: true añade "…" al final. CONFIRMAR en la ficha cuáles continúan.
  resenasVisibles: true,
  // clave: la frase que se ilumina. Tiene que estar copiada tal cual del texto. Con fraseEncendida: false no se ilumina ninguna.
  // La de carmen acebron nombra al Dr. Barrios: va la última hasta confirmar que sigue en la clínica.
  fraseEncendida: true,
  resenas: [
    { nombre: "jessica tripiana", sigue: false, clave: "me recomendó lo que yo necesitaba, siendo objetivo y sincero", texto: "Era la primera vez que me hacía un tratamiento de este estilo y quería hacerlo con el mejor! El Dr Berlanga es un auténtico profesional, me recomendó lo que yo necesitaba, siendo objetivo y sincero. Llegué a él por las valoraciones y son totalmente ciertas! Recomendable 100%." },
    { nombre: "Eva Giner", sigue: false, clave: "siempre honesto en sus recomendaciones", texto: "Llevo años confiando en esta clínica para mis tratamientos de medicina estética y no puedo estar más satisfecha. El doctor es un gran profesional, con una amplia experiencia, siempre honesto en sus recomendaciones y con un trato cercano que transmite muchísima confianza." },
    { nombre: "Laura n", sigue: false, clave: "explica todo con claridad", texto: "Quiero destacar especialmente a Luis. Se nota que tiene una gran experiencia, transmite muchísima seguridad y confianza, explica todo con claridad y trabaja con una precisión increíble." },
    { nombre: "Victoria Caballero Candel", sigue: false, clave: "Me he sentido muy cómoda", texto: "He quedado muy contenta con el tratamiento facial que me ha hecho Lucía. Me he sentido muy cómoda gracias a su gran profesionalidad y cercanía." },
    { nombre: "Salome Lomouri", sigue: false, clave: "Te hacen sentir en buenas manos desde el primer momento", texto: "Mi experiencia en la Clínica Dr. Berlanga ha sido excelente. Destacaría la profesionalidad, el trato cercano y amable, así como la atención y dedicación de todo el equipo. Te hacen sentir en buenas manos desde el primer momento, transmitiendo confianza y tranquilidad. Sin duda, una clínica totalmente recomendable." },
    { nombre: "Toni Sanchez Vivas", sigue: false, clave: "explica todo con mucha paciencia", texto: "Quiero destacar el excelente trato de Lucía. Es una chica encantadora ,muy profesional amable y atenta en todo momento te hace sentir cómodo y tranquilo,explica todo con mucha paciencia y realiza su trabajo con mu chisimo cuidado ." },
    { nombre: "carmen acebron", sigue: false, clave: "siempre diciéndote las cosas claras y sinceras", texto: "Me atendió el Dr. Barrios que es super profesional y comprometido con su trabajo. Mira por tu salud y belleza, siempre diciéndote las cosas claras y sinceras." },
  ],

  // ---- Formulario --------------------------------------------------------------------
  formulario: {
    noSe: "No lo tengo claro",
    momentos: ["Por la mañana", "Por la tarde"],
    dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
    // Modo demo: no se envía nada.
    final: "Solicitud recibida. En la web definitiva os llegará directamente a recepción.",
  },

  // ---- Redes y legal --------------------------------------------------------------------
  instagram: ["dr.luisberlanga", "clinicasdrluisberlanga", "berlangabeautyconcept"],
  legal: {
    titular: "Dr Berlanga Medical Institute, S.L.P.U.",
    cif: "B-98918535",
    autorizacion: "Autorización sanitaria 19346 (U.48 medicina estética)", // CONFIRMAR: dato según la SEME
  },
};
