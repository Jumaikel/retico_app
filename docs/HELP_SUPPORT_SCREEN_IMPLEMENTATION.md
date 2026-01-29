***REMOVED*** Implementación de Pantalla de Ayuda y Soporte

***REMOVED******REMOVED*** 📋 Resumen

Se ha implementado una pantalla completa de Ayuda y Soporte (`HelpSupportScreen`) con secciones de FAQ, información de contacto y un botón que abre el cliente de correo con información del usuario precargada.

---

***REMOVED******REMOVED*** 📁 Archivos Creados

***REMOVED******REMOVED******REMOVED*** Pantallas
- `src/features/profile/screens/HelpSupportScreen.tsx` - Pantalla principal de ayuda

***REMOVED******REMOVED******REMOVED*** Rutas
- `app/(app)/help-support/index.tsx` - Ruta de navegación

---

***REMOVED******REMOVED*** 🔧 Funcionalidades Implementadas

***REMOVED******REMOVED******REMOVED*** 1. Banner de Bienvenida

**Características:**
- ✅ Card destacado con fondo brand primary
- ✅ Ícono de ayuda grande y visible
- ✅ Título y descripción acogedora
- ✅ Diseño centrado y llamativo

***REMOVED******REMOVED******REMOVED*** 2. Preguntas Frecuentes (FAQ)

**6 preguntas comunes incluidas:**

1. **¿Cómo reservo una cancha?**
   - Proceso completo de reserva

2. **¿Cómo creo un reto?**
   - Activar "Necesito rival" en reservas

3. **¿Cómo me postulo a un reto?**
   - Navegación y postulación a retos

4. **¿Cómo cambio mi contraseña?**
   - Ruta hacia configuración de seguridad

5. **¿Cómo agrego una cancha favorita?**
   - Uso del botón de favoritos

6. **¿Cómo cancelo una reserva?**
   - Proceso de cancelación

**Diseño:**
- Ícono de libro por pregunta
- Título en negrita
- Respuesta con texto secundario
- Espaciado claro entre items

***REMOVED******REMOVED******REMOVED*** 3. Contacto con Soporte

**Información mostrada:**

***REMOVED******REMOVED******REMOVED******REMOVED*** 📧 Correo Electrónico
- Email: `reticocr@gmail.com`
- Descripción del servicio
- Ícono azul distintivo

***REMOVED******REMOVED******REMOVED******REMOVED*** ⏰ Horario de Atención
- Lunes a Viernes: 8:00 AM - 6:00 PM
- Nota sobre respuestas fuera de horario
- Ícono verde distintivo

**Botón de Contacto:**
- "Enviar correo de soporte"
- Abre cliente de correo del dispositivo
- Precarga información del usuario

***REMOVED******REMOVED******REMOVED*** 4. Envío Inteligente de Correo

**Datos precargados en el correo:**

```
Destinatario: reticocr@gmail.com
Asunto: Soporte de la app móvil ReTico

Cuerpo:
Describe tu problema o pregunta aquí:



--- Información del usuario ---
Nombre: [Nombre completo del usuario]
Email: [email del usuario]
ID de usuario: [ID numérico]
Rol: [Jugador/Administrador de Cancha]
Proveedor de autenticación: [LOCAL/GOOGLE]
Versión de la app: 1.0.0
Plataforma: [iOS/Android] [Versión]
```

**Ventajas:**
- ✅ Identificación rápida del usuario
- ✅ Contexto técnico para diagnóstico
- ✅ Usuario solo escribe su problema
- ✅ Soporte más eficiente

***REMOVED******REMOVED******REMOVED*** 5. Manejo de Errores

**Casos manejados:**

1. **Usuario no logueado:**
   ```
   Alert: "Debes iniciar sesión para contactar con soporte"
   ```

2. **Cliente de correo no disponible:**
   ```
   Alert con opciones:
   - Copiar email
   - OK (cerrar)
   ```

3. **Error al abrir correo:**
   ```
   Alert con email de contacto manual
   ```

***REMOVED******REMOVED******REMOVED*** 6. Recursos Adicionales

**Dos tips informativos:**
- Problemas con pagos → Contactar admin de cancha
- Dudas sobre reserva → Ver "Mis Reservas"

---

***REMOVED******REMOVED*** 🎨 UI/UX

***REMOVED******REMOVED******REMOVED*** Estructura Visual:

1. **Banner de Bienvenida (Card destacado)**
   - Fondo: Brand primary
   - Ícono: 80x80 en círculo
   - Texto blanco
   - Centrado

2. **Sección FAQ**
   - Lista de preguntas
   - Ícono de libro por item
   - Pregunta en negrita
   - Respuesta indentada

3. **Sección Contacto**
   - Card con padding
   - Items con iconos circulares
   - Divisores entre items
   - Botón principal al final

4. **Recursos Adicionales**
   - Card simple
   - Items con iconos
   - Texto secundario

***REMOVED******REMOVED******REMOVED*** Colores:

```typescript
// Banner
backgroundColor: colors.brand.primary
textColor: "***REMOVED***ffffff"

// FAQ
iconColor: colors.semantic.info.main
textColor: colors.light.text.primary/secondary

// Contacto
Email: colors.semantic.info (azul)
Horario: colors.semantic.success (verde)

// Botón
variant: "primary" (brand.primary)
```

---

***REMOVED******REMOVED*** 🔄 Integración

***REMOVED******REMOVED******REMOVED*** Uso de Linking API:

```typescript
import { Linking } from "react-native";

const mailtoUrl = `mailto:${recipient}?subject=${subject}&body=${body}`;

Linking.canOpenURL(mailtoUrl)
  .then((supported) => {
    if (supported) {
      Linking.openURL(mailtoUrl);
    } else {
      // Mostrar alerta con email
    }
  })
  .catch(() => {
    // Manejar error
  });
```

***REMOVED******REMOVED******REMOVED*** En ProfileScreen:

```tsx
{
  icon: HelpCircle,
  label: "Ayuda y soporte",
  onPress: () => router.push("/(app)/help-support"),
}
```

***REMOVED******REMOVED******REMOVED*** Navegación:
- Accesible desde Perfil → Configuración → Ayuda y soporte
- Ruta: `/(app)/help-support`
- Header con navegación de regreso

---

***REMOVED******REMOVED*** 📱 Compatibilidad

***REMOVED******REMOVED******REMOVED*** Plataformas:

**iOS:**
- ✅ Abre Mail app nativa
- ✅ URL scheme: `mailto:`
- ✅ Datos precargados funcionan

**Android:**
- ✅ Abre cliente de email predeterminado
- ✅ Si hay múltiples clientes, muestra selector
- ✅ Datos precargados funcionan

**Fallback:**
- Si no hay cliente de correo instalado
- Muestra alerta con email
- Opción de copiar email manualmente

---

***REMOVED******REMOVED*** 🧪 Casos de Prueba

***REMOVED******REMOVED******REMOVED*** Funcionalidad de Correo:
1. ✅ Usuario logueado → Presiona botón → Abre correo con datos
2. ✅ Usuario no logueado → Presiona botón → Muestra error
3. ✅ Sin cliente de correo → Muestra alerta con email
4. ✅ Información del usuario correcta en el cuerpo
5. ✅ Asunto correcto
6. ✅ Destinatario correcto

***REMOVED******REMOVED******REMOVED*** UI/UX:
1. ✅ Banner visible y atractivo
2. ✅ FAQ legibles y claras
3. ✅ Información de contacto visible
4. ✅ Scroll suave
5. ✅ Botón accesible
6. ✅ Responsive en diferentes tamaños

***REMOVED******REMOVED******REMOVED*** Navegación:
1. ✅ Acceso desde perfil funciona
2. ✅ Botón de regreso funciona
3. ✅ Header se muestra correctamente

---

***REMOVED******REMOVED*** 📝 Contenido del FAQ

Las preguntas frecuentes cubren:
- ✅ Funcionalidades principales (Reservas, Retos)
- ✅ Configuración de cuenta (Contraseña, Favoritos)
- ✅ Gestión de reservas (Cancelación)
- ✅ Respuestas claras y concisas
- ✅ Guía paso a paso

---

***REMOVED******REMOVED*** 🔮 Mejoras Futuras

1. **FAQ Expandible:**
   - Accordions colapsables
   - Búsqueda en FAQ
   - Categorías de preguntas

2. **Chat en Vivo:**
   - Integración con servicio de chat
   - Respuestas automáticas
   - Horario de disponibilidad

3. **Base de Conocimiento:**
   - Artículos detallados
   - Videos tutoriales
   - Guías ilustradas

4. **Formulario de Contacto:**
   - Formulario in-app
   - Categorización de problemas
   - Adjuntar capturas de pantalla

5. **Histórico de Consultas:**
   - Ver tickets previos
   - Estado de resolución
   - Respuestas recibidas

6. **Valoración de Soporte:**
   - Rating de respuestas
   - Feedback del servicio
   - Mejora continua

---

***REMOVED******REMOVED*** ✨ Estado Final

✅ **Pantalla de ayuda completamente funcional**
✅ **FAQ con 6 preguntas comunes**
✅ **Botón de correo con datos precargados**
✅ **Información del usuario incluida automáticamente**
✅ **Manejo robusto de errores**
✅ **Integrada con ProfileScreen**
✅ **UI/UX clara y atractiva**
✅ **Compatible con iOS y Android**
✅ **Sin errores de compilación**

---

***REMOVED******REMOVED*** 📧 Información de Contacto Configurada

**Email de Soporte:** reticocr@gmail.com
**Asunto Predefinido:** Soporte de la app móvil ReTico
**Horario:** Lunes a Viernes, 8:00 AM - 6:00 PM

El correo incluye automáticamente:
- Nombre completo del usuario
- Email del usuario
- ID de usuario
- Rol (Jugador/Administrador)
- Proveedor de autenticación
- Versión de la app
- Plataforma del dispositivo
