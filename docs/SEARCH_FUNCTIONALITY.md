***REMOVED*** Funcionalidad de Búsqueda de Canchas

***REMOVED******REMOVED*** Descripción General

Se ha implementado una barra de búsqueda completa en el explorador de canchas que permite a los usuarios buscar canchas por coincidencias en múltiples campos.

***REMOVED******REMOVED*** Componentes Implementados

***REMOVED******REMOVED******REMOVED*** 1. SearchBar Component (`src/components/ui/SearchBar.tsx`)

Componente reutilizable de barra de búsqueda con las siguientes características:

- **Icono de búsqueda**: Muestra un icono de lupa al inicio
- **Campo de texto**: Input para escribir la consulta de búsqueda
- **Botón de limpiar**: Botón "X" que aparece cuando hay texto, permite limpiar el campo
- **Estilos consistentes**: Usa los estilos del tema de la aplicación

***REMOVED******REMOVED******REMOVED******REMOVED*** Props
```typescript
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  containerStyle?: any;
  // + todas las props de TextInput
}
```

***REMOVED******REMOVED******REMOVED*** 2. Hook useMapExplorer (actualizado)

Se agregó lógica de búsqueda al hook existente:

***REMOVED******REMOVED******REMOVED******REMOVED*** Estado nuevo
- `searchQuery`: string - Almacena el texto de búsqueda actual

***REMOVED******REMOVED******REMOVED******REMOVED*** Métodos nuevos
- `updateSearchQuery(query: string)`: Actualiza la consulta de búsqueda
- `clearFilters()`: Ahora también limpia la búsqueda

***REMOVED******REMOVED******REMOVED******REMOVED*** Lógica de filtrado

La búsqueda busca coincidencias en los siguientes campos de la cancha:

1. **Nombre** (`court.name`)
2. **Descripción** (`court.description`) - si existe
3. **Dirección** (`court.address`)
4. **Deporte** (`court.sportName`)

La búsqueda es:
- **Case-insensitive**: No distingue mayúsculas de minúsculas
- **Parcial**: Busca coincidencias parciales (substring)
- **Trimmed**: Elimina espacios en blanco al inicio y final
- **Multi-campo**: Una coincidencia en cualquier campo es suficiente

```typescript
if (searchQuery.trim()) {
  const query = searchQuery.toLowerCase().trim();
  result = result.filter((court) => {
    const matchesName = court.name.toLowerCase().includes(query);
    const matchesDescription = court.description?.toLowerCase().includes(query);
    const matchesAddress = court.address.toLowerCase().includes(query);
    const matchesSport = court.sportName?.toLowerCase().includes(query);
    
    return matchesName || matchesDescription || matchesAddress || matchesSport;
  });
}
```

***REMOVED******REMOVED******REMOVED*** 3. MapExplorerScreen (actualizado)

Se integró la barra de búsqueda en la pantalla principal:

```tsx
<View style={styles.searchContainer}>
  <SearchBar
    value={searchQuery}
    onChangeText={updateSearchQuery}
    placeholder="Buscar por nombre, dirección o deporte..."
  />
</View>
```

***REMOVED******REMOVED*** Flujo de Funcionamiento

1. **Usuario escribe**: El usuario escribe en la barra de búsqueda
2. **Actualización de estado**: `updateSearchQuery` actualiza el estado `searchQuery`
3. **Filtrado automático**: El `useMemo` de `filteredCourts` se recalcula automáticamente
4. **Combinación de filtros**: La búsqueda trabaja en conjunto con:
   - Filtro de deporte seleccionado
   - Filtro de favoritos
   - Ordenamiento por distancia/reputación
5. **Actualización de UI**: Los resultados filtrados se muestran en el mapa y/o lista

***REMOVED******REMOVED*** Características

***REMOVED******REMOVED******REMOVED*** ✅ Búsqueda en tiempo real
- Los resultados se actualizan mientras el usuario escribe
- No requiere presionar "Enter" o botón de búsqueda

***REMOVED******REMOVED******REMOVED*** ✅ Búsqueda combinada con filtros
- La búsqueda se combina con los filtros de deporte y favoritos
- Los filtros son acumulativos (AND logic)

***REMOVED******REMOVED******REMOVED*** ✅ Búsqueda multi-campo
- Busca en nombre, descripción, dirección y deporte
- Una coincidencia en cualquier campo es suficiente (OR logic)

***REMOVED******REMOVED******REMOVED*** ✅ Limpiar búsqueda
- Botón "X" para limpiar el campo rápidamente
- El botón "Limpiar filtros" también limpia la búsqueda

***REMOVED******REMOVED******REMOVED*** ✅ Ordenamiento preservado
- Los resultados de búsqueda mantienen el ordenamiento por:
  1. Distancia (si está disponible)
  2. Reputación
  3. Nombre alfabético

***REMOVED******REMOVED*** Ejemplo de Uso

```typescript
// Usuario escribe "fútbol"
searchQuery = "fútbol"

// Se filtrarán canchas que contengan "fútbol" en:
// - Nombre: "Cancha de Fútbol Los Pinos" ✅
// - Descripción: "Ideal para partidos de fútbol" ✅
// - Dirección: "Calle Fútbol 123" ✅
// - Deporte: "Fútbol" ✅

// Usuario escribe "san jose"
searchQuery = "san jose"

// Se filtrarán canchas que contengan "san jose" en:
// - Nombre: "Complejo San José" ✅
// - Dirección: "San José Centro, Avenida 2" ✅
```

***REMOVED******REMOVED*** Rendimiento

- **Optimización con useMemo**: El filtrado solo se recalcula cuando cambian las dependencias
- **Eficiencia**: La búsqueda es O(n) donde n es el número de canchas
- **Actualización instantánea**: React actualiza solo los componentes afectados

***REMOVED******REMOVED*** Mejoras Futuras (Opcional)

1. **Debounce**: Agregar debounce para reducir renders durante escritura rápida
2. **Búsqueda por precio**: Permitir buscar rangos de precio
3. **Búsqueda por distancia**: Filtrar por radio de distancia
4. **Historial de búsqueda**: Guardar búsquedas recientes
5. **Sugerencias**: Autocompletado mientras se escribe
6. **Búsqueda fonética**: Tolerancia a errores ortográficos
7. **Destacar coincidencias**: Resaltar el texto que coincide en los resultados

***REMOVED******REMOVED*** Archivos Modificados

1. ✅ `src/components/ui/SearchBar.tsx` - Componente nuevo
2. ✅ `src/components/ui/index.ts` - Export del componente
3. ✅ `src/features/map/hooks/useMapExplorer.ts` - Lógica de búsqueda
4. ✅ `src/features/map/screens/MapExplorerScreen.tsx` - Integración UI

***REMOVED******REMOVED*** Testing Manual

Para probar la funcionalidad:

1. Abrir la pantalla de explorador de canchas
2. Escribir en la barra de búsqueda
3. Verificar que los resultados se filtran en tiempo real
4. Probar búsquedas por:
   - Nombre de cancha
   - Dirección
   - Deporte
   - Descripción
5. Combinar búsqueda con otros filtros (deporte, favoritos)
6. Usar el botón "X" para limpiar
7. Usar "Limpiar filtros" para resetear todo

***REMOVED******REMOVED*** Conclusión

La funcionalidad de búsqueda está completamente implementada y lista para usar. Proporciona una experiencia de usuario fluida e intuitiva para encontrar canchas rápidamente.
