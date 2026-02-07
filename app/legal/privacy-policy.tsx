/**
 * Política de Privacidad Screen
 * Pantalla para mostrar la política de privacidad completa
 */

import React from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export default function PrivacyPolicyScreen() {
  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Política de Privacidad"
        onBack={() => router.back()}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.title}>POLÍTICA DE PRIVACIDAD</Text>
          <Text style={styles.subtitle}>APLICACIÓN MÓVIL RETICO</Text>
          <Text style={styles.date}>
            Fecha de última actualización: 3 de febrero de 2026
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. INTRODUCCIÓN</Text>
            <Text style={styles.paragraph}>
              Esta Política de Privacidad describe cómo ReTico recopila,
              utiliza, almacena, comparte y protege la información personal de
              los usuarios de la aplicación móvil.
            </Text>
            <Text style={styles.paragraph}>
              Esta Política se elabora en cumplimiento de la{" "}
              <Text style={styles.bold}>
                Ley N.º 8968 - Ley de Protección de la Persona frente al
                Tratamiento de sus Datos Personales
              </Text>{" "}
              de Costa Rica.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              2. DATOS PERSONALES QUE RECOPILAMOS
            </Text>

            <Text style={styles.subSectionTitle}>
              Datos Proporcionados por el Usuario
            </Text>
            <Text style={styles.listItem}>• Nombre completo</Text>
            <Text style={styles.listItem}>• Correo electrónico</Text>
            <Text style={styles.listItem}>• Número de teléfono (opcional)</Text>
            <Text style={styles.listItem}>• Contraseña (cifrada)</Text>
            <Text style={styles.listItem}>
              • Información de perfil y preferencias
            </Text>

            <Text style={styles.subSectionTitle}>
              Datos Recopilados Automáticamente
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Ubicación:</Text> Ubicación geográfica
              aproximada para mostrar canchas cercanas (solo con su
              consentimiento)
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Datos técnicos:</Text> Tipo de
              dispositivo, sistema operativo, dirección IP
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Datos de uso:</Text> Páginas
              visitadas, funciones utilizadas, tiempo de sesión
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Identificadores publicitarios:</Text>{" "}
              ID de publicidad (para usuarios con plan gratuito)
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              3. FINALIDAD DEL TRATAMIENTO DE DATOS
            </Text>
            <Text style={styles.paragraph}>
              Utilizamos sus datos personales para:
            </Text>
            <Text style={styles.listItem}>
              • Proporcionar y mejorar nuestros servicios
            </Text>
            <Text style={styles.listItem}>
              • Procesar reservas de canchas deportivas
            </Text>
            <Text style={styles.listItem}>
              • Mostrar canchas cercanas según su ubicación
            </Text>
            <Text style={styles.listItem}>
              • Facilitar comunicación entre usuarios
            </Text>
            <Text style={styles.listItem}>
              • Procesar pagos y suscripciones
            </Text>
            <Text style={styles.listItem}>
              • Enviar notificaciones sobre reservas y actualizaciones
            </Text>
            <Text style={styles.listItem}>
              • Mostrar publicidad relevante (usuarios con plan gratuito)
            </Text>
            <Text style={styles.listItem}>
              • Prevenir fraude y garantizar seguridad
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              4. COMPARTICIÓN DE DATOS CON TERCEROS
            </Text>
            <Text style={styles.paragraph}>
              Compartimos sus datos con terceros solo cuando es necesario:
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Google AdMob:</Text> Para mostrar
              publicidad (solo usuarios con plan gratuito)
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Proveedores de pago:</Text> Para
              procesar transacciones
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Servicios de análisis:</Text> Google
              Analytics, Firebase (datos agregados y anónimos)
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Autoridades:</Text> Cuando sea
              requerido por ley
            </Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>
                ReTico NO vende datos personales a terceros.
              </Text>
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              5. SUS DERECHOS (DERECHOS ARCO)
            </Text>
            <Text style={styles.paragraph}>
              Conforme a la Ley 8968 de Costa Rica, usted tiene derecho a:
            </Text>

            <View style={styles.rightBox}>
              <Text style={styles.rightTitle}>🔍 Acceso</Text>
              <Text style={styles.rightText}>
                Solicitar información sobre qué datos personales estamos
                tratando
              </Text>
            </View>

            <View style={styles.rightBox}>
              <Text style={styles.rightTitle}>✏️ Rectificación</Text>
              <Text style={styles.rightText}>
                Solicitar la corrección de datos inexactos o desactualizados
              </Text>
            </View>

            <View style={styles.rightBox}>
              <Text style={styles.rightTitle}>🗑️ Cancelación</Text>
              <Text style={styles.rightText}>
                Solicitar la eliminación de sus datos personales
              </Text>
            </View>

            <View style={styles.rightBox}>
              <Text style={styles.rightTitle}>🚫 Oposición</Text>
              <Text style={styles.rightText}>
                Oponerse al tratamiento de sus datos en ciertas circunstancias
              </Text>
            </View>

            <Text style={styles.paragraph}>
              Para ejercer estos derechos, puede contactarnos a través de la
              sección de Configuración {">"} Privacidad {">"} Ejercer derechos
              ARCO, o desde Ayuda y Soporte.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>6. SEGURIDAD DE DATOS</Text>
            <Text style={styles.paragraph}>
              Implementamos medidas de seguridad técnicas y organizativas:
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Cifrado:</Text> Todos los datos
              sensibles se cifran en tránsito (TLS/SSL) y en reposo
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Contraseñas:</Text> Almacenadas con
              hash seguro (SHA-256)
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Acceso limitado:</Text> Solo personal
              autorizado puede acceder a datos personales
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Auditorías:</Text> Revisiones de
              seguridad periódicas
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              7. COOKIES Y IDENTIFICADORES PUBLICITARIOS
            </Text>
            <Text style={styles.paragraph}>
              Utilizamos identificadores de publicidad de dispositivos móviles:
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Android:</Text> Google Advertising ID
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>iOS:</Text> Identifier for Advertisers
              (IDFA)
            </Text>
            <Text style={styles.paragraph}>
              Puede desactivar anuncios personalizados desde la configuración de
              su dispositivo o desde Configuración {">"} Privacidad {">"}{" "}
              Publicidad en la aplicación.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. PERIODO DE CONSERVACIÓN</Text>
            <Text style={styles.paragraph}>
              Conservamos sus datos personales durante:
            </Text>
            <Text style={styles.listItem}>
              • Mientras su cuenta permanezca activa
            </Text>
            <Text style={styles.listItem}>
              • 5 años para datos de transacciones (requisitos fiscales)
            </Text>
            <Text style={styles.listItem}>
              • Hasta que retire su consentimiento para marketing
            </Text>
            <Text style={styles.paragraph}>
              Tras estos periodos, sus datos serán eliminados o anonimizados de
              forma irreversible.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>9. PRIVACIDAD DE MENORES</Text>
            <Text style={styles.paragraph}>
              ReTico no está dirigida a menores de 18 años. No recopilamos
              intencionadamente datos de menores sin consentimiento parental
              verificable.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>10. CAMBIOS A ESTA POLÍTICA</Text>
            <Text style={styles.paragraph}>
              Podemos actualizar esta Política periódicamente. Los cambios
              significativos serán notificados mediante notificación en la
              aplicación o correo electrónico.
            </Text>
          </View>
          {/*
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>CONTACTO</Text>
            <Text style={styles.noticeText}>
              Para consultas sobre privacidad o para ejercer sus derechos, puede
              contactarnos a través de:
            </Text>
            <Text style={styles.noticeText}>
              • Configuración {">"} Ayuda y Soporte
            </Text>
            <Text style={styles.noticeText}>
              • Configuración {">"} Privacidad {">"} Ejercer derechos ARCO
            </Text>
          </View>
          */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2026 ReTico</Text>
            <Text style={styles.footerText}>Todos los derechos reservados</Text>
          </View>
        </View>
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
  content: {
    padding: spacing[4],
  },
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    textAlign: "center",
    marginBottom: spacing[2],
  },
  subtitle: {
    ...typography.variants.h3,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[2],
  },
  date: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    ...typography.variants.h2,
    color: colors.brand.primary,
    marginBottom: spacing[3],
  },
  subSectionTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginTop: spacing[3],
    marginBottom: spacing[2],
  },
  paragraph: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    lineHeight: 24,
    marginBottom: spacing[3],
  },
  listItem: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    lineHeight: 24,
    marginBottom: spacing[2],
    paddingLeft: spacing[2],
  },
  bold: {
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  rightBox: {
    backgroundColor: colors.light.background.secondary,
    padding: spacing[3],
    borderRadius: spacing.radius.md,
    marginBottom: spacing[3],
    borderLeftWidth: 3,
    borderLeftColor: colors.brand.primary,
  },
  rightTitle: {
    ...typography.variants.body,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  rightText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  notice: {
    backgroundColor: colors.semantic.info.bg,
    padding: spacing[4],
    borderRadius: spacing.radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.semantic.info.main,
    marginTop: spacing[4],
    marginBottom: spacing[6],
  },
  noticeTitle: {
    ...typography.variants.h3,
    color: colors.semantic.info.dark,
    marginBottom: spacing[2],
  },
  noticeText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.info.dark,
    lineHeight: 20,
    marginBottom: spacing[1],
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  footerText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
});
