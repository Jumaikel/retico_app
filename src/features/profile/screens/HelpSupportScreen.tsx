/**
 * Help & Support Screen
 * Pantalla de ayuda y soporte con secciones informativas y contacto
 */

import React from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Linking,
  Alert,
  Platform,
} from "react-native";
import {
  Mail,
  MessageCircle,
  BookOpen,
  HelpCircle,
  Phone,
  Clock,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ProfileSection } from "../components/ProfileSharedComponents";
import { useAuthStore } from "@/store/authStore";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface HelpItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: HelpItem[] = [
  {
    question: "¿Cómo reservo una cancha?",
    answer:
      "Ve a la sección de Canchas, selecciona la cancha deseada, elige fecha y hora disponible, y confirma tu reserva. Recibirás una notificación de confirmación.",
  },
  {
    question: "¿Cómo creo un reto?",
    answer:
      'Al hacer una reserva, activa la opción "Necesito rival". Esto creará automáticamente un reto público donde otros jugadores podrán postularse.',
  },
  {
    question: "¿Cómo me postulo a un reto?",
    answer:
      "Ve a la sección de Retos, navega por los retos disponibles, presiona el que te interese y selecciona 'Postularse'. Indica cuántos jugadores llevarás contigo.",
  },
  {
    question: "¿Cómo cambio mi contraseña?",
    answer:
      "Ve a tu Perfil > Configuración > Seguridad > Cambiar contraseña. Ingresa tu contraseña actual y la nueva contraseña dos veces para confirmar.",
  },
  {
    question: "¿Cómo agrego una cancha favorita?",
    answer:
      "En el detalle de cualquier cancha, presiona el ícono de corazón para agregarla a tus favoritos. Podrás verlas rápidamente en tu sección de favoritos.",
  },
  {
    question: "¿Cómo cancelo una reserva?",
    answer:
      "Ve a Mis Reservas, selecciona la reserva que deseas cancelar y presiona 'Cancelar reserva'. Las políticas de cancelación dependen de cada cancha.",
  },
];

export default function HelpSupportScreen() {
  const { user } = useAuthStore();

  const handleContactSupport = () => {
    if (!user) {
      Alert.alert("Error", "Debes iniciar sesión para contactar con soporte.");
      return;
    }

    // Preparar información del usuario para el correo
    const userInfo = `
    
    
--- Información del usuario ---
Nombre: ${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}
Email: ${user.email}
ID de usuario: ${user.id}
Rol: ${user.roleId === 1 ? "Jugador" : user.roleId === 2 ? "Administrador de Cancha" : "Otro"}
Proveedor de autenticación: ${user.authProvider}
Versión de la app: 1.0.0
Plataforma: ${Platform.OS} ${Platform.Version}
    `.trim();

    const recipient = "reticocr@gmail.com";
    const subject = encodeURIComponent("Soporte de la app móvil ReTico");
    const body = encodeURIComponent(
      `Describe tu problema o pregunta aquí:\n\n\n\n${userInfo}`,
    );

    const mailtoUrl = `mailto:${recipient}?subject=${subject}&body=${body}`;

    Linking.canOpenURL(mailtoUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(mailtoUrl);
        } else {
          Alert.alert(
            "Error",
            "No se pudo abrir la aplicación de correo. Por favor, envía un email manualmente a reticocr@gmail.com",
            [
              {
                text: "Copiar email",
                onPress: () => {
                  // En una app real, usarías Clipboard de expo
                  Alert.alert("Email", "reticocr@gmail.com");
                },
              },
              {
                text: "OK",
                style: "cancel",
              },
            ],
          );
        }
      })
      .catch(() => {
        Alert.alert(
          "Error",
          "Ocurrió un error al abrir la aplicación de correo. Por favor, contacta a reticocr@gmail.com",
        );
      });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de bienvenida */}
        <Card style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <View style={styles.welcomeIconContainer}>
              <HelpCircle size={40} color={colors.brand.primary} />
            </View>
            <Text style={styles.welcomeTitle}>¿En qué podemos ayudarte?</Text>
            <Text style={styles.welcomeDescription}>
              Encuentra respuestas rápidas a las preguntas más frecuentes o
              contáctanos directamente.
            </Text>
          </View>
        </Card>

        {/* Sección: Preguntas Frecuentes */}
        <ProfileSection title="Preguntas frecuentes" style={styles.section}>
          <View style={styles.faqContainer}>
            {FAQ_ITEMS.map((item, index) => (
              <View key={index} style={styles.faqItem}>
                <View style={styles.faqHeader}>
                  <BookOpen
                    size={18}
                    color={colors.semantic.info.main}
                    style={styles.faqIcon}
                  />
                  <Text style={styles.faqQuestion}>{item.question}</Text>
                </View>
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              </View>
            ))}
          </View>
        </ProfileSection>

        {/* Sección: Contacto */}
        <ProfileSection title="Contacta con nosotros" style={styles.section}>
          <Card style={styles.contactCard}>
            <View style={styles.contactItem}>
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: colors.semantic.info.bg },
                ]}
              >
                <Mail size={24} color={colors.semantic.info.main} />
              </View>
              <View style={styles.contactContent}>
                <Text style={styles.contactTitle}>Correo electrónico</Text>
                <Text style={styles.contactValue}>reticocr@gmail.com</Text>
                <Text style={styles.contactDescription}>
                  Envíanos un correo con tu consulta. Te responderemos lo antes
                  posible.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.contactItem}>
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: colors.semantic.success.bg },
                ]}
              >
                <Clock size={24} color={colors.semantic.success.main} />
              </View>
              <View style={styles.contactContent}>
                <Text style={styles.contactTitle}>Horario de atención</Text>
                <Text style={styles.contactValue}>
                  Lunes a Viernes: 8:00 AM - 6:00 PM
                </Text>
                <Text style={styles.contactDescription}>
                  Respondemos los correos en horario laboral. Fuera de este
                  horario, te responderemos el siguiente día hábil.
                </Text>
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <Button variant="primary" onPress={handleContactSupport}>
                Enviar correo de soporte
              </Button>
            </View>
          </Card>
        </ProfileSection>

        {/* Sección: Recursos adicionales */}
        <ProfileSection title="Recursos adicionales" style={styles.section}>
          <Card style={styles.resourcesCard}>
            <View style={styles.resourceItem}>
              <MessageCircle size={20} color={colors.light.text.secondary} />
              <Text style={styles.resourceText}>
                Para problemas relacionado a con pagos o reservas con canchas,
                contacta directamente al administrador de la cancha y reporta
                cualquier error de la app.
              </Text>
            </View>

            <View style={styles.resourceItem}>
              <Phone size={20} color={colors.light.text.secondary} />
              <Text style={styles.resourceText}>
                Si tienes dudas sobre una reserva específica, revisa los
                detalles en la sección &quot;Mis Reservas&quot;.
              </Text>
            </View>
          </Card>
        </ProfileSection>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  section: {
    marginTop: spacing[4],
  },
  welcomeCard: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
    padding: spacing[5],
    backgroundColor: colors.brand.primary,
  },
  welcomeContent: {
    alignItems: "center",
    gap: spacing[3],
  },
  welcomeIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeTitle: {
    ...typography.variants.h4,
    color: "***REMOVED***ffffff",
    textAlign: "center",
  },
  welcomeDescription: {
    ...typography.variants.body,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    lineHeight: 22,
  },
  faqContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[4],
  },
  faqItem: {
    gap: spacing[2],
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  faqIcon: {
    marginTop: 2,
  },
  faqQuestion: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
  },
  faqAnswer: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    lineHeight: 20,
    marginLeft: spacing[7],
  },
  contactCard: {
    marginHorizontal: spacing[3],
    padding: spacing[4],
  },
  contactItem: {
    flexDirection: "row",
    gap: spacing[3],
  },
  contactIconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  contactContent: {
    flex: 1,
    gap: spacing[1],
  },
  contactTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  contactValue: {
    ...typography.variants.bodySmall,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium,
  },
  contactDescription: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    lineHeight: 18,
    marginTop: spacing[1],
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[4],
  },
  buttonContainer: {
    marginTop: spacing[4],
  },
  resourcesCard: {
    marginHorizontal: spacing[3],
    padding: spacing[4],
    gap: spacing[3],
  },
  resourceItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  resourceText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    lineHeight: 20,
    flex: 1,
  },
  bottomSpacing: {
    height: spacing[6],
  },
});
