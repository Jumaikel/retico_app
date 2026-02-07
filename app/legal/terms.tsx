/**
 * Términos y Condiciones Screen
 * Pantalla para mostrar los términos y condiciones de uso
 */

import React from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { router } from "expo-router";

export default function TermsScreen() {
  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Términos y Condiciones"
        onBack={() => router.back()}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.title}>TÉRMINOS Y CONDICIONES DE USO</Text>
          <Text style={styles.subtitle}>APLICACIÓN MÓVIL RETICO</Text>
          <Text style={styles.date}>
            Fecha de última actualización: 3 de febrero de 2026
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. INFORMACIÓN GENERAL</Text>
            <Text style={styles.paragraph}>
              Los presentes Términos y Condiciones (en adelante, los "Términos")
              regulan el acceso y uso de la aplicación móvil{" "}
              <Text style={styles.bold}>ReTico</Text> (en adelante, la
              "Aplicación" o "ReTico").
            </Text>
            <Text style={styles.paragraph}>
              Al descargar, instalar, acceder o utilizar ReTico, usted (en
              adelante, el "Usuario") acepta expresamente estos Términos, así
              como nuestra Política de Privacidad, Política de Publicidad y
              Política de Suscripciones y Pagos.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. DESCRIPCIÓN DEL SERVICIO</Text>
            <Text style={styles.paragraph}>
              ReTico es una plataforma digital que permite:
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>A los Jugadores:</Text> Buscar,
              visualizar y reservar canchas deportivas, comunicarse con otros
              usuarios, y acceder a funcionalidades según el plan contratado.
            </Text>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>A los Administradores:</Text>{" "}
              Registrar canchas deportivas, gestionar reservas, y administrar la
              información de sus establecimientos.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              3. REGISTRO Y CUENTA DE USUARIO
            </Text>
            <Text style={styles.paragraph}>
              Para utilizar ReTico, el Usuario debe:
            </Text>
            <Text style={styles.listItem}>
              • Ser mayor de 18 años o contar con autorización expresa de un
              padre o tutor legal
            </Text>
            <Text style={styles.listItem}>
              • Proporcionar información veraz, actualizada y completa durante
              el registro
            </Text>
            <Text style={styles.listItem}>
              • Crear una contraseña segura y mantenerla confidencial
            </Text>
            <Text style={styles.listItem}>
              • Aceptar estos Términos y la Política de Privacidad
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              4. USO ACEPTABLE DE LA APLICACIÓN
            </Text>
            <Text style={styles.subSectionTitle}>Usos Permitidos</Text>
            <Text style={styles.paragraph}>
              El Usuario puede utilizar ReTico exclusivamente para:
            </Text>
            <Text style={styles.listItem}>
              • Buscar y reservar canchas deportivas
            </Text>
            <Text style={styles.listItem}>
              • Administrar canchas deportivas (solo Administradores)
            </Text>
            <Text style={styles.listItem}>
              • Comunicarse con otros usuarios dentro de los canales habilitados
            </Text>

            <Text style={styles.subSectionTitle}>Usos Prohibidos</Text>
            <Text style={styles.paragraph}>Queda estrictamente prohibido:</Text>
            <Text style={styles.listItem}>
              • Utilizar la Aplicación para fines ilegales o no autorizados
            </Text>
            <Text style={styles.listItem}>
              • Publicar contenido ofensivo, discriminatorio o difamatorio
            </Text>
            <Text style={styles.listItem}>
              • Intentar acceder sin autorización a sistemas o cuentas de otros
              usuarios
            </Text>
            <Text style={styles.listItem}>
              • Realizar ingeniería inversa o modificar la Aplicación
            </Text>
            <Text style={styles.listItem}>
              • Realizar reservas fraudulentas o no honrar reservas confirmadas
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>5. PRIVACIDAD Y DATOS</Text>
            <Text style={styles.paragraph}>
              El tratamiento de datos personales se realiza conforme a la{" "}
              <Text style={styles.bold}>
                Ley N.º 8968 - Ley de Protección de la Persona frente al
                Tratamiento de sus Datos Personales
              </Text>{" "}
              de Costa Rica.
            </Text>
            <Text style={styles.paragraph}>
              Usted tiene derechos ARCO (Acceso, Rectificación, Cancelación y
              Oposición) sobre sus datos personales. Para más información,
              consulte nuestra Política de Privacidad completa.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              6. LIMITACIÓN DE RESPONSABILIDAD
            </Text>
            <Text style={styles.paragraph}>
              ReTico no garantiza disponibilidad ininterrumpida de la Aplicación
              ni funcionamiento libre de errores. La aplicación se proporciona
              "TAL CUAL" y "SEGÚN DISPONIBILIDAD".
            </Text>
            <Text style={styles.paragraph}>ReTico no es responsable de:</Text>
            <Text style={styles.listItem}>
              • Información publicada por Administradores sobre sus canchas
            </Text>
            <Text style={styles.listItem}>
              • Calidad de los servicios prestados por canchas deportivas
            </Text>
            <Text style={styles.listItem}>
              • Disputas entre Jugadores y Administradores
            </Text>
            <Text style={styles.listItem}>
              • Daños o lesiones ocurridos en instalaciones de terceros
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              7. LEGISLACIÓN APLICABLE Y JURISDICCIÓN
            </Text>
            <Text style={styles.paragraph}>
              Estos Términos se rigen por las leyes de la República de Costa
              Rica. Cualquier controversia será sometida a los tribunales
              competentes de San José, Costa Rica.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. CONTACTO</Text>
            <Text style={styles.paragraph}>
              Para consultas sobre estos Términos, puede contactarnos a través
              de la sección de Ayuda y Soporte en la Aplicación.
            </Text>
          </View>
          {/*
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>AVISO IMPORTANTE</Text>
            <Text style={styles.noticeText}>
              Este es un resumen de nuestros Términos y Condiciones completos.
              El documento completo está disponible en nuestra documentación
              legal y contiene información detallada adicional sobre sus
              derechos y obligaciones al usar ReTico.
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
