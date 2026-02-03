***REMOVED*** Documentación Legal de ReTico

Esta carpeta contiene los documentos legales completos de la aplicación ReTico.

***REMOVED******REMOVED*** 📄 Documentos Disponibles

***REMOVED******REMOVED******REMOVED*** 1. [TERMINOS_Y_CONDICIONES.md](TERMINOS_Y_CONDICIONES.md)
Documento completo con 17 secciones que incluye:
- Información general y descripción del servicio
- Requisitos de registro y uso aceptable
- Reservas, transacciones y suscripciones
- Publicidad y propiedad intelectual
- Privacidad y protección de datos (Ley 8968)
- Limitación de responsabilidad
- Legislación aplicable y jurisdicción (Costa Rica)

***REMOVED******REMOVED******REMOVED*** 2. [POLITICA_PRIVACIDAD.md](POLITICA_PRIVACIDAD.md)
Política de privacidad completa con 18 secciones:
- Cumplimiento con **Ley N.º 8968** de Costa Rica
- **Derechos ARCO** (Acceso, Rectificación, Cancelación, Oposición)
- Datos recopilados y finalidad del tratamiento
- Compartición con terceros (Google AdMob, proveedores de pago)
- Medidas de seguridad (cifrado TLS/SSL, SHA-256)
- Cookies e identificadores publicitarios
- Periodo de conservación de datos

***REMOVED******REMOVED******REMOVED*** 3. [POLITICA_PUBLICIDAD.md](POLITICA_PUBLICIDAD.md)
Política específica sobre publicidad con 19 secciones:
- Google AdMob - políticas y cumplimiento
- Tipos de anuncios (banners, intersticiales, video recompensados)
- Anuncios personalizados vs. no personalizados
- Control de privacidad (Android GAID / iOS IDFA)
- Contenido permitido y prohibido
- Cómo reportar anuncios inapropiados
- Eliminación de anuncios mediante plan premium

***REMOVED******REMOVED******REMOVED*** 4. [POLITICA_SUSCRIPCIONES.md](POLITICA_SUSCRIPCIONES.md)
Política de suscripciones y pagos con 20 secciones:
- Tipos de planes (Jugador Gratuito/Premium, Administrador)
- Facturación y ciclos de pago
- Renovación automática
- Cambios de plan y cancelaciones
- Política de reembolsos (garantía 7 días)
- Fallas en pagos y suspensión
- Impuestos (IVA 13% Costa Rica)
- Seguridad de pagos (PCI-DSS)

***REMOVED******REMOVED*** 📱 Integración en la App

Las pantallas legales están disponibles en:
- `/app/legal/terms.tsx` - Pantalla de Términos y Condiciones
- `/app/legal/privacy-policy.tsx` - Pantalla de Política de Privacidad

***REMOVED******REMOVED******REMOVED*** Navegación Integrada

Los documentos legales están vinculados en:

1. **AuthFooter** (`src/features/auth/components/AuthFooter.tsx`)
   - Muestra enlace "Términos y Condiciones" durante el registro
   - Navega a `/legal/terms` al hacer clic

2. **PrivacyScreen** (`src/features/profile/screens/PrivacyScreen.tsx`)
   - Sección "Más información"
   - Enlaces a Política de Privacidad completa y Términos y Condiciones
   - Navega a `/legal/privacy-policy` y `/legal/terms`

***REMOVED******REMOVED*** ⚠️ IMPORTANTE: Campos a Completar

Antes de usar estos documentos en producción, **DEBE** completar los siguientes campos marcados entre corchetes `[CAMPO]`:

***REMOVED******REMOVED******REMOVED*** Información de la Empresa
- `[NOMBRE DE LA EMPRESA/RESPONSABLE]`
- `[DIRECCIÓN EN COSTA RICA]` (dirección física completa)
- `[CÉDULA JURÍDICA]` (número de cédula jurídica)

***REMOVED******REMOVED******REMOVED*** Contactos
- `[EMAIL DE CONTACTO LEGAL]`
- `[EMAIL DE PROTECCIÓN DE DATOS]`
- `[EMAIL DE FACTURACIÓN]`
- `[EMAIL DE SOPORTE]`
- `[EMAIL DE MARKETING]`
- `[EMAIL DE VENTAS CORPORATIVAS]`
- `[NÚMERO DE CONTACTO]` (teléfono)
- `[HORARIO]` (horario de atención)

***REMOVED******REMOVED******REMOVED*** Precios y Planes
- `[PRECIO]` - Precios de los diferentes planes
- `[PRECIO ANUAL]` - Precios anuales con descuento
- `[X]` - Números específicos (límites, porcentajes, etc.)

***REMOVED******REMOVED******REMOVED*** Otros Métodos de Pago
- `[OTROS MÉTODOS DE PAGO DISPONIBLES EN COSTA RICA]`
- `[Stripe, PayPal, u otros según su implementación]`

***REMOVED******REMOVED******REMOVED*** Datos de Autoridades
- `[DIRECCIÓN DE PRODHAB]` - Agencia de Protección de Datos
- `[TELÉFONO DE PRODHAB]`
- `[WEB DE PRODHAB]`

***REMOVED******REMOVED*** 🔒 Cumplimiento Legal

***REMOVED******REMOVED******REMOVED*** Legislación de Costa Rica
Estos documentos cumplen con:
- **Ley N.º 8968** - Ley de Protección de la Persona frente al Tratamiento de sus Datos Personales
- **Ley N.º 7472** - Ley de Promoción de la Competencia y Defensa Efectiva del Consumidor
- **Código de Comercio** de Costa Rica
- **Regulaciones tributarias** (IVA, facturación electrónica)

***REMOVED******REMOVED******REMOVED*** Políticas de Plataformas
- **Google AdMob** - Políticas del programa y privacidad
- **Google Play Store** - Requisitos de contenido y privacidad
- **Apple App Store** - Directrices de privacidad

***REMOVED******REMOVED*** ⚖️ Derechos ARCO

Los documentos incluyen información clara sobre los **Derechos ARCO** del usuario:
- **Acceso:** Conocer qué datos se están tratando
- **Rectificación:** Corregir datos inexactos
- **Cancelación:** Solicitar eliminación de datos
- **Oposición:** Oponerse al tratamiento en ciertos casos

Los usuarios pueden ejercer estos derechos desde:
- Configuración > Privacidad > Ejercer derechos ARCO
- Configuración > Ayuda y Soporte
- Email directo al responsable de protección de datos

***REMOVED******REMOVED*** 📋 Checklist de Implementación

Antes de publicar la app, asegúrese de:

- [ ] Completar TODOS los campos entre corchetes
- [ ] Revisar con abogado costarricense especializado en:
  - Derecho digital
  - Protección de datos personales
  - Derecho comercial
- [ ] Revisar con contador los aspectos tributarios (IVA, facturación)
- [ ] Configurar Google AdMob correctamente
- [ ] Implementar formularios de consentimiento para:
  - Anuncios personalizados
  - Uso de ubicación
  - Términos y condiciones
  - Política de privacidad
- [ ] Configurar emails de contacto funcionales
- [ ] Establecer procedimientos para ejercicio de derechos ARCO
- [ ] Implementar sistema de facturación electrónica
- [ ] Configurar proveedores de pago (Stripe, PayPal, etc.)
- [ ] Registrar la empresa ante PRODHAB si es necesario
- [ ] Implementar medidas de seguridad descritas (cifrado, hashing)
- [ ] Configurar sistema de respaldo de datos
- [ ] Establecer políticas internas de seguridad

***REMOVED******REMOVED*** 🔄 Actualizaciones

Estos documentos están fechados: **3 de febrero de 2026**

Cuando actualice los documentos:
1. Cambiar la fecha de "última actualización"
2. Notificar a los usuarios con 30 días de anticipación (para cambios significativos)
3. Mantener versiones anteriores archivadas
4. Documentar los cambios realizados

***REMOVED******REMOVED*** 📞 Soporte Legal

**AVISO IMPORTANTE:**
Estos documentos han sido preparados siguiendo buenas prácticas legales y regulatorias actuales, pero **NO constituyen asesoría legal profesional**.

**Se recomienda ENFÁTICAMENTE** consultar con:
- Abogado especializado en derecho digital y protección de datos de Costa Rica
- Contador para aspectos fiscales y tributarios
- Consultor de privacidad para cumplimiento con Ley 8968

***REMOVED******REMOVED*** 📚 Recursos Adicionales

***REMOVED******REMOVED******REMOVED*** Enlaces Útiles
- [Ley 8968 - Protección de Datos Personales](http://www.pgrweb.go.cr/scij/Busqueda/Normativa/Normas/nrm_texto_completo.aspx?param1=NRTC&nValor1=1&nValor2=68975)
- [Políticas de Google AdMob](https://support.google.com/admob/answer/6128543)
- [Google Play - Políticas de Privacidad](https://support.google.com/googleplay/android-developer/answer/9859455)
- [Apple - Directrices de Privacidad](https://developer.apple.com/app-store/review/guidelines/***REMOVED***privacy)

***REMOVED******REMOVED******REMOVED*** Contacto PRODHAB
**Agencia de Protección de Datos de los Habitantes**
- Sitio web: [https://prodhab.go.cr/](https://prodhab.go.cr/)
- Consultas sobre cumplimiento de Ley 8968

---

**© 2026 ReTico. Documentación legal preparada conforme a la legislación de Costa Rica.**
