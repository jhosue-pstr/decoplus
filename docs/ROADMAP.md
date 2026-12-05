# Decoplus — Outcome Roadmap 2027

Roadmap orientado a **resultados** (no a features) para el sistema de inventario de tableros de melamina de Decoplus.

> **Año asumido:** 2027 (Q1 empieza en enero). Hoy es diciembre 2026, así que Q1 arranca con el MVP.
> Cada trimestre es una **ventana flexible**, no una fecha exacta. Se re-prioriza al cierre de cada uno con datos reales.

---

## 1. Contexto estratégico

**Producto:** sistema interno de inventario de tableros completos, con 2 almacenes y 2 roles (admin / almacén).

**North Star Metric:**
> **Precisión de stock** = (conteo físico vs. sistema) → objetivo **≥ 98 %**.

**Métricas de soporte:**

| Métrica | Baseline (hoy) | Meta Q4 |
|---|---|---|
| Precisión de stock | Desconocida (Excel/cuaderno) | ≥ 98 % |
| Movimientos registrados con auditoría | ~0 % | 100 % |
| Tiempo de registrar un movimiento | Minutos / informal | < 15 s |
| Quiebres de stock (colores clave) | Sin medición | −70 % |
| Capital inmovilizado en colores muertos | Sin medición | −30 % |
| Tiempo de onboarding de personal nuevo | Depende de una persona | < 1 día |

**Supuestos clave sobre el cliente:**
- El personal de almacén **no es técnico**: la UI debe ser obvia y rápida.
- La operación ocurre en **mostrador/almacén**, muchas veces de pie y con prisa.
- Hoy el inventario vive en **Excel y/o cuaderno**, con descuadres frecuentes.
- Los **precios no son parte del MVP**, pero serán necesarios para decisiones de compra.
- Decoplus planea crecer, pero **no de inmediato**: el modelo debe soportar más almacenes sin rehacerlo.

---

## 2. Resumen visual

| Trimestre | Tema | Outcome principal | Métrica clave | Release |
|---|---|---|---|---|
| **Q1 2027** | Confiabilidad | Inventario único, exacto y auditable | Precisión ≥ 98 % | Marzo 2027 |
| **Q2 2027** | Adopción | El sistema es la única fuente de verdad | 100 % movimientos registrados | Junio 2027 |
| **Q3 2027** | Eficiencia | Decisiones de compra basadas en datos | −20 % capital inmovilizado | Septiembre 2027 |
| **Q4 2027** | Escala | Preparado para crecer y anticipar demanda | −70 % quiebres | Diciembre 2027 |

---

## 3. Q1 2027 — Confiabilidad

**Tema:** dejar de adivinar cuántos tableros hay. Un inventario único, exacto y con historial.

### Outcomes

**O1.1 — Visibilidad inmediata**
> *Enable* al personal de almacén *to* saber el stock exacto por almacén en menos de 15 segundos *so that* se reduzcan los quiebres y el sobre-stock desde el primer día.

**O1.2 — Auditoría completa**
> *Enable* al admin *to* auditar cada movimiento de tablero con usuario y fecha *so that* los descuadres entre conteo físico y sistema tiendan a cero.

**O1.3 — Traslados sin pérdida**
> *Enable* al admin *to* mover stock entre almacenes sin perder unidades *so that* mejore la disponibilidad sin comprar de más.

**O1.4 — Operación segura**
> *Enable* a Decoplus *to* operar con permisos por rol y almacén *so that* nadie pueda alterar stock fuera de su responsabilidad.

### Iniciativas (outputs) → outcome

| Output | Outcome que sirve |
|---|---|
| Migraciones SQL + RLS + Auth | O1.2, O1.4 |
| Catálogo de tableros con filtros | O1.1 |
| Entradas / salidas / ajustes con RPC transaccional | O1.1, O1.2 |
| Traslados entre almacenes | O1.3 |
| Dashboard + alertas de stock bajo | O1.1 |

### Métricas de éxito del trimestre
- Precisión de stock **≥ 98 %** en el primer conteo físico post-lanzamiento.
- **100 %** de movimientos con usuario, fecha y stock resultante.
- **0** operaciones no autorizadas (probado con ambos roles).
- Tiempo de registro de movimiento **< 15 s**.
- **2** almacenes operando en el sistema.

### Secuencia y dependencias
`DB → RLS/Auth → Catálogo → Movimientos → Traslados → Dashboard`

La ruta crítica está en migraciones y RLS: si eso se retrasa, se retrasa todo el trimestre.

### Riesgos
- Curva de aprendizaje de Supabase/RLS → timebox + fallback a FastAPI.
- Carga del catálogo real → plantilla CSV y validación temprana.
- Baja adopción inicial → involucrar al almacén desde el Sprint 3.

---

## 4. Q2 2027 — Adopción

**Tema:** que el sistema deje de ser "la herramienta nueva" y pase a ser *el* sistema.

### Outcomes

**O2.1 — Fuente única de verdad**
> *Enable* a los operadores de almacén *to* abandonar el Excel/cuaderno por completo *so that* el sistema sea la única fuente de verdad del inventario.

**O2.2 — Reposición proactiva**
> *Enable* al admin *to* actuar sobre alertas de stock bajo antes de que se agote *so that* los quiebres de colores clave caigan 50 %.

**O2.3 — Onboarding sin dependencia**
> *Enable* a Decoplus *to* incorporar personal nuevo en menos de un día *so that* la operación no dependa de una sola persona.

### Iniciativas (outputs) → outcome

| Output | Outcome que sirve |
|---|---|
| Alertas configurables + vista de reposición | O2.2 |
| Import/Export CSV del catálogo | O2.1 |
| UI responsive (tablet en almacén) | O2.1 |
| Escaneo QR/código de tablero (opcional) | O2.1 |
| Guía de uso + capacitación al personal | O2.3 |
| Métricas de uso (movimientos/día por usuario) | O2.1 |

### Métricas de éxito del trimestre
- **100 %** de movimientos del día registrados en el sistema (vs. cuaderno).
- Quiebres de stock **−50 %** respecto a Q1.
- **≥ 90 %** de alertas de stock bajo atendidas en 24 h.
- Nuevo operador productivo en **< 1 día**.
- **≥ 1** conteo físico mensual sin descuadres.

### Dependencias
Requiere Q1 estable. Si el stock no es confiable, la adopción no ocurre.

### Riesgos
- Resistencia al cambio → capacitación y campeones internos.
- Alertas ruidosas → umbrales por color/rotación, no uno global.
- Duplicidad temporal Excel + sistema → fecha de corte clara.

---

## 5. Q3 2027 — Eficiencia

**Tema:** convertir el inventario en información para decidir compras y liberar capital.

### Outcomes

**O3.1 — Capital visible**
> *Enable* al admin *to* conocer el valor del inventario y su rotación *so that* el capital inmovilizado caiga 20 %.

**O3.2 — Compras con criterio**
> *Enable* al admin *to* decidir compras según rotación por marca/color *so that* el stock muerto caiga 30 %.

**O3.3 — Disponibilidad al vender**
> *Enable* al personal de venta *to* cotizar con disponibilidad real *so that* no se prometan tableros que no existen.

### Iniciativas (outputs) → outcome

| Output | Outcome que sirve |
|---|---|
| Precio por tablero y lista de precios | O3.1, O3.3 |
| Proveedores y órdenes de compra | O3.2 |
| Reporte de rotación por color/marca | O3.1, O3.2 |
| Reporte de stock muerto / inmovilizado | O3.2 |
| Reservas de stock para cotizaciones | O3.3 |

### Métricas de éxito del trimestre
- Capital inmovilizado **−20 %**.
- Stock muerto **−30 %**.
- Rotación visible por **100 %** de los colores.
- Cotizaciones con disponibilidad real: **≥ 95 %**.
- Compras basadas en reporte: **≥ 80 %** de las órdenes.

### Dependencias
Requiere Q2 con datos limpios y adopción completa. Sin historial confiable, los reportes mienten.

### Riesgos
- Scope creep hacia facturación/contabilidad → mantenerlo como "inventario + compras", no ERP.
- Datos sucios → reglas de cierre y validación.

---

## 6. Q4 2027 — Escala

**Tema:** anticipar la demanda y estar listo para crecer sin rehacer el sistema.

### Outcomes

**O4.1 — Demanda anticipada**
> *Enable* a Decoplus *to* pronosticar la demanda por color y marca *so that* los quiebres caigan 70 %.

**O4.2 — Crecimiento sin rework**
> *Enable* a Decoplus *to* sumar nuevas tiendas/almacenes sin rediseñar el sistema *so that* abrir una nueva ubicación tome menos de una semana.

**O4.3 — Autoservicio comercial**
> *Enable* a los clientes *to* consultar disponibilidad por WhatsApp/web *so that* el tiempo de respuesta comercial mejore.

### Iniciativas (outputs) → outcome

| Output | Outcome que sirve |
|---|---|
| Pronóstico simple (promedio móvil / estacionalidad) | O4.1 |
| Soporte multi-tienda y multi-almacén | O4.2 |
| API pública + webhooks | O4.3 |
| Bot de WhatsApp de consulta de stock | O4.3 |
| Dashboard ejecutivo con tendencias | O4.1, O4.2 |

### Métricas de éxito del trimestre
- Quiebres **−70 %** vs. Q1.
- Error de pronóstico **< 20 %** en colores de alta rotación.
- Nueva ubicación operativa en **< 1 semana**.
- Consultas de disponibilidad resueltas sin intervención humana: **≥ 60 %**.

### Dependencias
Requiere Q3 con precios y rotación. El pronóstico necesita historial de al menos 2 trimestres.

### Riesgos
- Pronóstico con pocos datos → empezar simple, no ML.
- Multi-tienda cambia permisos → diseñar almacén/tienda como dimensión, no hardcodear.
- API mal asegurada → RLS + tokens por integración.

---

## 7. Cómo leer este roadmap

1. **Los outcomes mandan.** Si una feature no mueve una métrica, no entra.
2. **Los outputs son medios, no fines.** Varias iniciativas pueden servir al mismo outcome; si una no funciona, se cambia sin tocar el outcome.
3. **Ventanas flexibles.** Los trimestres indican intención estratégica, no deadlines rígidos.
4. **Re-priorización trimestral.** Al cierre de cada Q se revisan métricas y se ajusta el siguiente.
5. **Un outcome a la vez por trimestre.** Evitar tres frentes abiertos con un solo desarrollador.

---

## 8. Alineación con la estrategia del negocio

| Objetivo del negocio | Cómo contribuye el roadmap |
|---|---|
| No perder ventas por falta de stock | Q1 visibilidad + Q2 alertas + Q4 pronóstico |
| No inmovilizar capital | Q3 valor, rotación y stock muerto |
| Operar con confianza | Q1 auditoría + Q2 adopción |
| Crecer sin caos | Q4 multi-tienda y autoservicio |
| Reducir dependencia de personas | Q2 onboarding + Q1 sistema único |

---

## 9. Supuestos que cambiarían el roadmap

| Si pasa esto… | Entonces… |
|---|---|
| Decoplus abre una 3.ª tienda antes de Q4 | Adelantar multi-tienda a Q3 |
| El personal no adopta el sistema en Q2 | Pausar Q3 y reforzar capacitación/UX |
| La dirección pide facturación | Evaluar integración con facturador externo, no construir ERP |
| El catálogo real es mucho más chico de lo esperado | Acortar Q1 y adelantar Q3 (precios/rotación) |
| Aparece un competidor con autoservicio | Adelantar el bot de WhatsApp |
| Solo hay un desarrollador y se enferma | Priorizar Q1–Q2; Q3–Q4 son opcionales |

---

## 10. Definición de éxito del año

> A diciembre 2027, Decoplus opera su inventario **sin Excel**, con **≥ 98 % de precisión**, **−70 % de quiebres** y capacidad de abrir una nueva ubicación en **menos de una semana**.
