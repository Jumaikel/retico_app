***REMOVED*** Instalación y Configuración del Sistema de Moderación

***REMOVED******REMOVED*** 📋 Pasos de Instalación

***REMOVED******REMOVED******REMOVED*** 1. Verificar Dependencias

El sistema ya está configurado con las dependencias necesarias:
- ✅ `@react-native-async-storage/async-storage` (ya instalado)
- ✅ `expo` (ya instalado)

No se requieren instalaciones adicionales.

***REMOVED******REMOVED******REMOVED*** 2. Reiniciar Metro Bundler

Después de agregar los archivos, reinicia Metro para que reconozca los nuevos assets `.txt`:

```bash
***REMOVED*** Detener el servidor actual (Ctrl+C)
***REMOVED*** Limpiar cache y reiniciar
npm start -- --reset-cache
```

O en Windows PowerShell:
```powershell
***REMOVED*** Detener el servidor actual (Ctrl+C)
***REMOVED*** Limpiar cache y reiniciar
npm start -- --reset-cache
```

***REMOVED******REMOVED******REMOVED*** 3. Verificar Configuración

Los siguientes archivos deben estar presentes:

```
✅ src/utils/textModeration.ts
✅ src/hooks/useCensorText.ts
✅ src/components/CensoredInputExample.tsx
✅ src/utils/textModerationExamples.ts
✅ src/types/assets.d.ts
✅ assets/badwords/badwords_es.txt
✅ assets/badwords/badwords_en.txt
✅ metro.config.js
✅ docs/TEXT_MODERATION.md
```

***REMOVED******REMOVED*** 🧪 Testing

***REMOVED******REMOVED******REMOVED*** Test 1: Prueba Básica en Consola

Crea un archivo de prueba temporal:

```typescript
// test-moderation.ts
import { loadBadWords, censorText } from '@/utils/textModeration';

async function testModeration() {
  console.log('Cargando diccionarios...');
  await loadBadWords({ languages: ['es', 'en'] });
  console.log('✅ Diccionarios cargados');

  // Test español
  const test1 = censorText('Eres un idiota');
  console.log('Test 1:', test1.censored); // "Eres un ******"
  console.log('Matches:', test1.matches.length); // 1

  // Test con variaciones
  const test2 = censorText('Eres un i.d.i.o.t.a');
  console.log('Test 2:', test2.censored); // "Eres un **********"

  // Test leetspeak
  const test3 = censorText('Eres un 1d10t4');
  console.log('Test 3:', test3.censored); // "Eres un ******"

  // Test inglés
  const test4 = censorText('You are stupid');
  console.log('Test 4:', test4.censored); // "You are ******"

  // Test sin ofensas
  const test5 = censorText('Hola, ¿cómo estás?');
  console.log('Test 5:', test5.censored); // "Hola, ¿cómo estás?"
  console.log('Matches:', test5.matches.length); // 0
}

testModeration();
```

***REMOVED******REMOVED******REMOVED*** Test 2: Componente de Prueba

Crea una pantalla de prueba:

```typescript
// app/test-moderation.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CensoredInputExample } from '@/components/CensoredInputExample';

export default function TestModerationScreen() {
  return (
    <View style={styles.container}>
      <CensoredInputExample
        placeholder="Prueba el sistema de moderación aquí..."
        onSubmit={async (text) => {
          console.log('Texto censurado enviado:', text);
        }}
        maxLength={500}
        multiline
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
```

Navega a `/test-moderation` para probar.

***REMOVED******REMOVED******REMOVED*** Test 3: Pruebas de Variaciones

```typescript
const tests = [
  { input: 'idiota', expected: '******' },
  { input: 'idióta', expected: '******' },
  { input: 'i.d.i.o.t.a', expected: '**********' },
  { input: 'i d i o t a', expected: '***********' },
  { input: 'idiotaaaa', expected: '*********' },
  { input: '1d10t4', expected: '******' },
  { input: 'IDIOTA', expected: '******' },
  { input: 'puta', expected: '****' },
  { input: 'p.u.t.a', expected: '*******' },
  { input: 'put0', expected: '****' },
  { input: 'stupid', expected: '******' },
  { input: 'stup1d', expected: '******' },
  { input: 'fuck', expected: '****' },
  { input: 'f.u.c.k', expected: '*******' },
];

tests.forEach(({ input, expected }) => {
  const result = censorText(input);
  const pass = result.censored === expected;
  console.log(
    `${pass ? '✅' : '❌'} "${input}" → "${result.censored}" (esperado: "${expected}")`
  );
});
```

***REMOVED******REMOVED******REMOVED*** Test 4: Performance Test

```typescript
async function performanceTest() {
  await loadBadWords({ languages: ['es', 'en'] });

  const testText = 'Este es un mensaje normal sin palabras ofensivas';
  const iterations = 1000;

  const start = Date.now();
  for (let i = 0; i < iterations; i++) {
    censorText(testText);
  }
  const end = Date.now();

  console.log(`${iterations} censuras en ${end - start}ms`);
  console.log(`Promedio: ${(end - start) / iterations}ms por censura`);
  // Debe ser < 5ms por censura
}
```

***REMOVED******REMOVED*** 🚀 Integración en la App

***REMOVED******REMOVED******REMOVED*** Paso 1: Inicializar al Inicio de la App

En `app/_layout.tsx`:

```typescript
import { useEffect } from 'react';
import { loadBadWords } from '@/utils/textModeration';

function RootNavigator() {
  // ... código existente

  useEffect(() => {
    // Cargar diccionarios al iniciar la app
    loadBadWords({ languages: ['es', 'en'] })
      .then(() => console.log('✅ Sistema de moderación listo'))
      .catch(err => console.warn('⚠️ Error cargando moderación:', err));
  }, []);

  // ... resto del código
}
```

***REMOVED******REMOVED******REMOVED*** Paso 2: Usar en Formularios

Ejemplo en comentario de cancha:

```typescript
// En tu componente de comentario
import { useCensorText } from '@/hooks/useCensorText';

function CourtCommentForm({ courtId }) {
  const { censor, ready } = useCensorText();
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    const { censored } = censor(comment);
    
    await supabase.from('court_comments').insert({
      court_id: courtId,
      comment: censored,
      // ... otros campos
    });
  };

  return (
    <View>
      <TextInput value={comment} onChangeText={setComment} />
      <Button onPress={handleSubmit} title="Enviar" disabled={!ready} />
    </View>
  );
}
```

***REMOVED******REMOVED*** 🔍 Debugging

***REMOVED******REMOVED******REMOVED*** Habilitar Logs Detallados

Puedes agregar logs adicionales en `textModeration.ts`:

```typescript
// Después de cargar diccionarios
console.log('Diccionarios cargados:');
console.log('- Palabras normales:', wordsSet.size);
console.log('- Palabras agresivas:', aggressiveWords.size);

// Al censurar
console.log('Censurando:', input);
console.log('Resultado:', censored);
console.log('Matches:', matches);
```

***REMOVED******REMOVED******REMOVED*** Verificar Cache

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

async function checkCache() {
  const keys = await AsyncStorage.getAllKeys();
  const moderationKeys = keys.filter(k => k.startsWith('@retico_badwords_'));
  
  console.log('Diccionarios en cache:', moderationKeys);
  
  for (const key of moderationKeys) {
    const value = await AsyncStorage.getItem(key);
    const data = JSON.parse(value);
    console.log(`${key}:`, {
      version: data.version,
      words: data.words.length,
      timestamp: new Date(data.timestamp).toLocaleString(),
    });
  }
}
```

***REMOVED******REMOVED******REMOVED*** Limpiar Cache

```typescript
import { clearCache } from '@/utils/textModeration';

// Limpiar y recargar
await clearCache();
await loadBadWords({ languages: ['es', 'en'], forceRemote: true });
```

***REMOVED******REMOVED*** ⚠️ Troubleshooting

***REMOVED******REMOVED******REMOVED*** Error: "Cannot find module '../../assets/badwords/badwords_es.txt'"

**Solución:**
1. Verifica que los archivos existen en `assets/badwords/`
2. Reinicia Metro con cache limpio: `npm start -- --reset-cache`
3. Verifica que `metro.config.js` incluye `.txt` en `assetExts`

***REMOVED******REMOVED******REMOVED*** Error: "Diccionarios no cargados"

**Solución:**
1. Asegúrate de llamar `loadBadWords()` antes de usar `censorText()`
2. Verifica que el hook `useCensorText({ autoLoad: true })` está configurado
3. Espera a que `ready` sea `true` antes de censurar

***REMOVED******REMOVED******REMOVED*** Performance lenta

**Solución:**
1. Asegúrate de cargar los diccionarios solo una vez
2. Usa `useCensorText` con debounce para inputs en tiempo real
3. Verifica que no estás recreando el hook en cada render

***REMOVED******REMOVED******REMOVED*** Palabras no se censuran

**Solución:**
1. Verifica que la palabra está en el diccionario correspondiente
2. Prueba agregar `!` al inicio si es una palabra agresiva
3. Revisa que la normalización está funcionando correctamente

***REMOVED******REMOVED*** 📊 Estadísticas

Para monitorear el uso del sistema:

```typescript
let censorCount = 0;
let offensiveCount = 0;

// En censorText, después de censurar:
if (matches.length > 0) {
  offensiveCount++;
}
censorCount++;

// Enviar a analytics
console.log(`Censuras: ${censorCount}, Con ofensas: ${offensiveCount}`);
```

***REMOVED******REMOVED*** 🔄 Actualización de Diccionarios

***REMOVED******REMOVED******REMOVED*** Opción 1: Actualización Local

1. Edita `assets/badwords/badwords_es.txt` o `badwords_en.txt`
2. Reinicia la app para cargar los nuevos diccionarios

***REMOVED******REMOVED******REMOVED*** Opción 2: Actualización Remota

1. Hospeda los archivos en un servidor público:
   ```
   https://tu-server.com/badwords/es.txt
   https://tu-server.com/badwords/en.txt
   ```

2. Configura en la app:
   ```typescript
   loadBadWords({
     languages: ['es', 'en'],
     remoteUrl: 'https://tu-server.com/badwords',
     cacheDays: 7,
   });
   ```

3. Los diccionarios se actualizarán automáticamente cada 7 días

***REMOVED******REMOVED*** ✅ Checklist de Implementación

- [ ] Todos los archivos creados y en su lugar
- [ ] Metro bundler reiniciado con cache limpio
- [ ] Test básico funcionando
- [ ] Hook integrado en al menos un formulario
- [ ] Diccionarios cargándose correctamente
- [ ] Cache funcionando
- [ ] Preview en tiempo real funcionando
- [ ] Notificaciones de censura implementadas
- [ ] Sistema documentado para el equipo

***REMOVED******REMOVED*** 📝 Próximos Pasos

1. **Integrar en todos los formularios de texto** (comentarios, mensajes, reviews)
2. **Agregar analytics** para monitorear uso y efectividad
3. **Considerar backend validation** para seguridad adicional
4. **Actualizar diccionarios** periódicamente según feedback
5. **Implementar sistema de reportes** para contenido que evada el filtro

***REMOVED******REMOVED*** 🤝 Soporte

Si tienes problemas:
1. Revisa este documento completo
2. Verifica los logs en la consola
3. Prueba limpiar cache y reiniciar
4. Revisa la documentación en `docs/TEXT_MODERATION.md`
