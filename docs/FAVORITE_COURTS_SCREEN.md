***REMOVED*** Pantalla de Canchas Favoritas

***REMOVED******REMOVED*** Descripción

La pantalla de canchas favoritas (`FavoriteCourtsScreen`) permite a los usuarios ver todas las canchas que han marcado como favoritas. Utiliza los componentes y servicios existentes para mantener consistencia en la aplicación.

***REMOVED******REMOVED*** Componentes Creados

***REMOVED******REMOVED******REMOVED*** 1. `CourtListCard` (Componente Reutilizable)
- **Ubicación**: `src/features/courts/components/CourtListCard.tsx`
- **Propósito**: Componente de tarjeta reutilizable para mostrar información de una cancha
- **Props**:
  - `court: CourtWithDistance` - Datos de la cancha a mostrar
  - `onPress: () => void` - Función a ejecutar al presionar la tarjeta

***REMOVED******REMOVED******REMOVED*** 2. `FavoriteCourtsService` (Servicio)
- **Ubicación**: `src/features/courts/services/favorite_courts.service.ts`
- **Métodos**:
  - `getFavoriteCourts(userId: number)`: Obtiene todas las canchas favoritas con información completa
  - `isFavorite(userId, courtId)`: Verifica si una cancha es favorita
  - `addFavorite(userId, courtId)`: Agrega una cancha a favoritos
  - `removeFavorite(userId, courtId)`: Elimina una cancha de favoritos
  - `toggleFavorite(userId, courtId)`: Alterna el estado de favorito

***REMOVED******REMOVED******REMOVED*** 3. `useFavoriteCourts` (Hook)
- **Ubicación**: `src/features/courts/hooks/useFavoriteCourts.ts`
- **Retorna**:
  - `courts: CourtWithDistance[]` - Array de canchas favoritas
  - `isLoading: boolean` - Estado de carga
  - `error: Error | null` - Error si ocurrió alguno
  - `refetch: () => Promise<void>` - Función para recargar los datos

***REMOVED******REMOVED******REMOVED*** 4. `FavoriteCourtsScreen` (Pantalla)
- **Ubicación**: `src/features/courts/screens/FavoriteCourtsScreen.tsx`
- **Características**:
  - Lista de canchas favoritas con scroll
  - Indicador de carga
  - Mensaje cuando no hay favoritos
  - Pull-to-refresh para recargar datos
  - Navegación a detalle de cancha

***REMOVED******REMOVED*** Uso

***REMOVED******REMOVED******REMOVED*** Ejemplo básico

```tsx
import { FavoriteCourtsScreen } from "@/features/courts";
import { useRouter } from "expo-router";

export default function FavoritesPage() {
  const router = useRouter();

  const handleCourtPress = (courtId: string) => {
    router.push(`/courts/${courtId}`);
  };

  return <FavoriteCourtsScreen onCourtPress={handleCourtPress} />;
}
```

***REMOVED******REMOVED******REMOVED*** Usar el hook directamente

```tsx
import { useFavoriteCourts } from "@/features/courts";
import { useAuthStore } from "@/store/authStore";

function MyComponent() {
  const { user } = useAuthStore();
  const { courts, isLoading, error, refetch } = useFavoriteCourts(user?.id);

  // Usar courts, isLoading, error según necesites
}
```

***REMOVED******REMOVED******REMOVED*** Usar el servicio

```tsx
import { FavoriteCourtsService } from "@/features/courts/services/favorite_courts.service";

async function toggleFavorite(userId: number, courtId: number) {
  const isFavorite = await FavoriteCourtsService.toggleFavorite(userId, courtId);
  console.log(isFavorite ? "Agregado a favoritos" : "Eliminado de favoritos");
}
```

***REMOVED******REMOVED*** Integración en la App

Para agregar esta pantalla a las rutas de tu aplicación:

***REMOVED******REMOVED******REMOVED*** Opción 1: Como ruta independiente

Crea un archivo en `app/(app)/favorites/index.tsx`:

```tsx
import { Stack } from "expo-router";
import { FavoriteCourtsScreen } from "@/features/courts";
import { useRouter } from "expo-router";

export default function FavoritesScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Mis Favoritos",
          headerShown: true,
        }}
      />
      <FavoriteCourtsScreen
        onCourtPress={(courtId) => router.push(`/courts/${courtId}`)}
      />
    </>
  );
}
```

***REMOVED******REMOVED******REMOVED*** Opción 2: Como tab en el perfil

Dentro de la pantalla de perfil o como una sección adicional.

***REMOVED******REMOVED*** Estructura de Datos

La pantalla utiliza el tipo `CourtWithDistance` que incluye:

```typescript
interface CourtWithDistance extends Court {
  distance?: number; // Distancia en km (opcional)
  sportName?: string; // Nombre del deporte
  firstImageUrl?: string | null; // URL de la primera imagen
}
```

***REMOVED******REMOVED*** Características

✅ **Reutilización**: Usa el mismo componente `CourtListCard` que la vista de lista del mapa  
✅ **Optimización**: Carga imágenes y datos solo cuando es necesario  
✅ **UX**: Incluye pull-to-refresh y estados de carga/error  
✅ **Separación de responsabilidades**: Servicio, hook y componente separados  
✅ **Tipado completo**: TypeScript en todos los archivos

***REMOVED******REMOVED*** Notas Técnicas

- El servicio carga las canchas favoritas y enriquece los datos con imágenes y nombres de deportes
- Las imágenes incluyen un timestamp para evitar cache
- Los favoritos se ordenan alfabéticamente por nombre
- La pantalla maneja correctamente usuarios no autenticados
