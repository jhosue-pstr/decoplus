# Decoplus — Estrategia de Entrega y Plan de Sprints

Documento complementario a [`PLAN.md`](./PLAN.md). Define **cómo** se construye el MVP: estrategia, capacidad, backlog priorizado, sprints, dependencias y riesgos.

---

## 1. Supuestos y capacidad

| Variable | Valor asumido |
|---|---|
| Equipo | **1 desarrollador (tú)** |
| Dedicación | **~20 h/semana** (part-time) |
| Duración de sprint | **1 semana** |
| Capacidad bruta | 20 h |
| Buffer (imprevistos/bugs/deuda) | 20 % → **16 h comprometidas** |
| Equivalencia | **1 SP ≈ 2 h** |
| Capacidad por sprint | **~8 SP** |
| Velocity inicial | **8 SP/sprint** (no hay histórico; se ajusta tras el Sprint 1) |
| Backlog total MVP | **33 SP** |
| Proyección | **4 sprints (~4 semanas)** |

> Si le metes full-time (~40 h/semana), la capacidad sube a ~16 SP/sprint y el MVP se cierra en **2 sprints (~2 semanas)**. Ver sección 9.

---

## 2. Estrategia de entrega

### 2.1 Principios

1. **Walking skeleton primero.** Antes de pantallas bonitas, tener el esqueleto completo funcionando: DB → auth → una operación de stock → deploy. Si eso funciona, el resto es repetir patrones.
2. **DB-first / contrato primero.** El esquema SQL y las funciones RPC son el contrato. La UI se construye contra ese contrato, no al revés.
3. **Seguridad desde el Sprint 1.** RLS y roles no se dejan "para el final". Un sistema de inventario con permisos mal puestos es peor que no tener sistema.
4. **Rebanadas verticales.** Cada sprint entrega una funcionalidad usable de punta a punta (UI + DB + permisos), no capas sueltas.
5. **Deploy semanal.** Cada viernes hay una URL funcionando. Feedback temprano del personal de almacén.
6. **Cero scope creep.** Precios, cortes, retazos y reportes avanzados están fuera. Si aparece una idea nueva, va al backlog del post-MVP.
7. **Una sola fuente de verdad para el stock.** Toda escritura pasa por RPC. La UI nunca hace `update stock`.

### 2.2 Estrategia de validación con el usuario

- **Sprint 2:** mostrar el catálogo al admin con datos de prueba → validar atributos y filtros.
- **Sprint 3:** que el personal de almacén registre entradas/salidas reales en un ambiente de prueba → validar velocidad y claridad.
- **Sprint 4:** cargar catálogo real y operar un día completo → medir descuadres.

### 2.3 Definición de Ready (DoR)

Una historia entra a sprint solo si:
- Tiene criterios de aceptación claros.
- Está estimada en SP.
- No tiene bloqueadores externos.
- El esquema/RPC del que depende ya existe o está en el mismo sprint.

### 2.4 Definición de Done (DoD)

- Funciona en la app desplegada, no solo en local.
- Respeta roles y RLS (probado con admin y almacenero).
- Genera movimiento de auditoría si toca stock.
- Sin errores en consola ni queries sin índice evidentes.
- Documentado en el repo (README o comentario de migración).

---

## 3. Backlog priorizado

### Épica A — Fundaciones
| ID | Historia | SP | Depende de |
|---|---|---|---|
| A1 | Repo Next.js (App Router + TS + Tailwind) + deploy inicial en Vercel | 1 | — |
| A2 | Proyecto Supabase + variables de entorno + conexión | 1 | A1 |
| A3 | Migraciones SQL: almacenes, catálogos, tableros, stock, movimientos, profiles | 3 | A2 |
| A4 | RLS + helper `es_admin()` + policies de lectura/escritura | 2 | A3 |
| A5 | Seed: 2 almacenes, marcas, colores, acabados, núcleos, espesores | 1 | A3 |
| A6 | Auth: login, `profiles`, middleware de rutas, layout por rol | 2 | A3 |
| A7 | Admin crea/desactiva usuarios (service role solo en servidor) | 1 | A6 |

### Épica B — Catálogo
| ID | Historia | SP | Depende de |
|---|---|---|---|
| B1 | CRUD marcas / colores / acabados / núcleos | 1 | A4 |
| B2 | CRUD tableros + SKU autogenerado + validación de duplicados | 2 | A3, B1 |
| B3 | Lista de catálogo con filtros, búsqueda y columnas de stock | 2 | B2 |
| B4 | Detalle de tablero: stock por almacén + historial | 1 | B3 |
| B5 | Badge `otro almacén` y bloqueo de operaciones | 1 | B3 |

### Épica C — Movimientos
| ID | Historia | SP | Depende de |
|---|---|---|---|
| C1 | RPC `registrar_movimiento` transaccional (entrada/salida/ajuste) | 2 | A4 |
| C2 | UI registrar entrada | 1 | C1, B3 |
| C3 | UI registrar salida con validación de stock y almacén | 2 | C1, B5 |
| C4 | UI ajuste de inventario (solo admin, motivo obligatorio) | 1 | C1, A6 |
| C5 | Historial de movimientos con filtros (tablero, almacén, tipo, fecha) | 1 | C1 |

### Épica D — Traslados
| ID | Historia | SP | Depende de |
|---|---|---|---|
| D1 | RPC `registrar_traslado` (2 movimientos en una transacción) | 1 | C1 |
| D2 | UI de traslado entre almacenes (solo admin) | 1 | D1, A6 |

### Épica E — Dashboard, alertas y cierre
| ID | Historia | SP | Depende de |
|---|---|---|---|
| E1 | Dashboard: totales, stock bajo, últimos movimientos | 1 | C1, C5 |
| E2 | Vista de alertas de stock bajo (`cantidad <= stock_minimo`) | 1 | E1 |
| E3 | Export CSV del catálogo (opcional) | 1 | B3 |
| E4 | QA de flujos completos con ambos roles + carga de catálogo real | 2 | Todo |
| E5 | Deploy final, backups y documentación de operación | 1 | E4 |

**Total: 33 SP.**

---

## 4. Plan de sprints

### Sprint 1 — Fundaciones (9 SP)

> **Sprint Goal:** tener la base desplegada, con base de datos, seguridad por roles y login funcionando.

| Orden | ID | Historia | SP |
|---|---|---|---|
| 1 | A1 | Repo + deploy inicial | 1 |
| 2 | A2 | Supabase + envs | 1 |
| 3 | A3 | Migraciones SQL | 3 |
| 4 | A4 | RLS + `es_admin()` | 2 |
| 5 | A6 | Auth + roles + middleware | 2 |

- **Entregable/demo:** login funcionando en Vercel; admin y almacenero ven cosas distintas; tablas creadas en Supabase.
- **Nota de capacidad:** 9 SP vs. 8 de capacidad. El buffer cubre la diferencia; si se complica la RLS, mover A6 al inicio del Sprint 2.
- **Checklist de arranque:** definir nombres de almacenes, crear usuarios de prueba (1 admin, 2 almaceneros), fijar convención de SKU.

---

### Sprint 2 — Catálogo (8 SP)

> **Sprint Goal:** que el admin pueda cargar todo el catálogo y el almacenero pueda consultarlo con stock por almacén.

| Orden | ID | Historia | SP |
|---|---|---|---|
| 1 | A5 | Seed de catálogos base | 1 |
| 2 | A7 | Gestión de usuarios (admin) | 1 |
| 3 | B1 | CRUD catálogos auxiliares | 1 |
| 4 | B2 | CRUD tableros + SKU | 2 |
| 5 | B3 | Lista con filtros y stock | 2 |
| 6 | B5 | Badge `otro almacén` | 1 |

- **Entregable/demo:** admin crea tableros y aparecen en el catálogo con stock 0 en ambos almacenes; el almacenero ve el otro almacén marcado.
- **Validación:** sesión con el admin para confirmar atributos y filtros reales.

---

### Sprint 3 — Operación de stock (8 SP)

> **Sprint Goal:** registrar entradas, salidas y ajustes reales con auditoría y validación de stock.

| Orden | ID | Historia | SP |
|---|---|---|---|
| 1 | C1 | RPC `registrar_movimiento` | 2 |
| 2 | C2 | UI entrada | 1 |
| 3 | C3 | UI salida (con bloqueo de otro almacén) | 2 |
| 4 | C4 | UI ajuste (admin) | 1 |
| 5 | C5 | Historial de movimientos | 1 |
| 6 | B4 | Detalle de tablero + historial | 1 |

- **Entregable/demo:** el almacenero registra una entrada y una salida; el sistema bloquea salidas sin stock; el admin ajusta con motivo; todo queda en historial.
- **Validación:** un almacenero prueba el flujo real de mostrador/almacén.

---

### Sprint 4 — Traslados, dashboard y cierre (8 SP)

> **Sprint Goal:** mover stock entre almacenes, visualizar el estado global y dejar el sistema listo para operar.

| Orden | ID | Historia | SP |
|---|---|---|---|
| 1 | D1 | RPC `registrar_traslado` | 1 |
| 2 | D2 | UI de traslado (admin) | 1 |
| 3 | E1 | Dashboard | 1 |
| 4 | E2 | Alertas de stock bajo | 1 |
| 5 | E3 | Export CSV (opcional) | 1 |
| 6 | E4 | QA de flujos + catálogo real | 2 |
| 7 | E5 | Deploy final + documentación | 1 |

- **Entregable/demo:** traslado entre almacenes sin perder stock; dashboard con totales y alertas; sistema desplegado con datos reales.
- **Cierre:** checklist de aceptación de `PLAN.md` sección 13, completo.

---

## 5. Mapa de dependencias

```
A1 → A2 → A3 → A4 → A6 → A7
              │     │
              │     └──────────────┐
              ├→ A5                │
              │                    ▼
              └→ B1 → B2 → B3 → B4/B5 → C2/C3
                              │
                              ▼
                             C1 ← A4
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
             C4              C5              D1 → D2
                              │
                              ▼
                         E1 → E2 → E4 → E5
```

**Ruta crítica:** `A2 → A3 → A4 → A6 → B2 → C1 → C3 → D1 → D2 → E4 → E5`.

Cualquier retraso en `A3` (migraciones) o `A4` (RLS) corre **todo** el plan.

---

## 6. Riesgos y mitigaciones

| # | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| 1 | Curva de aprendizaje de Supabase/RLS | Media | Alto | Timebox de 1 día; probar policies con 2 usuarios desde el inicio; fallback a FastAPI + Postgres |
| 2 | Condiciones de carrera en stock | Media | Alto | RPC con `FOR UPDATE` + constraint `cantidad >= 0` |
| 3 | Exponer `service_role` en el cliente | Baja | Crítico | Solo en server actions/route handlers; revisar `.env` antes de cada deploy |
| 4 | RLS mal configurada deja pasar escrituras | Media | Alto | Probar con almacenero intentando operar otro almacén; tests manuales por sprint |
| 5 | Carga del catálogo real es más compleja de lo esperado | Media | Medio | Plantilla CSV + validación; cargar por lotes |
| 6 | Scope creep (precios, cortes, retazos) | Alta | Medio | Lista de "fuera de alcance" visible; ideas nuevas → backlog post-MVP |
| 7 | Bus factor = 1 (solo tú) | Alta | Medio | Commits pequeños, README con decisiones, migraciones versionadas |
| 8 | Sobre-estimación de capacidad | Media | Medio | Buffer 20 %; recalcular velocity al final del Sprint 1 |
| 9 | El almacén no adopta el sistema | Media | Alto | Involucrar al personal desde Sprint 3; flujos de ≤ 15 segundos |

---

## 7. Métricas y cadencia

### Métricas de sprint
- **Sprint Goal cumplido:** sí/no.
- **Velocity real:** SP completados vs. comprometidos.
- **Bugs abiertos al cierre:** 0 críticos.
- **Deploy del viernes:** URL funcionando.

### Métricas de producto (post-MVP)
- **Precisión de stock:** 0 descuadres en conteo físico vs. sistema.
- **Tiempo de registrar movimiento:** < 15 segundos.
- **Movimientos sin usuario/fecha:** 0 (auditoría completa).
- **Tableros bajo mínimo detectados a tiempo:** > 90 %.

### Cadencia semanal
| Día | Actividad |
|---|---|
| Lunes | Sprint planning (30 min), arranque de historias |
| Miércoles | Checkpoint (15 min), ajustar alcance si hay bloqueo |
| Viernes | Demo + deploy + retrospectiva (30 min) |

---

## 8. Escalado según dedicación

| Dedicación | SP/sprint | Sprints | Duración |
|---|---|---|---|
| 10 h/semana | ~4 | 6–7 | ~7 semanas |
| **20 h/semana (asumido)** | **~8** | **4** | **~4 semanas** |
| 40 h/semana (full-time) | ~16 | 2 | ~2 semanas |

> La estimación de 33 SP no cambia; solo cambia cuánto entra por sprint. Si el Sprint 1 cierra con menos de 6 SP completados, recalcular velocity y estirar a 5 sprints.

---

## 9. Qué NO se negocia

- Seguridad (RLS + roles) antes de exponer datos reales.
- Toda escritura de stock vía RPC con auditoría.
- Nada de precios, cortes ni retazos en el MVP.
- Deploy semanal: si no está desplegado, no está terminado.

---

## 10. Próximo paso inmediato

1. Confirmar dedicación real (¿20 h/semana o full-time?) para fijar la velocity.
2. Crear el repo y el proyecto Supabase (A1 + A2).
3. Escribir las migraciones (A3) antes de tocar la UI.
