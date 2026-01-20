***REMOVED*** 🚀 Instalación de Dependencias

**ReTico App - Setup Inicial**

---

***REMOVED******REMOVED*** 📦 Dependencias Requeridas

***REMOVED******REMOVED******REMOVED*** 1. Zustand (State Management)

```bash
npm install zustand
```

**Uso:** Store global para autenticación, temas, ubicación, suscripciones.

**Archivos afectados:**
- `src/store/authStore.ts`
- `src/store/themeStore.ts`
- `src/store/locationStore.ts`
- `src/store/subscriptionStore.ts`

---

***REMOVED******REMOVED******REMOVED*** 2. React Query (Data Fetching) - RECOMENDADO

```bash
npm install @tanstack/react-query
```

**Uso:** Queries y mutations para todas las operaciones de datos.

**Setup:**
```typescript
// src/lib/react-query/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      cacheTime: 1000 * 60 * 30, // 30 minutos
      retry: 1,
    },
  },
});
```

```typescript
// app/_layout.tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/react-query/queryClient';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  );
}
```

---

***REMOVED******REMOVED******REMOVED*** 3. Lucide React Native (Iconos) - OPCIONAL

```bash
npm install lucide-react-native
```

**Uso:** Iconos modernos y consistentes.

**Ejemplo:**
```typescript
import { User, MapPin, Calendar } from 'lucide-react-native';

<User size={24} color="***REMOVED***2196F3" />
```

---

***REMOVED******REMOVED******REMOVED*** 4. React Native Maps - YA INSTALADO ✅

```bash
***REMOVED*** Ya está en package.json
react-native-maps@1.20.1
```

**Uso:** Mostrar ubicación de canchas en mapa.

---

***REMOVED******REMOVED*** 🔧 Configuración Post-Instalación

***REMOVED******REMOVED******REMOVED*** 1. Habilitar Persistencia en ThemeStore

Después de instalar Zustand, actualizar `src/store/themeStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ... resto del código con persist habilitado
```

---

***REMOVED******REMOVED******REMOVED*** 2. Configurar Supabase Client

Asegurarse de que `src/lib/supabase/client.ts` existe:

```typescript
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

**Archivo `.env`:**
```
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

---

***REMOVED******REMOVED******REMOVED*** 3. Configurar TypeScript Paths

Ya está configurado en `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

---

***REMOVED******REMOVED*** ✅ Verificación de Instalación

***REMOVED******REMOVED******REMOVED*** Checklist:

- [ ] `npm install zustand` ejecutado
- [ ] `npm install @tanstack/react-query` ejecutado
- [ ] ThemeStore actualizado con persist
- [ ] QueryClient configurado en `app/_layout.tsx`
- [ ] Supabase client configurado
- [ ] Variables de entorno `.env` creadas
- [ ] `npm start` funciona sin errores

---

***REMOVED******REMOVED*** 🧪 Test Rápido

```typescript
// Crear un componente de prueba
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';

function TestComponent() {
  const { isAuthenticated } = useAuthStore();
  
  const { data } = useQuery({
    queryKey: ['test'],
    queryFn: () => Promise.resolve('¡Funciona!'),
  });
  
  return (
    <View>
      <Text>Auth: {isAuthenticated ? 'Sí' : 'No'}</Text>
      <Text>Query: {data}</Text>
    </View>
  );
}
```

---

***REMOVED******REMOVED*** 📚 Siguientes Pasos

1. ✅ Leer `docs/01_ESTANDARES.md`
2. ✅ Revisar `docs/02_MODELO_BD.md`
3. ✅ Implementar autenticación (`docs/03_AUTENTICACION.md`)
4. ✅ Configurar tema (`docs/04_TEMAS.md`)
5. ✅ Crear primer feature (`docs/05_ARQUITECTURA.md`)

---

**ReTico Team**
