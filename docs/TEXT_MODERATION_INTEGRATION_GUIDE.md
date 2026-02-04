***REMOVED*** Guía de Integración Rápida - Moderación de Texto

Esta guía te ayudará a integrar el sistema de moderación en los formularios existentes de ReTico en menos de 5 minutos.

***REMOVED******REMOVED*** 🎯 Para Desarrolladores: Implementación en 3 Pasos

***REMOVED******REMOVED******REMOVED*** Paso 1: Importar el Hook

```typescript
import { useCensorText } from '@/hooks/useCensorText';
```

***REMOVED******REMOVED******REMOVED*** Paso 2: Usar en tu Componente

```typescript
function MyFormComponent() {
  const { censor, ready, containsOffensive } = useCensorText();
  const [text, setText] = useState('');

  // ... tu código existente
}
```

***REMOVED******REMOVED******REMOVED*** Paso 3: Censurar Antes de Guardar

```typescript
const handleSubmit = async () => {
  const { censored } = censor(text);
  
  // Guardar texto censurado
  await supabase.from('table_name').insert({
    text: censored,
    // ... otros campos
  });
};
```

**¡Listo!** El texto ya se censura automáticamente.

***REMOVED******REMOVED*** 📋 Implementación por Feature

***REMOVED******REMOVED******REMOVED*** 1. Comentarios en Canchas

**Archivo**: `src/features/courts/components/CourtCommentForm.tsx`

```typescript
import { useCensorText } from '@/hooks/useCensorText';

export function CourtCommentForm({ courtId }: Props) {
  const { censor, containsOffensive } = useCensorText();
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    // Censurar comentario
    const { censored, matches } = censor(comment);
    
    // Opcional: Notificar al usuario
    if (matches.length > 0) {
      Alert.alert(
        'Contenido Moderado',
        `Se censuraron ${matches.length} palabra(s) inapropiada(s)`
      );
    }

    // Guardar en Supabase
    const { error } = await supabase.from('court_comments').insert({
      court_id: courtId,
      comment: censored,
      rating: rating,
      user_id: userId,
    });

    if (!error) {
      setComment('');
      // Mostrar éxito
    }
  };

  return (
    <View>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Tu comentario sobre la cancha..."
        multiline
      />
      
      {/* Indicador visual opcional */}
      {containsOffensive(comment) && (
        <Text style={{ color: 'orange' }}>
          ⚠️ Se detectó lenguaje inapropiado que será moderado
        </Text>
      )}
      
      <Button onPress={handleSubmit} title="Publicar" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** 2. Reseñas de Reservas

**Archivo**: `src/features/reservations/components/ReservationReview.tsx`

```typescript
import { useCensorText } from '@/hooks/useCensorText';

export function ReservationReviewForm({ reservationId }: Props) {
  const { censor } = useCensorText();
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(5);

  const handleSubmit = async () => {
    const { censored } = censor(review);
    
    await supabase.from('reservation_reviews').insert({
      reservation_id: reservationId,
      review: censored,
      rating: rating,
      user_id: userId,
    });
  };

  return (
    <View>
      <StarRating value={rating} onChange={setRating} />
      <TextInput
        value={review}
        onChangeText={setReview}
        placeholder="Cuéntanos tu experiencia..."
        multiline
      />
      <Button onPress={handleSubmit} title="Enviar Reseña" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** 3. Mensajería/Chat

**Archivo**: `src/features/messages/components/MessageInput.tsx`

```typescript
import { useCensorText } from '@/hooks/useCensorText';

export function MessageInput({ chatId }: Props) {
  const { censor } = useCensorText();
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!message.trim()) return;

    // Censurar automáticamente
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
    <View style={styles.container}>
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Escribe un mensaje..."
      />
      <TouchableOpacity onPress={handleSend}>
        <Icon name="send" />
      </TouchableOpacity>
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** 4. Comentarios en Retos

**Archivo**: `src/features/challenges/components/ChallengeComment.tsx`

```typescript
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
    });

    setComment('');
  };

  return (
    <View>
      <TextInput value={comment} onChangeText={setComment} />
      <Button onPress={handlePost} title="Comentar" />
    </View>
  );
}
```

***REMOVED******REMOVED******REMOVED*** 5. Perfil de Usuario (Bio)

**Archivo**: `src/features/profile/components/EditProfileForm.tsx`

```typescript
import { useCensorText } from '@/hooks/useCensorText';

export function EditProfileForm() {
  const { censor } = useCensorText();
  const [bio, setBio] = useState('');

  const handleSave = async () => {
    const { censored } = censor(bio);
    
    await supabase
      .from('users')
      .update({ bio: censored })
      .eq('id', userId);
  };

  return (
    <View>
      <TextInput
        value={bio}
        onChangeText={setBio}
        placeholder="Cuéntanos sobre ti..."
        multiline
        maxLength={500}
      />
      <Button onPress={handleSave} title="Guardar" />
    </View>
  );
}
```

***REMOVED******REMOVED*** 🎨 Mejoras Opcionales (UI/UX)

***REMOVED******REMOVED******REMOVED*** Preview en Tiempo Real

```typescript
const { censorDebounced } = useCensorText({ debounceMs: 300 });
const [preview, setPreview] = useState('');

useEffect(() => {
  if (text) {
    censorDebounced(text, (result) => {
      setPreview(result.censored);
    });
  }
}, [text]);

return (
  <View>
    <TextInput value={text} onChangeText={setText} />
    <Text style={styles.preview}>Preview: {preview}</Text>
  </View>
);
```

***REMOVED******REMOVED******REMOVED*** Contador de Palabras Ofensivas

```typescript
const { censor } = useCensorText();
const [offensiveCount, setOffensiveCount] = useState(0);

useEffect(() => {
  const result = censor(text);
  setOffensiveCount(result.matches.length);
}, [text]);

return (
  <View>
    <TextInput value={text} onChangeText={setText} />
    {offensiveCount > 0 && (
      <Text style={{ color: 'red' }}>
        ⚠️ {offensiveCount} palabra(s) inapropiada(s) detectada(s)
      </Text>
    )}
  </View>
);
```

***REMOVED******REMOVED******REMOVED*** Confirmación Antes de Enviar

```typescript
const handleSubmit = async () => {
  const { censored, matches } = censor(text);

  if (matches.length > 0) {
    Alert.alert(
      'Confirmar Envío',
      `Se detectaron ${matches.length} palabra(s) inapropiada(s) que serán censuradas. ¿Deseas continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar',
          onPress: () => saveToDatabase(censored),
        },
      ]
    );
  } else {
    await saveToDatabase(censored);
  }
};
```

***REMOVED******REMOVED*** 🔧 Helpers Avanzados

***REMOVED******REMOVED******REMOVED*** Para Múltiples Campos

```typescript
import { censorFields } from '@/utils/textModerationHelpers';

const formData = {
  title: 'Título del post',
  description: 'Descripción con palabrotas',
  tags: ['tag1', 'tag2'],
};

// Censurar solo title y description
const cleanData = censorFields(formData, ['title', 'description']);

await supabase.from('posts').insert(cleanData);
```

***REMOVED******REMOVED******REMOVED*** Validación con React Hook Form

```typescript
import { useForm, Controller } from 'react-hook-form';
import { createOffensiveValidator } from '@/utils/textModerationHelpers';

const { control, handleSubmit } = useForm();

<Controller
  name="comment"
  control={control}
  rules={{
    required: 'El comentario es requerido',
    validate: createOffensiveValidator(3), // Máximo 3 palabras ofensivas
  }}
  render={({ field }) => (
    <TextInput {...field} />
  )}
/>
```

***REMOVED******REMOVED******REMOVED*** Batch Processing (Importaciones)

```typescript
import { batchCensor } from '@/utils/textModerationHelpers';

// Censurar múltiples textos de una vez
const comments = ['Comentario 1', 'Comentario 2', 'Comentario 3'];
const censoredComments = batchCensor(comments);

// Guardar todos
await supabase.from('comments').insert(
  censoredComments.map((text, i) => ({
    text,
    user_id: userId,
  }))
);
```

***REMOVED******REMOVED*** ⚡ Tips de Performance

***REMOVED******REMOVED******REMOVED*** 1. Cargar Diccionarios al Inicio

En `app/_layout.tsx`:

```typescript
import { loadBadWords } from '@/utils/textModeration';

useEffect(() => {
  loadBadWords({ languages: ['es', 'en'] });
}, []);
```

***REMOVED******REMOVED******REMOVED*** 2. Usar Debounce en Inputs Largos

```typescript
const { censorDebounced } = useCensorText({ debounceMs: 500 });
```

***REMOVED******REMOVED******REMOVED*** 3. Deshabilitar Preview en Inputs Cortos

```typescript
// Solo mostrar preview si hay más de 10 caracteres
{text.length > 10 && (
  <Text>{preview}</Text>
)}
```

***REMOVED******REMOVED*** 🐛 Debugging

***REMOVED******REMOVED******REMOVED*** Ver Qué Se Está Censurando

```typescript
const result = censor(text);
console.log('Matches:', result.matches);
// [{ word: 'idiota', index: 10, length: 6 }]
```

***REMOVED******REMOVED******REMOVED*** Probar Palabra Específica

```typescript
import { testSpecificWord } from '@/utils/textModerationTests';
await testSpecificWord('palabradetest');
```

***REMOVED******REMOVED******REMOVED*** Verificar Estado del Sistema

```typescript
const { ready, loading, error } = useCensorText();
console.log('Ready:', ready);
console.log('Loading:', loading);
console.log('Error:', error);
```

***REMOVED******REMOVED*** ✅ Checklist de Implementación

Para cada formulario:

- [ ] Importar `useCensorText`
- [ ] Agregar hook al componente
- [ ] Modificar función de submit para censurar
- [ ] Agregar indicador visual (opcional)
- [ ] Probar con palabras ofensivas
- [ ] Probar con variaciones (leetspeak, etc.)
- [ ] Verificar que funciona sin internet
- [ ] Documentar en código

***REMOVED******REMOVED*** 🎓 Recursos

- [Documentación Completa](../docs/TEXT_MODERATION.md)
- [Guía de Setup](../docs/TEXT_MODERATION_SETUP.md)
- [Ejemplos Completos](../src/utils/textModerationExamples.ts)
- [Tests](../src/utils/textModerationTests.ts)

***REMOVED******REMOVED*** 🆘 ¿Problemas?

1. **Diccionarios no cargan**: Reinicia Metro con `npm start -- --reset-cache`
2. **No censura**: Verifica que `ready === true`
3. **Performance lenta**: Usa debounce
4. **Falsos positivos**: Ajusta diccionarios en `assets/badwords/`

---

**¿Listo para implementar?** Elige un formulario de la lista y sigue los 3 pasos. ¡Es así de fácil! 🚀
