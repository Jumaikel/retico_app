/**
 * FAQs Data
 * Preguntas frecuentes estáticas para la pantalla de soporte
 */

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "general" | "reservations" | "payments" | "account" | "technical";
}

export const FAQ_DATA: FAQItem[] = [
  // General
  {
    id: "faq-1",
    question: "¿Qué es Retico?",
    answer:
      "Retico es una plataforma que te permite reservar canchas deportivas de forma fácil y rápida. Puedes buscar canchas cerca de ti, ver disponibilidad en tiempo real, y realizar reservas en segundos.",
    category: "general",
  },
  {
    id: "faq-2",
    question: "¿Cómo funciona la app?",
    answer:
      "Es muy simple: 1) Busca canchas disponibles por ubicación, deporte o fecha. 2) Selecciona el horario que prefieras. 3) Confirma tu reserva y listo. Recibirás una confirmación por email y podrás ver tus reservas en la sección 'Mis Reservas'.",
    category: "general",
  },

  // Reservas
  {
    id: "faq-3",
    question: "¿Cómo puedo hacer una reserva?",
    answer:
      "Ve a la sección de búsqueda, selecciona el deporte y la fecha deseada. Verás las canchas disponibles con sus horarios. Elige la que prefieras, selecciona el horario y confirma tu reserva.",
    category: "reservations",
  },
  {
    id: "faq-4",
    question: "¿Puedo cancelar una reserva?",
    answer:
      "Sí, puedes cancelar tu reserva desde la sección 'Mis Reservas'. Ten en cuenta que algunas canchas tienen políticas de cancelación con tiempo mínimo de anticipación. Revisa los términos antes de confirmar.",
    category: "reservations",
  },
  {
    id: "faq-5",
    question: "¿Con cuánta anticipación puedo reservar?",
    answer:
      "Depende de cada cancha. Generalmente puedes reservar con hasta 30 días de anticipación. Algunas canchas premium permiten reservas con más tiempo.",
    category: "reservations",
  },
  {
    id: "faq-6",
    question: "¿Puedo invitar a otros jugadores a mi reserva?",
    answer:
      "Sí, puedes compartir tu reserva con otros usuarios de la app. Ellos recibirán una notificación y podrán confirmar su asistencia.",
    category: "reservations",
  },

  // Pagos
  {
    id: "faq-7",
    question: "¿Qué métodos de pago aceptan?",
    answer:
      "Aceptamos tarjetas de crédito y débito (Visa, Mastercard, American Express), así como pagos por transferencia en algunos casos. Los métodos disponibles pueden variar según la cancha.",
    category: "payments",
  },
  {
    id: "faq-8",
    question: "¿Es seguro pagar por la app?",
    answer:
      "Absolutamente. Utilizamos encriptación de grado bancario y procesadores de pago certificados (PCI DSS). Tu información financiera nunca se almacena en nuestros servidores.",
    category: "payments",
  },
  {
    id: "faq-9",
    question: "¿Cómo funciona el reembolso?",
    answer:
      "Si cancelas tu reserva dentro del tiempo permitido por la política de la cancha, el reembolso se procesará automáticamente. El tiempo de acreditación depende de tu banco (generalmente 5-10 días hábiles).",
    category: "payments",
  },

  // Cuenta
  {
    id: "faq-10",
    question: "¿Cómo cambio mi contraseña?",
    answer:
      "Ve a Configuración > Cuenta > Cambiar contraseña. Necesitarás ingresar tu contraseña actual y la nueva contraseña dos veces para confirmar.",
    category: "account",
  },
  {
    id: "faq-11",
    question: "¿Cómo actualizo mis datos personales?",
    answer:
      "En la sección 'Mi Perfil' puedes editar tu nombre, foto, teléfono y otros datos. Algunos cambios pueden requerir verificación.",
    category: "account",
  },
  {
    id: "faq-12",
    question: "¿Puedo eliminar mi cuenta?",
    answer:
      "Sí, puedes solicitar la eliminación de tu cuenta desde Configuración > Cuenta > Eliminar cuenta. Esta acción es irreversible y eliminará todos tus datos.",
    category: "account",
  },

  // Técnico
  {
    id: "faq-13",
    question: "La app no me deja iniciar sesión",
    answer:
      "Verifica que tu email y contraseña sean correctos. Si olvidaste tu contraseña, usa la opción 'Recuperar contraseña'. Si el problema persiste, intenta cerrar y abrir la app, o reinstalarla.",
    category: "technical",
  },
  {
    id: "faq-14",
    question: "No recibo las notificaciones",
    answer:
      "Asegúrate de tener las notificaciones habilitadas en la configuración de tu dispositivo. Ve a Configuración del teléfono > Aplicaciones > Retico > Notificaciones y actívalas.",
    category: "technical",
  },
  {
    id: "faq-15",
    question: "La app se cierra inesperadamente",
    answer:
      "Intenta actualizar la app a la última versión. Si el problema continúa, cierra todas las apps en segundo plano y reinicia tu dispositivo. También puedes intentar reinstalar la app.",
    category: "technical",
  },
];

export const FAQ_CATEGORIES = [
  { id: "all", label: "Todas" },
  { id: "general", label: "General" },
  { id: "reservations", label: "Reservas" },
  { id: "payments", label: "Pagos" },
  { id: "account", label: "Cuenta" },
  { id: "technical", label: "Técnico" },
] as const;

export type FAQCategory = (typeof FAQ_CATEGORIES)[number]["id"];
