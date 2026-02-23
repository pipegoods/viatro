# 🐙 VIATRO — Línea Oficial de Diseño UX/UI

## 🎯 Filosofía de diseño

**“Control sin estrés”**

Viatro debe transmitir calma, claridad y orden.  
La interfaz debe ayudar a gestionar finanzas de eventos sin sensación contable pesada.

Principios emocionales:

- Claridad
- Confianza
- Fluidez
- Calma
- Control

Nunca debe sentirse:

- Saturado
- Técnico
- Frío
- Abrumador

---

# 🧠 Principios UX

## 1. Evidencia inmediata

El usuario debe entender sin instrucciones:

- Cómo crear un evento
- Cómo agregar gastos
- Cuál es el estado financiero

---

## 2. Minimizar fricción

Evitar:

- Formularios largos
- Campos innecesarios
- Terminología contable

---

## 3. Feedback constante

Cada acción debe mostrar confirmación clara.

Ejemplo:
“Gasto agregado — balance actualizado”

---

# 🎨 Estilo visual

## 🟠 Personalidad visual

Moderno + suave + amigable

Inspiraciones:

- Notion
- Linear
- Raycast
- Stripe Dashboard

Con enfoque pastel.

---

# 🧱 Tokens de diseño (para implementación)

- **Espaciado base:** 8px (usar múltiplos: 4, 8, 12, 16, 24, 32…) para márgenes, paddings y gaps.
- **Border radius:**
  - Pequeño (inputs, chips): 8px
  - Medio (botones, tarjetas pequeñas): 12px
  - Grande (cards principales, contenedores, bordes punteados): 16px
- **Profundidad:**
  - Fondo de app casi plano
  - Cards con sombra muy suave + borde sutil
  - Popovers/modales un nivel por encima (más sombra, no más color).
- **Tipografía:**
  - Plus Jakarta Sans para títulos, texto y UI (según Brand Book).
  - IBM Plex Mono para datos numéricos/tablas cuando se requiera alineación clara.

Estos tokens deben traducirse luego a variables/tokens de Tailwind (colores, radius, sombra, spacing) para asegurar consistencia en todo el producto.

---

# 🧩 Layout

## Grid

- Espaciado generoso
- Aire visual
- Secciones claras

### Responsive

- Diseño **desktop‑first**: pensado para uso cómodo en laptop/desktop.
- La app debe ser totalmente **responsive**: en pantallas pequeñas, las tarjetas se apilan en una sola columna y la información crítica se mantiene visible sin hacer scroll horizontal.

---

## Tarjetas (Cards)

Elemento principal de la interfaz.

Características:

- Fondo claro
- Bordes redondeados (16px)
- Sombras suaves
- Padding amplio

---

# ✏️ Bordes punteados (Dotted Borders)

Elemento distintivo de Viatro.

## Uso

Representan:

- Acción
- Áreas para agregar contenido
- Estados vacíos
- Elementos interactivos

---

## Aplicaciones principales

### Crear evento

Caja grande punteada.

### Adjuntar factura

Área drag & drop.

### Agregar movimiento

Tarjeta punteada con ícono "+"

---

## Estilo

- Color: coral suave
- Grosor: 1.5px
- Radio: 16px
- Contraste bajo

---

# 🐙 Componentes

## Botones

### Primario

- Fondo coral sólido
- Texto blanco
- Bordes redondeados

### Secundario

- Outline coral
- Fondo claro

### Terciario

- Solo texto

---

## Inputs

- Bordes suaves
- Fondo claro
- Focus coral

---

# ♿ Accesibilidad y estados

- Mantener **buen contraste** entre texto y fondo (especialmente en datos financieros y botones).
- No depender solo del color para comunicar estados: acompañar con **iconos + texto**.
- Todos los controles interactivos (botones, links, inputs) deben tener estados:  
  **default, hover, active, focus visible, disabled, error**.
- Los mensajes de error y éxito deben ser **claros y cercanos**, nunca técnicos.

---

## Listas

Movimientos financieros deben verse:

- Escaneables
- Ordenados
- Claros

---

# 📊 Dashboard

Debe responder rápidamente:

1. ¿Cuánto he gastado?
2. ¿Cuánto me queda?
3. ¿Voy bien o mal?

---

## Layout recomendado (vista de evento)

### Parte superior

Tarjetas resumen:

- Presupuesto
- Gastos
- Ingresos
- Balance

### Parte inferior

Lista de movimientos del evento seleccionado

---

## Vista global “Mis eventos”

- Lista de eventos del usuario con:
  - Nombre del evento
  - Ciudad/es
  - Estado (planeación / en curso / finalizado)
  - 1–2 métricas clave (ej. balance o % de viáticos consumidos)
- Desde aquí se accede al dashboard de cada evento.

---

# 🐙 Uso de la mascota

El pulpo puede aparecer en:

- Estados vacíos
- Mensajes positivos
- Alertas suaves

Nunca debe distraer del contenido.

---

# 🧠 Estados vacíos

Ejemplos:

## Sin eventos

“Aún no tienes eventos. Crea el primero 🐙”

## Sin movimientos

“Agrega tu primer gasto o ingreso”

---

# ✨ Microinteracciones

Recomendadas:

- Animaciones suaves
- Hover sutil
- Transiciones rápidas

Evitar animaciones exageradas.

---

# 🧩 Navegación

## Desktop

- Sidebar fija y simple en el lado izquierdo con:
  - “Mis eventos” (lista global)
  - Dashboard (si aplica en el futuro)
  - Configuración
- Contenido principal: lista de eventos o dashboard del evento seleccionado.

## Mobile

- Sidebar colapsable: se esconde y se accede mediante botón de menú (hamburguesa).
- El contenido principal prioriza:
  - Primero la **lista de eventos**.
  - Luego la vista de detalle de evento (dashboard + movimientos), en pantallas apiladas.

---

# 🔤 Tipografía

Jerarquía clara:

- Títulos
- Subtítulos
- Texto
- Metadatos

---

# 🧠 Lenguaje del producto

Usar términos simples:

✔ Gastos  
✔ Ingresos  
✔ Balance  
✔ Presupuesto

Evitar jerga contable.

---

# 🧨 Resultado esperado

Viatro debe sentirse como:

## “La herramienta que organiza tus eventos sin hacerte sentir contable.”

---

© Viatro — Sistema de Diseño UX/UI v1
