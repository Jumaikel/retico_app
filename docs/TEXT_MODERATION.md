***REMOVED*** Sistema de Moderación de Texto - ReTico

Sistema de censura de lenguaje ofensivo implementado en el frontend (React Native + Expo + TypeScript).

***REMOVED******REMOVED*** ⚠️ Importante - Limitaciones de Seguridad

**Este es un sistema CLIENT-SIDE ONLY**. Debe entenderse que:
- ✅ Censura automática visual para mejorar la experiencia del usuario
- ✅ Reduce la cantidad de contenido ofensivo en la base de datos
- ✅ Hace más difícil el envío de contenido inapropiado
- ❌ NO es seguridad absoluta (puede evadirse modificando el código del cliente)
- ⚠️ Para seguridad real, considere implementar validación adicional en el backend

***REMOVED******REMOVED*** 📦 Instalación

El sistema ya está configurado y listo para usar. AsyncStorage ya está instalado en el proyecto.

***REMOVED******REMOVED*** 🚀 Uso Básico

***REMOVED******REMOVED******REMOVED*** 1. Con el Hook `useCensorText`

```tsx
import { useCensorText } from '@/hooks/useCensorText';

function MyCommentForm() {
  const { ready, censor, containsOffensive } = useCensorText();
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    // Censurar antes de enviar
    const { censored, matches } = censor(comment);
    
    // Guardar en Supabase
    await supabase.from('comments').insert({
      text: censored,
      user_id: userId,
    });
  };

  return (
    <View>
      <TextInput 
        value={comment}
        onChangeText={setComment}
      />
      {ready && containsOffensive(comment) && (
        <Text style={{color: 'orange'}}>
          ⚠️ El contenido será moderado al enviar
        </Text>
      )}
      <Button onPress={handleSubmit} title="Enviar" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** 2. Con el Hook Simplificado

```tsx
import { useSimpleCensor } from '@/hooks/useCensorText';

function QuickForm() {
  const censor = useSimpleCensor();
  const [text, setText] = useState('');

  const handleSave = async () => {
    const cleaned = censor(text);
    await saveToDatabase(cleaned);
  };

  return <TextInput value={text} onChangeText={setText} />;
}
```

***REMOVED******REMOVED******REMOVED*** 3. Uso Directo (sin hook)

```tsx
import { loadBadWords, censorText } from '@/utils/textModeration';

// Al iniciar la app (solo una vez)
await loadBadWords({ languages: ['es', 'en'] });

// Al guardar texto
const result = censorText(userInput);
await supabase.from('messages').insert({
  text: result.censored
});
```

***REMOVED******REMOVED*** 🔧 Configuración Avanzada

***REMOVED******REMOVED******REMOVED*** Carga con Diccionario Remoto

```tsx
const { ready } = useCensorText({
  languages: ['es', 'en', 'pt'],
  remoteUrl: 'https://your-server.com/badwords',
  cacheDays: 7,
  forceRemote: false,
});
```

***REMOVED******REMOVED******REMOVED*** Con Preview en Tiempo Real

```tsx
const { censorDebounced } = useCensorText({ debounceMs: 300 });
const [preview, setPreview] = useState('');

useEffect(() => {
  censorDebounced(text, (result) => {
    setPreview(result.censored);
  });
}, [text]);
```

***REMOVED******REMOVED*** 📝 Ejemplos de Integración

***REMOVED******REMOVED******REMOVED*** Comentarios en Canchas

```tsx
// src/features/courts/components/CourtCommentForm.tsx
import { useCensorText } from '@/hooks/useCensorText';

export function CourtCommentForm({ courtId }: { courtId: number }) {
  const { censor, containsOffensive } = useCensorText();
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    const { censored, matches } = censor(comment);
    
    // Notificar si hubo censura
    if (matches.length > 0) {
      Alert.alert(
        'Contenido Moderado',
        `Se censuraron ${matches.length} palabra(s) inapropiada(s)`
      );
    }

    // Guardar en Supabase
    await supabase.from('court_comments').insert({
      court_id: courtId,
      comment: censored,
      user_id: userId,
    });

    setComment('');
  };

  return (
    <View>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Escribe tu comentario sobre la cancha..."
        multiline
      />
      {containsOffensive(comment) && (
        <Text style={styles.warning}>
          ⚠️ Tu comentario contiene lenguaje inapropiado y será moderado
        </Text>
      )}
      <Button onPress={handleSubmit} title="Publicar" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Comentarios en Reservas

```tsx
// src/features/reservations/components/ReservationReviewForm.tsx
import { useCensorText } from '@/hooks/useCensorText';

export function ReservationReviewForm({ reservationId }: Props) {
  const { censor } = useCensorText();
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');

  const handleSubmit = async () => {
    const { censored } = censor(review);
    
    await supabase.from('reservation_reviews').insert({
      reservation_id: reservationId,
      rating: rating,
      review: censored,
      user_id: userId,
    });
  };

  return (
    <View>
      <StarRating value={rating} onChange={setRating} />
      <TextInput
        value={review}
        onChangeText={setReview}
        placeholder="Cuéntanos sobre tu experiencia..."
        multiline
      />
      <Button onPress={handleSubmit} title="Enviar Reseña" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Sistema de Mensajería

```tsx
// src/features/messages/components/MessageInput.tsx
import { useCensorText } from '@/hooks/useCensorText';

export function MessageInput({ chatId }: { chatId: string }) {
  const { censor, containsOffensive } = useCensorText();
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!message.trim()) return;

    const { censored } = censor(message);
    
    await supabase.from('messages').insert({
      chat_id: chatId,
      text: censored,
      sender_id: userId,
      sent_at: new Date().toISOString(),
    });

    setMessage('');
  };

  return (
    <View style={styles.inputContainer}>
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Escribe un mensaje..."
        style={[
          styles.input,
          containsOffensive(message) && styles.inputWarning
        ]}
      />
      <TouchableOpacity onPress={handleSend}>
        <Text>Enviar</Text>
      </TouchableOpacity>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Comentarios en Retos

```tsx
// src/features/challenges/components/ChallengeCommentForm.tsx
import { useCensorText } from '@/hooks/useCensorText';

export function ChallengeCommentForm({ challengeId }: Props) {
  const { censor } = useCensorText();
  const [comment, setComment] = useState('');

  const handlePost = async () => {
    const { censored } = censor(comment);
    
    await supabase.from('challenge_comments').insert({
      challenge_id: challengeId,
      comment: censored,
      user_id: userId,
      posted_at: new Date().toISOString(),
    });

    setComment('');
  };

  return <TextInput value={comment} onChangeText={setComment} />;
}
```

***REMOVED******REMOVED*** 🎯 Detección de Variaciones

El sistema detecta automáticamente:

***REMOVED******REMOVED******REMOVED*** 1. Tildes y Diacríticos
- `idióta` → detecta como `idiota`
- `imbécil` → detecta como `imbecil`

***REMOVED******REMOVED******REMOVED*** 2. Leetspeak
- `1d10t4` → detecta como `idiota`
- `put0` → detecta como `puto`
- `h3ll0` → detecta como `hello`

***REMOVED******REMOVED******REMOVED*** 3. Separadores entre Letras
- `p.u.t.a` → detecta como `puta`
- `i d i o t a` → detecta como `idiota`
- `pu-ta` → detecta como `puta`

***REMOVED******REMOVED******REMOVED*** 4. Repetición de Letras
- `idiotaaaa` → detecta como `idiota`
- `stupidddd` → detecta como `stupid`

***REMOVED******REMOVED******REMOVED*** 5. Mayúsculas/Minúsculas
- `IDIOTA` → detecta como `idiota`
- `IdIoTa` → detecta como `idiota`

***REMOVED******REMOVED*** 📚 API Reference

***REMOVED******REMOVED******REMOVED*** `loadBadWords(options?: LoadOptions): Promise<void>`

Carga los diccionarios de palabras ofensivas.

**Opciones:**
- `languages?: Language[]` - Idiomas a cargar (default: `['es', 'en']`)
- `remoteUrl?: string` - URL remota para actualizar diccionarios
- `forceRemote?: boolean` - Forzar recarga desde remoto
- `cacheDays?: number` - Días de cache (default: 7)

```tsx
await loadBadWords({
  languages: ['es', 'en'],
  remoteUrl: 'https://example.com/badwords',
  cacheDays: 7,
});
```

***REMOVED******REMOVED******REMOVED*** `censorText(input: string): CensorResult`

Censura texto reemplazando palabras ofensivas.

**Returns:**
```typescript
{
  censored: string;        // Texto censurado
  matches: Array<{         // Palabras encontradas
    word: string;
    index: number;
    length: number;
  }>;
  confidence: number;      // Confianza 0-1
}
```

***REMOVED******REMOVED******REMOVED*** `containsOffensive(input: string): boolean`

Verifica si el texto contiene lenguaje ofensivo.

***REMOVED******REMOVED******REMOVED*** Hook `useCensorText(options?: UseCensorTextOptions)`

**Returns:**
```typescript
{
  ready: boolean;           // Diccionarios cargados
  loading: boolean;         // Cargando diccionarios
  error: string | null;     // Error si hubo
  censor: (text: string) => CensorResult;
  containsOffensive: (text: string) => boolean;
  censorDebounced: (text, callback) => void;
  reload: () => Promise<void>;
}
```

***REMOVED******REMOVED*** 📁 Estructura de Archivos

```
src/
  utils/
    textModeration.ts          ***REMOVED*** Módulo principal
  hooks/
    useCensorText.ts           ***REMOVED*** Hook React
  components/
    CensoredInputExample.tsx   ***REMOVED*** Componente de ejemplo

assets/
  badwords/
    badwords_es.txt            ***REMOVED*** Diccionario español
    badwords_en.txt            ***REMOVED*** Diccionario inglés
```

***REMOVED******REMOVED*** 🔄 Actualizar Diccionarios

***REMOVED******REMOVED******REMOVED*** Localmente

Edita los archivos en `assets/badwords/`:
- `badwords_es.txt`
- `badwords_en.txt`

Formato:
```
***REMOVED*** Comentario
palabra_normal
!palabra_agresiva  ***REMOVED*** Se censura en substrings
```

***REMOVED******REMOVED******REMOVED*** Remotamente

1. Hospeda los archivos en un servidor (GitHub raw, CDN, etc.)
2. Usa la opción `remoteUrl`:

```tsx
useCensorText({
  remoteUrl: 'https://raw.githubusercontent.com/tu-repo/badwords',
  cacheDays: 7,
});
```

El sistema descargará automáticamente actualizaciones y las guardará en cache.

***REMOVED******REMOVED*** 🧪 Testing

```tsx
// Prueba básica
const result = censorText("Eres un idiota");
console.log(result.censored); // "Eres un ******"
console.log(result.matches.length); // 1

// Prueba con variaciones
const result2 = censorText("Eres un i.d.i.o.t.a");
console.log(result2.censored); // "Eres un **********"

// Prueba con leetspeak
const result3 = censorText("Eres un 1d10t4");
console.log(result3.censored); // "Eres un ******"
```

***REMOVED******REMOVED*** 🌐 Idiomas Soportados

Actualmente:
- ✅ Español (ES)
- ✅ Inglés (EN)

Fácil de extender:
- Agregar archivo `badwords_pt.txt` para Portugués
- Agregar archivo `badwords_fr.txt` para Francés
- etc.

***REMOVED******REMOVED*** ⚡ Performance

- Carga inicial: ~50-200ms
- Censura por mensaje: <5ms
- Cache en AsyncStorage para carga rápida
- Estructuras optimizadas (Set + Regex compilado)
- Debounce integrado para inputs en tiempo real

***REMOVED******REMOVED*** 🔐 Recomendaciones de Seguridad

1. **No confíes solo en cliente**: Implementa validación en backend
2. **Monitorea contenido reportado**: Permite a usuarios reportar contenido
3. **Revisa periódicamente**: Audita contenido guardado
4. **Actualiza diccionarios**: Mantén las listas actualizadas
5. **Considera moderación humana**: Para casos críticos

***REMOVED******REMOVED*** 📄 Licencia

Parte del proyecto ReTico. Uso interno.
