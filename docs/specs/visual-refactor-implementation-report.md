---
status: complete
feature: visual-system-and-operational-ux
sprint: post-8.1
tier_required: ambos
updated: 2026-12-06
---

# Informe de implementación: sistema visual y UX operativa

## Resumen

El plan visual basado en `.modeloweb` se completó en los lotes V1-V9. Durante la validación aparecieron fricciones funcionales reales que se incorporaron únicamente después de aprobación explícita. El resultado incluye el nuevo sistema visual, mejoras operativas de pedidos/productos/clientes, códigos públicos automáticos, búsqueda unificada y filtros administrativos.

Planes de origen:
- `.kilo/plans/1793840154739-visual-system-refactor.md`
- `.kilo/plans/product-code-search-admin-filters.md`

## Estado del plan visual original

### Completado
- Tokens semánticos claro/oscuro en `app/globals.css`.
- Montserrat como fuente de interfaz y cifras tabulares.
- Josefin Sans para logotipo y encabezados.
- Shell público y administrativo responsive.
- Catálogo administrativo, storefront, pedidos, detalle, CRM y configuración.
- Normalización V9-A a V9-F: carrito, producto, favoritos, búsqueda, seguimiento, login, legales, estados globales y formularios administrativos.
- Humo Playwright local aislado de las pruebas con escritura.
- Guard que impide ejecutar E2E contra un proyecto Supabase inesperado.

### Decisión tipográfica ajustada
Josefin Sans no ofreció cifras tabulares reales en navegador. Los precios destacados quedaron en Montserrat tabular; Josefin se conserva en títulos y logotipo.

## Ampliaciones funcionales aprobadas

Estas tareas excedieron el alcance estrictamente visual del plan original, pero fueron autorizadas e implementadas como lotes separados.

### Catálogo y navegación
- `/catalogo` pasó a ser un directorio de categorías, evitando duplicar el inicio.
- Las tarjetas de categoría reutilizan imágenes representativas de productos.
- Compartir producto se redujo a WhatsApp y Web Share, agrupados sobre la imagen.
- El código público se muestra una sola vez debajo de la imagen, con acción de copia.

### Productos e inventario
- Stock editable por variante/talle.
- Conservación de IDs de variantes referenciadas por pedidos históricos.
- Talles retirados quedan con stock cero en lugar de eliminarse.
- Categorías administrativas cargadas desde la BD; se eliminaron listas hardcodeadas.
- Eliminación de productos con historial devuelve un mensaje controlado en vez de romper la FK.
- Formulario de alta genera un código público automáticamente.
- Edición conserva el código y lo muestra como solo lectura.

### Pedidos
- Actualización manual sin F5.
- Recientes primero y orden por fecha/total.
- Acciones de avance de estado desde la tabla.
- Confirmación de acreditación mantiene la RPC transaccional.
- Errores de stock se presentan con mensajes seguros y comprensibles.
- Filtros avanzados por cliente/teléfono/orden, fechas, comprobante y método de envío.
- Estado completo de filtros preservado al entrar y volver del detalle.

### Clientes
- Filtros por nombre/teléfono/email, bloqueo, segmento y orden.
- Búsqueda tolerante a mayúsculas, formato telefónico y tildes.
- Estado persistido en URL y filtros activos removibles individualmente.

### Código público y búsqueda
- Formato automático global `AA-999`, sin dependencia de categoría o tenant.
- Prefijos pronunciables y sufijo con dígitos no ambiguos `234679`.
- Generación segura en servidor y hasta 10 reintentos ante colisión `23505`.
- Los códigos existentes se preservan; el producto legacy sin código no se modifica.
- Búsqueda exacta tolerante a `#`, mayúsculas, espacios y guiones.
- Búsqueda generalista por nombre y descripción.
- Compatibilidad temporal con enlaces `/buscar?codigo=`.

### Configuración de staging resuelta manualmente
- Bucket e imágenes migrados al proyecto staging.
- URLs de productos actualizadas al proyecto staging.
- Política `INSERT` de Storage creada para usuarios autenticados en el bucket `productos`.
- WhatsApp del tenant actualizado al número vigente.

## Validaciones ejecutadas

### Automáticas
- TypeScript: aprobado.
- ESLint: aprobado; permanece el aviso de configuración obsoleta de `.eslintignore`.
- Vitest: 98/98 pruebas aprobadas en el cierre de filtros.
- Build de Next.js: aprobado.
- `git diff --check`: aprobado.
- Humo público Playwright: aprobado después de corregir landmarks y semántica del drawer.
- Matriz pública: 390, 768 y 1440 px, claro/oscuro, sin overflow global, imágenes rotas ni errores de página en las rutas relevadas.
- Axe: sin violaciones en el cierre público relevado.

### Manuales confirmadas por el usuario
- Alta de producto, subida a Storage y aparición en catálogo/detalle.
- Edición de stock por variante y consistencia entre tarjeta y detalle.
- Límite de compra por stock.
- Rechazo de acreditación cuando no existe stock suficiente.
- Confirmación de pedidos y persistencia de comprobantes.
- Cambios de estado y orden/filtros de pedidos.
- Guardado de configuración bancaria.
- Categorías y filtros administrativos.
- Código público automático, copia y búsqueda normalizada/generalista.
- Eliminación individual de filtros activos de pedidos.

## Deudas técnicas conocidas

### Clasificación por origen

| Deuda | Origen | Evidencia | Prioridad |
| --- | --- | --- | --- |
| Producto y variantes no se guardan en una única transacción | Preexistente | `master` ya guardaba la cabecera y reemplazaba variantes en consultas separadas. La rama conservó el modelo y corrigió la ruptura de FKs históricas. | Alta |
| Política Storage `INSERT` para cualquier `authenticated` | Mixta | La política amplia ya existía en el proyecto original; se recreó manualmente en staging durante esta rama para habilitar uploads. | Alta antes de multiusuario |
| Motivo de cancelación no persistido | Preexistente | La acción y el trigger son anteriores al punto de bifurcación. La acción valida `notas`, pero actualiza solo `estado`. | Media |
| Suite E2E mutante H2 incompleta | Introducida por esta rama | La rama creó el guard/config de staging, pero dejó un bloqueo explícito y el checkout mutante en `skip`. | Media |
| CSP bloquea recursos de Vercel Preview/Pusher y workers auxiliares | Preexistente | `master` ya restringía `font-src`, `connect-src` y no declaraba `worker-src`. La rama solo sustituyó el host Supabase de imágenes/conexiones. | Baja para producción; media para Preview/compresión |
| `/admin/productos` es placeholder mientras el inventario vive en `/admin` | Preexistente | El placeholder existe en `master`; la rama lo mantuvo por decisión explícita de alcance. | Baja |
| Producto legacy sin `codigo_corto` | Mixta | El dato sin código ya existía. La rama añadió generación automática para altas nuevas y decidió no ejecutar backfill. | Baja |
| Storefront público sin resolución explícita de tenant | Mixta | El catálogo público ya dependía de RLS para tenants activos. La rama añadió búsqueda textual reutilizando el mismo supuesto single-storefront. | Alta antes de habilitar múltiples storefronts |

### Alcance, efecto y resolución sugerida

#### 1. Atomicidad producto/variantes
- **Alcance:** alta y edición administrativa de productos.
- **Efecto actual:** si la cabecera se guarda y una variante falla después, puede quedar un estado parcial. La rama redujo el riesgo de integridad referencial al conservar IDs históricos, pero no creó una transacción.
- **Riesgo:** inconsistencia de stock, talles o datos visibles; no es una fuga entre tenants.
- **Resolución sugerida:** RPC PostgreSQL transaccional `guardar_producto_con_variantes`, con validación de admin/tenant, bloqueo de la fila en edición, upsert de variantes y stock cero para talles retirados. Usar `SECURITY INVOKER` cuando sea posible; si requiere `SECURITY DEFINER`, ubicarla fuera de esquemas expuestos, fijar `search_path`, comprobar `auth.uid()` y restringir `EXECUTE`.
- **Gate:** migración completa mostrada y aprobación explícita antes de ejecutar; pruebas de rollback ante fallo intermedio y concurrencia.

#### 2. Política de Storage demasiado amplia
- **Alcance:** bucket público `productos`, actualmente escritura desde cuentas autenticadas.
- **Efecto actual:** cualquier cuenta autenticada podría intentar subir objetos, aunque la aplicación solo exponga cuentas controladas.
- **Riesgo:** consumo de cuota, contenido no autorizado y dificultad para atribuir objetos. El riesgo actual es bajo en staging controlado y alto al introducir clientes o roles adicionales.
- **Resolución sugerida inmediata:** restringir `INSERT`, `UPDATE` y `DELETE` a administradores/webmaster y al bucket `productos`.
- **Resolución multi-tenant recomendada:** prefijar objetos por `tenant_id` y validar la primera carpeta contra el tenant del administrador. Migrar rutas existentes antes de imponer esa condición.
- **Gate:** inspeccionar policies reales, presentar SQL granular completo y probar upload/reemplazo/borrado con admin y rechazo con usuario autenticado no admin.

#### 3. Motivo de cancelación no persistido
- **Alcance:** cancelación administrativa de pedidos e historial de estados.
- **Efecto actual:** el pedido se cancela y el trigger registra la transición, pero el motivo capturado por la UI no llega a `pedidos_historial.notas`.
- **Riesgo:** pérdida de contexto operativo y auditoría incompleta; no afecta el cambio de estado.
- **Resolución sugerida:** RPC transaccional para cambio de estado que reciba `pedido_id`, estado y notas, valide tenant/transición y ejecute `set_config('app.pedido_notas', ..., true)` antes del `UPDATE` que dispara el historial.
- **No hacer:** insertar el historial manualmente desde la aplicación porque duplicaría la responsabilidad del trigger.

#### 4. H2 E2E mutante incompleto
- **Alcance:** prevención automática de regresiones en alta/edición/eliminación de productos y checkout.
- **Efecto actual:** el humo público está cubierto, pero CRUD y creación de pedidos dependen de validación manual.
- **Riesgo:** regresiones funcionales pueden llegar a Preview sin detección automática. No afecta el runtime de producción.
- **Resolución sugerida:** completar fixture admin, asset sintético, descubrimiento de producto real, cleanup autenticado de Storage y registros únicos por corrida. Retirar el `throw` de `playwright.staging.config.ts` solo cuando cleanup y guard estén probados.
- **Gate:** `E2E_EXPECTED_SUPABASE_PROJECT_REF`, `E2E_ALLOW_WRITES=true`, worker único, sin retries y reporte explícito de residuos.

#### 5. Compatibilidad CSP con Preview y worker de compresión
- **Alcance:** toolbar/feedback de Vercel Preview y worker `blob:` usado por compresión de imágenes.
- **Efecto actual:** consola ruidosa y herramientas Preview parcialmente bloqueadas; la carga de producto funcionó manualmente, pero el worker puede degradar a otro camino o fallar según navegador.
- **Riesgo:** bajo para el ecommerce publicado; medio para diagnóstico y procesamiento de imágenes en navegadores específicos.
- **Resolución sugerida:** separar CSP de producción y Preview mediante `VERCEL_ENV`; permitir recursos de Vercel/Pusher solo en Preview. Evaluar `worker-src 'self' blob:` únicamente para el worker requerido y mantener `object-src 'none'`.
- **No hacer:** ampliar globalmente `connect-src`, `font-src` o `script-src` solo para eliminar avisos de consola.

#### 6. Ruta administrativa duplicada/placeholder
- **Alcance:** arquitectura de información del panel.
- **Efecto actual:** `/admin` contiene el inventario real y `/admin/productos` muestra un placeholder, lo que puede confundir enlaces o usuarios.
- **Riesgo:** UX y mantenimiento; no afecta datos.
- **Resolución sugerida:** elegir una ruta canónica. Opción mínima: redirigir `/admin/productos` a `/admin` y actualizar navegación. Opción estructural: mover inventario a `/admin/productos` y dejar redirect permanente desde `/admin` si el dashboard futuro ocupará la raíz.

#### 7. Producto legacy sin código
- **Alcance:** un registro previo a la generación automática.
- **Efecto actual:** no muestra código, no puede buscarse por código y sus publicaciones omiten esa instrucción. Nombre y descripción siguen funcionando.
- **Riesgo:** bajo y localizado.
- **Resolución sugerida:** mantener la decisión actual mientras el producto no sea relevante. Si vuelve a publicarse, generar un código desde una acción administrativa explícita; no hacer backfill automático durante lecturas.

#### 8. Resolución de tenant en storefront público
- **Alcance:** catálogo y búsqueda pública cuando existan múltiples tenants/storefronts activos.
- **Efecto actual:** en el entorno single-tenant no hay colisión visible. Con múltiples tenants, una policy que permita todos los tenants activos podría mezclar resultados textuales o catálogos.
- **Riesgo:** alto antes de habilitar dominios/subdominios para varios tenants; posible exposición cruzada de catálogo público.
- **Resolución sugerida:** completar la resolución de tenant por hostname/subdominio, propagar `tenant_id` a todas las queries públicas y ajustar RLS/RPCs para ese tenant. El código público puede seguir siendo global, pero la búsqueda textual debe quedar acotada al storefront resuelto.
- **Dependencia:** alinearlo con Sprint 12 (dominio propio y middleware multi-tenant), no parchearlo con un tenant hardcodeado.

### Orden recomendado de resolución
1. Antes de múltiples usuarios: política Storage administrativa.
2. Antes de múltiples storefronts: resolución explícita de tenant público.
3. Próximo sprint técnico: atomicidad producto/variantes.
4. Calidad continua: completar H2 E2E mutante.
5. Operación: persistir motivo de cancelación.
6. Mantenimiento/UX: ruta `/admin/productos`, CSP Preview y producto legacy.

## Exclusiones conservadas
- No se cambiaron UUIDs ni rutas `/producto/[id]`.
- No se implementaron pagos automáticos, OAuth financiero ni webhooks de conciliación.
- No se añadió paginación, búsqueda full-text avanzada ni índices trigram.
- No se implementaron roles cajero/depósito.
- No se hizo merge como parte de estos lotes.

## Conclusión de priorización
- En el contexto actual single-tenant y con cuentas controladas, el siguiente bloque técnico puede ser atomicidad producto/variantes y H2 E2E.
- Storage administrativo se vuelve gate obligatorio antes de habilitar usuarios autenticados no administradores.
- Resolución pública de tenant se vuelve gate obligatorio antes de múltiples storefronts o dominios.
- Persistencia del motivo, ruta placeholder y CSP Preview pueden resolverse como mantenimiento incremental.
- Pagos y conciliación permanecen en el Sprint 10 y no deben mezclarse con estas deudas.
