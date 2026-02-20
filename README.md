# 📋 DropPlan — Planificador Semanal Drag & Drop

**DropPlan** es un planificador semanal visual e interactivo inspirado en un tablero de imanes. Permite organizar tareas arrastrándolas y soltándolas sobre un calendario de 7 días, con soporte para múltiples bloques horarios, colores semánticos y persistencia local en el navegador.

Construido con **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS 4** y **react-grid-layout v2**.

---

## ✨ Funcionalidades principales

| Funcionalidad | Descripción |
|---|---|
| **Drag & Drop** | Arrastra tarjetas entre días y bloques horarios directamente sobre el tablero |
| **Redimensionar** | Estira las tarjetas verticalmente para ajustar su tiempo ocupado |
| **Backlog lateral** | Crea tareas sin asignarlas a un día — arrástralas al tablero cuando quieras |
| **Plantillas de horario** | Cambia entre *Día Completo*, *Media Jornada* y *Tres Bloques* |
| **9 colores semánticos** | Rojo, naranja, ámbar, verde, celeste, índigo, violeta, rosa y gris |
| **Tareas completables** | Marca tareas como completadas con un checkbox, o crea recordatorios sin checkbox |
| **Persistencia local** | Todo el estado se guarda automáticamente en IndexedDB del navegador |
| **Tema claro** | Interfaz limpia con fondo blanco, bordes suaves y tipografía Inter |

---

## 🚀 Inicio rápido

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

---

## 🏗️ Arquitectura del proyecto

```
src/
├── app/                    # Rutas y configuración de Next.js
│   ├── layout.tsx          # Layout raíz (fuente Inter, tema claro)
│   ├── page.tsx            # Página principal — ensambla Header + Sidebar + Grid
│   └── globals.css         # Estilos globales (scrollbar, overrides de RGL)
├── components/
│   ├── board/
│   │   └── WeeklyGrid.tsx  # Tablero semanal con react-grid-layout
│   ├── cards/
│   │   └── TaskCard.tsx    # Tarjeta de tarea (colores, checkbox, acciones)
│   └── layout/
│       ├── Header.tsx      # Barra superior con branding y selector de plantilla
│       └── Sidebar.tsx     # Panel lateral con formulario y lista de backlog
├── hooks/
│   ├── useBoardState.ts    # Hook central de gestión de estado del tablero
│   └── useIndexedDB.ts     # Wrapper tipado sobre idb-keyval
├── lib/
│   ├── gridHelpers.ts      # Matemáticas del grid (28 columnas, offsets, slots)
│   └── templates.ts        # Definición de plantillas de horario
└── types/
    └── index.ts            # Tipos TypeScript (Task, Template, BoardState)
```

---

## 📦 Componentes

### `page.tsx` — Página principal

Orquesta los tres componentes de UI (Header, Sidebar, WeeklyGrid) y conecta todo el estado a través del hook `useBoardState`. Muestra un spinner de carga mientras se hidratan los datos desde IndexedDB.

### `Header.tsx` — Barra superior

Contiene el logotipo y nombre de la aplicación junto con un selector desplegable (`<select>`) para cambiar la plantilla activa entre las tres opciones disponibles.

### `Sidebar.tsx` — Panel lateral

Panel que incluye:
- **Formulario de nueva tarea**: campo de título, selector de color (9 círculos cromáticos), toggle tarea/recordatorio, y selector de destino (backlog o un día + bloque específico).
- **Lista de backlog**: tarjetas compactas (`BacklogCard`) arrastrables al tablero via HTML5 Drag & Drop. Cada tarjeta incluye botones de completar, colocar en día (con un mini-picker de 7×N), y eliminar.

### `WeeklyGrid.tsx` — Tablero semanal

El componente central que renderiza:
- **Cabeceras de día**: Lunes a Domingo en una fila superior.
- **Etiquetas de franja**: Mañana, Tarde, Noche (rotadas verticalmente).
- **Grid RGL**: una cuadrícula de **28 columnas** (7 días × 4 sub-columnas) configurada sin compactación automática (`noCompactor`), permitiendo posicionamiento libre de tarjetas.
- **Zona de drop**: acepta tarjetas arrastradas desde el sidebar, calculando automáticamente la celda de destino y anclándola al día más cercano.

### `TaskCard.tsx` — Tarjeta de tarea

Tarjeta renderizada dentro del grid con:
- Fondo y borde de color semántico (ej. `bg-sky-50`, `border-sky-300`).
- Checkbox opcional para marcar completada (con animación de tachado).
- Icono de 📌 para recordatorios sin checkbox.
- Botones de acción al hacer hover: devolver al backlog (↩) y eliminar (✕).
- Franja de color en la parte inferior como acento visual.

---

## 🔧 Hooks

### `useBoardState()`

Hook central que gestiona todo el estado de la aplicación:

- **`boardTasks`** / **`backlogTasks`** — tareas filtradas por ubicación.
- **`layouts`** — array de `LayoutItem` para react-grid-layout.
- **`activeTemplate`** — plantilla de horario activa.
- **`addTask()`** — crea una tarea (en backlog o en un día+fila concreto).
- **`removeTask()`** — elimina una tarea y su layout asociado.
- **`toggleComplete()`** — alterna el estado completado/pendiente.
- **`onLayoutChange()`** — sincroniza el layout cuando el usuario arrastra o redimensiona.
- **`moveToBoard()`** / **`moveToBacklog()`** — mueve tareas entre backlog y tablero.
- **`dropFromSidebar()`** — procesa el drop de una tarjeta arrastrada desde el sidebar.
- Persistencia automática en IndexedDB tras cada cambio de estado.

### `useIndexedDB()`

Wrapper asíncrono y tipado sobre la librería `idb-keyval`:
- `load<T>(key)` — lee un valor de IndexedDB.
- `save<T>(key, value)` — escribe un valor.
- `remove(key)` — elimina una clave.

---

## 📐 Lógica del grid (`gridHelpers.ts`)

El tablero usa **28 columnas** distribuidas en 7 días × 4 sub-columnas por día:

```
Lunes:     cols 0–3
Martes:    cols 4–7
Miércoles: cols 8–11
Jueves:    cols 12–15
Viernes:   cols 16–19
Sábado:    cols 20–23
Domingo:   cols 24–27
```

Funciones auxiliares:
- `dayToColumnStart(dayIndex)` — convierte un índice de día a la columna inicial.
- `rowToYOffset(template, rowIndex)` — calcula el desplazamiento vertical de una franja.
- `totalGridHeight(template)` — altura total del grid en unidades de fila.
- `findOpenSlot(layout, day, y, h)` — encuentra el primer sub-slot libre en un día.
- `generateId()` — genera identificadores únicos para tareas.

---

## 📅 Plantillas (`templates.ts`)

| Plantilla | Franjas |
|---|---|
| **Día Completo** | Mañana (4u) + Tarde (4u) |
| **Media Jornada** | Mañana (6u) |
| **Tres Bloques** | Mañana (3u) + Tarde (3u) + Noche (3u) |

> Las alturas se miden en unidades de fila del grid (1u = 60px).

---

## 🧩 Tipos (`types/index.ts`)

| Tipo | Descripción |
|---|---|
| `TaskColor` | Unión de 9 colores semánticos |
| `Task` | Modelo de tarea con `id`, `title`, `color`, `completed`, `hasCheckbox`, `onBoard` |
| `TemplateRow` | Fila de plantilla con `label` y `height` |
| `Template` | Plantilla con `id`, `name` y array de `TemplateRow` |
| `BoardState` | Estado serializable: `tasks`, `layouts`, `activeTemplateId` |

---

## 🛠️ Stack tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| [Next.js](https://nextjs.org) | 16.1.6 | Framework React con App Router |
| [React](https://react.dev) | 19.2.3 | Librería de UI |
| [TypeScript](https://typescriptlang.org) | 5.x | Tipado estático |
| [Tailwind CSS](https://tailwindcss.com) | 4.x | Utilidades CSS |
| [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) | 2.2.2 | Grid con drag, drop y resize |
| [idb-keyval](https://github.com/nicedoc/idb-keyval) | 6.2.2 | API simplificada de IndexedDB |

---

## 📄 Licencia

Proyecto privado.
