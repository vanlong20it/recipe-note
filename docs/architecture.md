# Photo Recipe Architecture

## Decisions

- Expo SDK 54 with Expo Router and its native stack.
- Feature-first organization for business code.
- SQLite is the only persistent application data source.
- Zustand is reserved for transient UI state when local component state is insufficient.
- Gluestack components and semantic tokens form the shared design system.
- No network cache, API service, sync engine, or generic repository until a real backend exists.

## Structure

```text
components/ui/                 Gluestack design-system primitives

src/
  app/                         Route composition only
    (tabs)/                    Home, Recipes, Collections, Search, Settings
  database/                    SQLite bootstrap and migrations
  components/                  Shared app components with 2+ consumers
  stores/                      Persisted or cross-screen UI state only
  features/
    home/                      Dashboard composition
    recipes/
      components/              Recipe-specific reusable UI
      data/                    SQLite repositories and row types
      hooks/                   Feature use cases and screen state
      screens/                 Screen composition
      settings/                Camera setting profiles and labels
      recipe-schema.ts         Domain validation and form types
      recipe-types.ts          Feature domain/read-model types
    collections/               Collection schema, data, hooks, and UI
    search/                    Offline recipe search behavior and UI
    settings/                  Settings UI
```

The root `components/ui` directory is intentional. It follows the installed
Gluestack component convention and contains no Photo Recipe business logic.

## Dependency Direction

```text
Expo route
  -> feature screen/component
    -> feature hook
      -> repository
        -> expo-sqlite

feature screen/hook
  -> Zod schema and camera profile
```

Rules:

1. Routes import screens and configure navigation; they contain no business logic.
2. Screens and components never import `expo-sqlite` or call repositories directly.
3. Feature hooks expose use cases such as listing or creating recipes.
4. Repositories own SQL, row mapping, and database-specific types.
5. Schemas and camera profiles stay pure: no React, Expo, SQLite, or UI imports.
6. Features do not reach into another feature's internal folders. Shared behavior moves
   to `src/components`, `src/hooks`, or `src/lib` only after a second real consumer exists.

## Data Ownership

SQLite owns recipes, cameras, collections, tags, and image metadata. React state may
hold a query result while a screen is mounted, but it is not a second source of truth.

Use Zustand only for state such as theme preference, active filters, modal visibility,
draft steps, or cross-screen selection. Theme preference is persisted through
`expo-sqlite/kv-store`. Do not copy recipe rows into a Zustand store.

Image binaries live in the app file system. SQLite stores stable file URIs, thumbnail
URIs, dimensions, ordering, and ownership.

## Recipe Settings

`recipes.settings_json` stores camera-specific settings and
`settings_schema_version` identifies their shape. This keeps the relational schema
stable while Nikon, Fujifilm, Sony, and Canon expose different controls.

The Nikon profile is shared by supported Nikon models. Add a camera-profile registry
only when a model needs a different settings shape; until then, a registry or factory
would add an abstraction without a second implementation.

Settings upgrades must be deterministic and versioned. Database migrations change
tables and indexes; setting migrations change the JSON payload version.

## Navigation

- Root `Stack` remains the navigation authority for detail and modal flows.
- A stable Expo Router tab navigator owns Home, Recipes, Collections, Search, and
  Settings. SDK 54 native tabs are intentionally avoided while their API is alpha.
- Create/edit flows use native modal presentation.
- Detail screens use native push navigation.
- Back gestures and safe-area behavior remain native; screens do not recreate them.

## Offline-First Flow

```text
User action
  -> Zod validation
  -> feature hook
  -> SQLite transaction/repository write
  -> focused screen reloads from SQLite
```

There is no React Query layer because there is no remote server to cache or reconcile.
If cloud sync is added later, SQLite remains the local source of truth and a separate
sync engine exchanges change records with the backend.

## Verification Boundaries

- Migration tests verify schema upgrades and seeded camera data.
- Repository tests verify SQL bindings and persistence contracts.
- Schema tests verify trusted settings payloads.
- Screen tests are added for behavior that cannot be covered at those lower boundaries.

## Deferred Architecture

- Generic camera profile registry: add with the second supported camera.
- Sync queue and conflict resolution: add with cloud sync.
- Full-text search tables: add when measured recipe volume makes in-memory filtering slow.
- Native tabs: migrate when the Expo Router API is stable on the supported Expo SDK.
- Service interfaces and dependency injection: add only when multiple implementations
  or test seams require them.
