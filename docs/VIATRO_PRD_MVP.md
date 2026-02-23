# 🐙 VIATRO — PRD (Product Requirements Document) MVP

## 📌 Nombre del producto

**Viatro**

## 🧭 Versión

MVP v1 — Gestión individual de viáticos y finanzas de eventos

---

# 🧠 1. Visión del producto

Viatro es una aplicación web que permite a una persona gestionar financieramente sus eventos, registrando viáticos, gastos e ingresos, con el objetivo de conocer el estado económico real de cada evento en todo momento.

El producto busca reemplazar el uso de hojas de cálculo, notas y registros dispersos por una herramienta simple, clara y centralizada.

---

# 🎯 2. Objetivo del MVP

Permitir que un usuario:

- Cree eventos
- Registre movimientos financieros (gastos, ingresos, viáticos)
- Adjunte comprobantes
- Visualice el estado financiero del evento

👉 Todo desde un solo panel.

---

# 👤 3. Usuario objetivo

## Usuario principal (MVP)

Personas que organizan eventos o gestionan gastos asociados a ellos:

- Organizadores de eventos
- Productores
- Coordinadores
- Freelancers
- Equipos pequeños
- Personas que manejan presupuestos de eventos

---

# 📦 4. Alcance del MVP

## Incluye:

- Gestión de usuario individual
- Gestión de eventos
- Registro de movimientos financieros
- Adjuntos de comprobantes
- Dashboard de estado del evento

---

## ❌ No incluye (fuera de alcance MVP):

- Multiusuario por evento
- Empresas o multi-tenant
- Roles o permisos
- Integración contable
- OCR de facturas
- Reportes avanzados
- Automatizaciones
- Integración bancaria

---

# 📐 4.1 Reglas de negocio y datos

**Moneda:** Solo COP (pesos colombianos).

**Montos:** Sin impuestos sobre gastos; solo se registra el monto (valor final que paga el usuario).

**Límites (MVP):** Sin límites en cantidad de eventos, movimientos ni adjuntos.

**Categorías:** Lista cerrada (por definir). Investigar y definir una lista que cubra las más usadas en software de gestión de eventos/viáticos (ej. transporte, comida, hospedaje, materiales).

**Ciudades:** Los eventos pueden ser multi‑ciudad. Se registran las ciudades del evento y cada gasto se asocia a una de ellas. En el MVP el campo de ciudad será texto libre; más adelante se puede sustituir por un catálogo (inicialmente enfocado en ciudades de Colombia).

---

# 🧩 5. Funcionalidades principales

## 5.1 Gestión de usuario

El sistema debe permitir:

- Registro de usuario
- Inicio de sesión
- Acceso a su panel personal

Cada usuario solo ve su información.

---

## 5.2 Gestión de eventos

El usuario puede:

### Crear eventos con:

- Nombre del evento
- Ciudad/es del evento (texto libre; permite varias ciudades)
- Fecha de inicio
- Fecha de finalización
- **Presupuesto de viáticos** (monto asignado a viáticos para el evento; se irá descontando con los gastos registrados)
- Presupuesto estimado general (opcional)
- Descripción (opcional)

---

### Estados del evento:

- Planeación
- En curso
- Finalizado

El usuario puede cambiar el estado manualmente.

---

## 5.3 Movimientos financieros

El usuario puede registrar movimientos asociados a un evento.

### Tipos de movimiento:

- Gasto
- Ingreso
- Viático

---

### Campos requeridos:

- Tipo (gasto / ingreso / viático)
- Monto (en COP, sin impuestos)
- Fecha
- Ciudad (debe pertenecer a las ciudades definidas para el evento)
- Categoría (de lista cerrada; por definir)
- Evento asociado

Opcional: descripción, adjunto.

---

## 5.4 Adjuntos de comprobantes

Cada movimiento puede tener:

- Imagen o PDF de factura o comprobante

Debe permitir:

- Subir archivo
- Visualizarlo posteriormente

Si la subida falla, el sistema debe indicar claramente al usuario que hubo un error (mensaje visible, no silencioso).

---

## 5.5 Dashboard del evento

Cada evento debe mostrar:

### Resumen financiero:

- Presupuesto de viáticos (definido al crear el evento)
- Viáticos consumidos (suma de gastos tipo viático; descuenta del presupuesto de viáticos)
- Saldo de viáticos (presupuesto de viáticos − viáticos consumidos); si se pasa, queda en negativo
- Presupuesto estimado general (opcional)
- Total de gastos / Total de ingresos
- Balance (ingresos − gastos)

Si el evento no tiene presupuesto de viáticos definido, el resumen muestra totales sin comparación a techo.

### Estado visual del evento:

- Balance positivo / Balance negativo
- Dentro del presupuesto de viáticos / Excedido (cuando viáticos consumidos > presupuesto de viáticos)
- Si no hay presupuesto de viáticos: solo balance general

---

# 📊 6. Navegación principal

## Panel principal del usuario

Debe mostrar:

- Lista de eventos
- Acceso para crear nuevo evento
- Acceso a eventos recientes

---

## Vista de evento

Debe incluir:

- Información general del evento
- Resumen financiero
- Lista de movimientos
- Botón para agregar movimiento

---

# 🧠 7. Principios de diseño del producto

El MVP debe ser:

- Simple
- Claro
- Sin complejidad contable
- Rápido de usar
- Amigable
- Visual

👉 Debe sentirse como una herramienta ligera, no como un ERP.

---

# ✅ Validaciones y errores

- **Formularios:** Validar y marcar claramente los campos obligatorios; no permitir enviar con datos inválidos o faltantes.
- **Subida de adjuntos:** Si falla, mostrar mensaje explícito al usuario indicando que la subida falló (no fallar en silencio).

---

# 🐙 8. Propuesta de valor

Viatro permite a los organizadores de eventos:

✔ Saber en qué se está gastando  
✔ Controlar el presupuesto  
✔ Centralizar comprobantes  
✔ Evitar pérdidas  
✔ Tomar decisiones informadas

---

# 🚀 9. Métrica de éxito del MVP

El MVP será exitoso si un usuario puede:

👉 Gestionar completamente un evento desde la creación hasta su cierre financiero sin usar herramientas externas.

---

# 🧨 10. Evolución futura (fuera del MVP)

Posibles fases posteriores:

- Multiusuario por evento
- Empresas
- Roles y permisos
- Reportes avanzados
- Exportaciones
- Integración contable
- OCR de facturas
- Aprobación de gastos

---

# 🐙 Resultado

Este PRD define un MVP:

## ⭐ Claro

## ⭐ Ejecutable

## ⭐ Sin sobreingeniería

## ⭐ Perfecto para validar mercado

---

© Viatro — PRD MVP v1
