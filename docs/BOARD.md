# Decoplus — Tablero de Trabajo

Tablero kanban del proyecto. Columnas: **Backlog · To Do · In Progress · Review · Done**.

> **WIP limits:** To Do = 5 · In Progress = **2** · Review = **2**.
> Regla: si `In Progress` está lleno, no se jala nada nuevo; se termina o se bloquea.

---

## Cómo mover las tarjetas

```
Backlog ──(cumple DoR y entra al sprint)──▶ To Do
To Do ──(empiezo a trabajar)──▶ In Progress
In Progress ──(código listo / PR abierto)──▶ Review
Review ──(cumple DoD y se valida)──▶ Done
```

- **Backlog:** ideas y trabajo no comprometido.
- **To Do:** comprometido en el sprint actual (máx. 5).
- **In Progress:** en desarrollo (máx. 2).
- **Review:** esperando prueba, validación con el usuario o code review (máx. 2).
- **Done:** desplegado y cumple la Definition of Done.

**DoR:** criterios claros + estimada + sin bloqueos.
**DoD:** funciona en la app desplegada + respeta roles/RLS + genera auditoría si toca stock + documentada.

---

## ✅ Done

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|
| DOC-01 | PLAN.md (producto + arquitectura + SQL) | Doc | — | — | — | Cerrado |
| DOC-02 | SPRINT_PLAN.md (estrategia + sprints) | Doc | — | — | — | Cerrado |
| DOC-03 | ROADMAP.md (outcomes Q1–Q4) | Doc | — | — | — | Cerrado |
| DOC-04 | BOARD.md (este tablero) | Doc | — | — | — | Cerrado |
| DEC-01 | Decisiones cerradas: stack, alcance, roles, 2 almacenes | Decisión | — | — | — | Sin precios, sin cortes, sin retazos |

---

## 🔜 To Do — Sprint 1 (Fundaciones)

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|
| A1 | Repo Next.js (App Router + TS + Tailwind) + deploy inicial en Vercel | Feature | 1 | A — Fundaciones | S1 | Walking skeleton |
| A2 | Proyecto Supabase + variables de entorno + conexión | Feature | 1 | A — Fundaciones | S1 | `.env.local` |
| A3 | Migraciones SQL: almacenes, catálogos, tableros, stock, movimientos, profiles | Feature | 3 | A — Fundaciones | S1 | Ruta crítica |
| A4 | RLS + helper `es_admin()` + policies | Feature | 2 | A — Fundaciones | S1 | Probar con 2 roles |
| A6 | Auth: login, profiles, middleware, layout por rol | Feature | 2 | A — Fundaciones | S1 | Bloquea todo lo demás |

**Total comprometido: 9 SP** (capacidad 8 + buffer).

---

## 🔄 In Progress

*(vacío — máx. 2)*

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|

---

## 🔍 Review

*(vacío — máx. 2)*

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|

---

## 📋 Backlog

### Sprint 2 — Catálogo (8 SP)

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|
| A5 | Seed: 2 almacenes + catálogos base | Feature | 1 | A — Fundaciones | S2 | |
| A7 | Admin crea/desactiva usuarios | Feature | 1 | A — Fundaciones | S2 | Service role solo server |
| B1 | CRUD marcas / colores / acabados / núcleos | Feature | 1 | B — Catálogo | S2 | |
| B2 | CRUD tableros + SKU autogenerado | Feature | 2 | B — Catálogo | S2 | Valida duplicados |
| B3 | Lista con filtros, búsqueda y stock por almacén | Feature | 2 | B — Catálogo | S2 | |
| B5 | Badge `otro almacén` + bloqueo de operaciones | Feature | 1 | B — Catálogo | S2 | |

### Sprint 3 — Operación de stock (8 SP)

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|
| C1 | RPC `registrar_movimiento` transaccional | Feature | 2 | C — Movimientos | S3 | `FOR UPDATE` |
| C2 | UI registrar entrada | Feature | 1 | C — Movimientos | S3 | |
| C3 | UI registrar salida con validación | Feature | 2 | C — Movimientos | S3 | Bloquea negativo |
| C4 | UI ajuste de inventario (admin) | Feature | 1 | C — Movimientos | S3 | Motivo obligatorio |
| C5 | Historial de movimientos con filtros | Feature | 1 | C — Movimientos | S3 | |
| B4 | Detalle de tablero + historial | Feature | 1 | B — Catálogo | S3 | |

### Sprint 4 — Traslados, dashboard y cierre (8 SP)

| ID | Tarjeta | Tipo | SP | Épica | Sprint | Notas |
|---|---|---|---|---|---|---|
| D1 | RPC `registrar_traslado` | Feature | 1 | D — Traslados | S4 | 2 movimientos |
| D2 | UI de traslado entre almacenes (admin) | Feature | 1 | D — Traslados | S4 | |
| E1 | Dashboard: totales, bajo stock, últimos movimientos | Feature | 1 | E — Dashboard | S4 | |
| E2 | Vista de alertas de stock bajo | Feature | 1 | E — Dashboard | S4 | |
| E3 | Export CSV del catálogo (opcional) | Feature | 1 | E — Dashboard | S4 | |
| E4 | QA de flujos + carga de catálogo real | QA | 2 | E — Dashboard | S4 | Ambos roles |
| E5 | Deploy final + backups + documentación | Ops | 1 | E — Dashboard | S4 | |

### Post-MVP — Q2 2027 (Adopción)

| ID | Tarjeta | Tipo | SP | Horizonte | Notas |
|---|---|---|---|---|---|
| R2-01 | Alertas configurables + vista de reposición proactiva | Feature | — | Q2 2027 | Umbral por color/rotación |
| R2-02 | Import/Export CSV del catálogo | Feature | — | Q2 2027 | Migración desde Excel |
| R2-03 | UI responsive para tablet en almacén | UX | — | Q2 2027 | Operación de pie |
| R2-04 | Escaneo QR/código de tablero | Feature | — | Q2 2027 | Opcional |
| R2-05 | Guía de uso + capacitación del personal | Doc | — | Q2 2027 | Reduce bus factor |
| R2-06 | Métricas de uso (movimientos/día por usuario) | Feature | — | Q2 2027 | Adopción |

### Post-MVP — Q3 2027 (Eficiencia)

| ID | Tarjeta | Tipo | SP | Horizonte | Notas |
|---|---|---|---|---|---|
| R3-01 | Precio por tablero + listas de precios | Feature | — | Q3 2027 | |
| R3-02 | Proveedores y órdenes de compra | Feature | — | Q3 2027 | |
| R3-03 | Reporte de rotación por color/marca | Feature | — | Q3 2027 | |
| R3-04 | Reporte de stock muerto / inmovilizado | Feature | — | Q3 2027 | |
| R3-05 | Reservas de stock para cotizaciones | Feature | — | Q3 2027 | |

### Post-MVP — Q4 2027 (Escala)

| ID | Tarjeta | Tipo | SP | Horizonte | Notas |
|---|---|---|---|---|---|
| R4-01 | Pronóstico simple de demanda | Feature | — | Q4 2027 | Promedio móvil, no ML |
| R4-02 | Soporte multi-tienda / multi-almacén | Feature | — | Q4 2027 | Tienda como dimensión |
| R4-03 | API pública + webhooks | Feature | — | Q4 2027 | Con RLS/tokens |
| R4-04 | Bot de WhatsApp de consulta de stock | Integración | — | Q4 2027 | Autoservicio |
| R4-05 | Dashboard ejecutivo con tendencias | Feature | — | Q4 2027 | |

---

## Resumen del tablero

| Columna | Tarjetas | SP |
|---|---|---|
| Done | 5 | — |
| To Do (Sprint 1) | 5 | 9 |
| In Progress | 0 | 0 |
| Review | 0 | 0 |
| Backlog (Sprints 2–4) | 19 | 24 |
| Backlog (Post-MVP Q2–Q4) | 16 | — |
| **Total MVP** | **24** | **33** |

---

## Mapeo tablero → roadmap

| Sprint | Épica | Outcome del roadmap |
|---|---|---|
| S1–S2 | Fundaciones + Catálogo | O1.1 Visibilidad, O1.4 Operación segura |
| S3 | Movimientos | O1.1, O1.2 Auditoría |
| S4 | Traslados + Dashboard | O1.3 Traslados, O1.1 Visibilidad |
| Q2 | Adopción | O2.1, O2.2, O2.3 |
| Q3 | Eficiencia | O3.1, O3.2, O3.3 |
| Q4 | Escala | O4.1, O4.2, O4.3 |

---

## Notas de uso

- Este tablero es **markdown portable**: se puede importar/adaptar a GitHub Projects, Trello, Notion o Linear.
- Los IDs (`A1`, `C3`, `R3-02`) son estables: úsalos en commits y PRs (`feat(C3): registrar salida`).
- Al cerrar cada sprint, mover lo completado a **Done** y recalcular velocity.
- Las tarjetas Post-MVP **no se estiman** hasta que se acerque su trimestre.
