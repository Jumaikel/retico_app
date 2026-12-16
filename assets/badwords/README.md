# Diccionarios de Palabras Ofensivas

Este directorio contiene los diccionarios de palabras ofensivas utilizados por el sistema de moderación de texto de ReTico.

## 📁 Archivos

- `badwords_es.txt` - Diccionario en español
- `badwords_en.txt` - Diccionario en inglés

## 📝 Formato

Cada archivo sigue este formato:

```
# Comentarios empiezan con #
palabra_normal
!palabra_agresiva
```

### Tipos de Palabras

1. **Palabras Normales**: Se censuran solo cuando aparecen como palabras completas (con límites de palabra)
   ```
   idiota
   stupid
   ```

2. **Palabras Agresivas** (con `!`): Se censuran incluso en substrings
   ```
   !puta
   !fuck
   ```
   Usar solo para slurs extremos o palabras que suelen camuflarse.

## 🔧 Mantenimiento

### Agregar Nueva Palabra

1. Identifica el idioma correcto (`es` o `en`)
2. Abre el archivo correspondiente
3. Agrega la palabra en minúsculas
4. NO incluyas variaciones (el sistema las detecta automáticamente):
   - ❌ No agregues: `idiota`, `idióta`, `IDIOTA`, `i.d.i.o.t.a`
   - ✅ Solo agrega: `idiota`

### Categorías Recomendadas

Para mantener organizado, agrupa las palabras por categorías:

```
# Insultos generales
idiota
tonto
estupido

# Palabras sexuales ofensivas
!puta
!puto
```

### Palabras que el Sistema Detecta Automáticamente

El sistema NO requiere que agregues variaciones. Detecta automáticamente:

1. **Tildes/Diacríticos**
   - `idiota` detecta: `idióta`, `ìdiota`, `ìdìòtà`

2. **Mayúsculas**
   - `idiota` detecta: `IDIOTA`, `IdIoTa`, `iDiOtA`

3. **Leetspeak**
   - `idiota` detecta: `1d10t4`, `1di0ta`
   - `puto` detecta: `put0`, `pu70`

4. **Separadores**
   - `idiota` detecta: `i.d.i.o.t.a`, `i d i o t a`, `i-d-i-o-t-a`

5. **Repeticiones**
   - `idiota` detecta: `idiotaaaa`, `idiotaaaaa`

## ⚖️ Criterios de Inclusión

### SÍ incluir:

✅ Insultos directos comunes
✅ Palabras sexuales explícitas
✅ Slurs raciales/étnicos
✅ Lenguaje homofóbico/transfóbico
✅ Términos extremadamente ofensivos
✅ Abreviaciones ofensivas comunes (hdp, wtf, etc.)

### NO incluir:

❌ Palabras técnicas (anatomía, medicina)
❌ Palabras con múltiples significados inocentes
❌ Términos muy específicos de regiones
❌ Palabras que podrían ser parte de nombres propios
❌ Términos académicos o científicos

## 🌍 Contexto Cultural

### Español

Considera variaciones regionales:
- España: `gilipollas`, `cabrón`
- México: `pendejo`, `güey` (ofensivo)
- Argentina: `boludo`, `pelotudo`
- Colombia: `gonorrea`, `hijueputa`

### Inglés

Incluye tanto británico como americano:
- US: `asshole`, `dumbass`
- UK: `wanker`, `tosser`

## 📊 Estadísticas Actuales

### badwords_es.txt
- ~150 palabras base
- Cobertura: España, México, Argentina, Colombia, Chile
- Categorías: insultos, sexuales, violentas, discriminatorias

### badwords_en.txt
- ~120 palabras base
- Cobertura: US, UK, Australia
- Categorías: insultos, sexuales, violentas, discriminatorias

## 🔄 Actualizaciones

### Cuándo Actualizar

- Cuando usuarios reporten contenido ofensivo que no se censura
- Cuando aparezcan nuevos términos ofensivos en redes sociales
- Revisión trimestral de efectividad
- Cuando haya incidentes de contenido inapropiado

### Cómo Actualizar

1. **Localmente**:
   ```bash
   # Edita el archivo
   nano assets/badwords/badwords_es.txt
   
   # Reinicia la app con cache limpio
   npm start -- --reset-cache
   ```

2. **Para todos los usuarios**:
   - Hospeda los archivos actualizados en un servidor
   - Los usuarios los recibirán automáticamente según `cacheDays`
   - O forzar actualización con `forceRemote: true`

## 🧪 Probar Nuevas Palabras

Antes de agregar una palabra, pruébala:

```typescript
import { testSpecificWord } from '@/utils/textModerationTests';

// Prueba si una palabra se detecta
await testSpecificWord('nuevapalabra');

// Prueba variaciones
await testWithVariations('nuevapalabra');
```

## ⚠️ Consideraciones Éticas

1. **Balance**: No censurar demasiado (censura excesiva) ni muy poco
2. **Contexto**: Algunas palabras son ofensivas solo en ciertos contextos
3. **Falsos Positivos**: Evitar palabras que tengan usos legítimos
4. **Actualizaciones**: El lenguaje evoluciona, mantén actualizado

## 🔒 Privacidad

- Estos archivos son públicos en el código
- NO incluyas información personal
- NO incluyas nombres de usuarios/personas
- Mantén un registro de cambios (opcional)

## 📈 Métricas Sugeridas

Para evaluar efectividad:

1. **Tasa de Detección**: % de reportes que tenían palabras censuradas
2. **Falsos Positivos**: Comentarios legítimos censurados incorrectamente
3. **Evasión**: Palabras ofensivas que pasan el filtro
4. **Cobertura**: % de contenido ofensivo detectado

## 🤝 Contribución

Si encuentras palabras ofensivas que no están en el diccionario:

1. Verifica que sea genuinamente ofensiva
2. Verifica que no genere falsos positivos
3. Agrégala en la categoría apropiada
4. Documenta la razón si es necesaria
5. Prueba antes de commitear

## 📞 Soporte

Si tienes dudas sobre qué incluir o no:
- Revisa el contexto de uso en la app
- Considera el público objetivo
- Consulta con el equipo de moderación
- Prioriza la experiencia del usuario

---

**Última actualización**: Febrero 2026
**Mantenedor**: Equipo ReTico
**Revisión**: Trimestral
