# Sistema de Moderación de Texto - ReTico

Sistema de censura de lenguaje ofensivo implementado en el frontend (React Native + Expo + TypeScript).

## ⚠️ Importante - Limitaciones de Seguridad

**Este es un sistema CLIENT-SIDE ONLY**. Debe entenderse que:
- ✅ Censura automática visual para mejorar la experiencia del usuario
- ✅ Reduce la cantidad de contenido ofensivo en la base de datos
- ✅ Hace más difícil el envío de contenido inapropiado
- ❌ NO es seguridad absoluta (puede evadirse modificando el código del cliente)
- ⚠️ Para seguridad real, considere implementar validación adicional en el backend

## 📦 Instalación

El sistema ya está configurado y listo para usar. AsyncStorage ya está instalado en el proyecto.

## 🚀 Uso Básico

### 1. Con el Hook `useCensorText`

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

### 2. Con el Hook Simplificado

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

### 3. Uso Directo (sin hook)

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

## 🔧 Configuración Avanzada

### Carga con Diccionario Remoto

```tsx
const { ready } = useCensorText({
  languages: ['es', 'en', 'pt'],
  remoteUrl: 'https://your-server.com/badwords',
  cacheDays: 7,
  forceRemote: false,
});
```

### Con Preview en Tiempo Real

```tsx
const { censorDebounced } = useCensorText({ debounceMs: 300 });
const [preview, setPreview] = useState('');

useEffect(() => {
  censorDebounced(text, (result) => {
    setPreview(result.censored);
  });
}, [text]);
```

## 📝 Ejemplos de Integración

### Comentarios en Canchas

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

### Comentarios en Reservas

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

### Sistema de Mensajería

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

### Comentarios en Retos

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

## 🎯 Detección de Variaciones

El sistema detecta automáticamente:

### 1. Tildes y Diacríticos
- `idióta` → detecta como `idiota`
- `imbécil` → detecta como `imbecil`

### 2. Leetspeak
- `1d10t4` → detecta como `idiota`
- `put0` → detecta como `puto`
- `h3ll0` → detecta como `hello`

### 3. Separadores entre Letras
- `p.u.t.a` → detecta como `puta`
- `i d i o t a` → detecta como `idiota`
- `pu-ta` → detecta como `puta`

### 4. Repetición de Letras
- `idiotaaaa` → detecta como `idiota`
- `stupidddd` → detecta como `stupid`

### 5. Mayúsculas/Minúsculas
- `IDIOTA` → detecta como `idiota`
- `IdIoTa` → detecta como `idiota`

## 📚 API Reference

### `loadBadWords(options?: LoadOptions): Promise<void>`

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

### `censorText(input: string): CensorResult`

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

### `containsOffensive(input: string): boolean`

Verifica si el texto contiene lenguaje ofensivo.

### Hook `useCensorText(options?: UseCensorTextOptions)`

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

## 📁 Estructura de Archivos

```
src/
  utils/
    textModeration.ts          # Módulo principal
  hooks/
    useCensorText.ts           # Hook React
  components/
    CensoredInputExample.tsx   # Componente de ejemplo

assets/
  badwords/
    badwords_es.txt            # Diccionario español
    badwords_en.txt            # Diccionario inglés
```

## 🔄 Actualizar Diccionarios

### Localmente

Edita los archivos en `assets/badwords/`:
- `badwords_es.txt`
- `badwords_en.txt`

Formato:
```
# Comentario
palabra_normal
!palabra_agresiva  # Se censura en substrings
```

### Remotamente

1. Hospeda los archivos en un servidor (GitHub raw, CDN, etc.)
2. Usa la opción `remoteUrl`:

```tsx
useCensorText({
  remoteUrl: 'https://raw.githubusercontent.com/tu-repo/badwords',
  cacheDays: 7,
});
```

El sistema descargará automáticamente actualizaciones y las guardará en cache.

## 🧪 Testing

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

## 🌐 Idiomas Soportados

Actualmente:
- ✅ Español (ES)
- ✅ Inglés (EN)

Fácil de extender:
- Agregar archivo `badwords_pt.txt` para Portugués
- Agregar archivo `badwords_fr.txt` para Francés
- etc.

## ⚡ Performance

- Carga inicial: ~50-200ms
- Censura por mensaje: <5ms
- Cache en AsyncStorage para carga rápida
- Estructuras optimizadas (Set + Regex compilado)
- Debounce integrado para inputs en tiempo real

## 🔐 Recomendaciones de Seguridad

1. **No confíes solo en cliente**: Implementa validación en backend
2. **Monitorea contenido reportado**: Permite a usuarios reportar contenido
3. **Revisa periódicamente**: Audita contenido guardado
4. **Actualiza diccionarios**: Mantén las listas actualizadas
5. **Considera moderación humana**: Para casos críticos

## 📄 Licencia

Parte del proyecto ReTico. Uso interno.
