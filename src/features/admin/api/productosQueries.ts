import { verificarAdministrador, obtenerTenantIdAdmin } from '@/src/lib/auth/admin';
import { formatearCodigoBuscable } from '@/src/lib/productos/codigoProducto';
import type { Database } from '@/src/types/supabase';

export const DISPONIBILIDAD_PRODUCTO = {
    TODOS: 'todos',
    DISPONIBLE: 'disponible',
    BAJO: 'bajo',
    AGOTADO: 'agotado',
} as const;

export const ESTADO_CODIGO_PRODUCTO = {
    TODOS: 'todos',
    CON_CODIGO: 'con_codigo',
    SIN_CODIGO: 'sin_codigo',
} as const;

export const ORDEN_PRODUCTOS = {
    RECIENTES: 'recientes',
    ANTIGUOS: 'antiguos',
    PRECIO_ASC: 'precio_asc',
    PRECIO_DESC: 'precio_desc',
    STOCK_ASC: 'stock_asc',
    STOCK_DESC: 'stock_desc',
} as const;

export type DisponibilidadProducto = typeof DISPONIBILIDAD_PRODUCTO[keyof typeof DISPONIBILIDAD_PRODUCTO];
export type EstadoCodigoProducto = typeof ESTADO_CODIGO_PRODUCTO[keyof typeof ESTADO_CODIGO_PRODUCTO];
export type OrdenProductos = typeof ORDEN_PRODUCTOS[keyof typeof ORDEN_PRODUCTOS];

type CategoriaResumen = Pick<
    Database['public']['Tables']['categorias']['Row'],
    'id' | 'nombre' | 'slug'
>;

export type ProductoAdmin = Database['public']['Tables']['productos']['Row'] & {
    categorias: CategoriaResumen | null;
};

export interface FiltrosProductosAdmin {
    readonly categoria: string;
    readonly codigo: EstadoCodigoProducto;
    readonly disponibilidad: DisponibilidadProducto;
    readonly orden: OrdenProductos;
    readonly q: string;
}

export interface ResultadoProductosAdmin {
    readonly categorias: ReadonlyArray<CategoriaResumen>;
    readonly filtros: FiltrosProductosAdmin;
    readonly productos: ReadonlyArray<ProductoAdmin>;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DISPONIBILIDADES = new Set<string>(Object.values(DISPONIBILIDAD_PRODUCTO));
const ESTADOS_CODIGO = new Set<string>(Object.values(ESTADO_CODIGO_PRODUCTO));
const ORDENES = new Set<string>(Object.values(ORDEN_PRODUCTOS));

function primerParametro(valor: string | string[] | undefined): string {
    return Array.isArray(valor) ? valor[0] ?? '' : valor ?? '';
}

export function sanitizarBusquedaProductosAdmin(valor: string): string {
    return valor
        .normalize('NFKC')
        .trim()
        .slice(0, 80)
        .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function normalizarFiltrosProductosAdmin(parametros: Record<string, string | string[] | undefined>): FiltrosProductosAdmin {
    const disponibilidad = primerParametro(parametros.disponibilidad);
    const codigo = primerParametro(parametros.codigo);
    const orden = primerParametro(parametros.orden);
    const categoria = primerParametro(parametros.categoria);

    return {
        q: primerParametro(parametros.q).normalize('NFKC').trim().slice(0, 80),
        categoria: UUID_PATTERN.test(categoria) ? categoria : '',
        disponibilidad: DISPONIBILIDADES.has(disponibilidad)
            ? disponibilidad as DisponibilidadProducto
            : DISPONIBILIDAD_PRODUCTO.TODOS,
        codigo: ESTADOS_CODIGO.has(codigo)
            ? codigo as EstadoCodigoProducto
            : ESTADO_CODIGO_PRODUCTO.TODOS,
        orden: ORDENES.has(orden) ? orden as OrdenProductos : ORDEN_PRODUCTOS.RECIENTES,
    };
}

export async function listarProductosAdmin(
    parametros: Record<string, string | string[] | undefined>,
): Promise<ResultadoProductosAdmin> {
    const filtros = normalizarFiltrosProductosAdmin(parametros);
    const supabase = await verificarAdministrador('gestionar productos');
    const tenantId = await obtenerTenantIdAdmin();

    const { data: categorias, error: errorCategorias } = await supabase
        .from('categorias')
        .select('id, nombre, slug')
        .eq('tenant_id', tenantId)
        .order('nombre');

    if (errorCategorias) {
        throw new Error('No se pudieron cargar las categorías del inventario.');
    }

    let query = supabase
        .from('productos')
        .select('*, categorias:categorias(id,nombre,slug)')
        .eq('tenant_id', tenantId);

    if (filtros.q) {
        const codigo = formatearCodigoBuscable(filtros.q).replace(/[^A-Z0-9-]/g, '');
        const texto = sanitizarBusquedaProductosAdmin(filtros.q);
        const condiciones = [
            ...(codigo ? [`codigo_corto.eq.${codigo}`] : []),
            ...(texto ? [`nombre.ilike.%${texto}%`] : []),
        ];
        if (condiciones.length > 0) {
            query = query.or(condiciones.join(','));
        }
    }

    if (filtros.categoria) {
        query = query.eq('categoria_id', filtros.categoria);
    }

    switch (filtros.disponibilidad) {
        case DISPONIBILIDAD_PRODUCTO.DISPONIBLE:
            query = query.gt('stock', 0);
            break;
        case DISPONIBILIDAD_PRODUCTO.BAJO:
            query = query.gt('stock', 0).lte('stock', 5);
            break;
        case DISPONIBILIDAD_PRODUCTO.AGOTADO:
            query = query.eq('stock', 0);
            break;
    }

    if (filtros.codigo === ESTADO_CODIGO_PRODUCTO.CON_CODIGO) {
        query = query.not('codigo_corto', 'is', null);
    } else if (filtros.codigo === ESTADO_CODIGO_PRODUCTO.SIN_CODIGO) {
        query = query.is('codigo_corto', null);
    }

    switch (filtros.orden) {
        case ORDEN_PRODUCTOS.ANTIGUOS:
            query = query.order('created_at', { ascending: true }).order('id', { ascending: true });
            break;
        case ORDEN_PRODUCTOS.PRECIO_ASC:
            query = query.order('precio', { ascending: true }).order('id', { ascending: true });
            break;
        case ORDEN_PRODUCTOS.PRECIO_DESC:
            query = query.order('precio', { ascending: false }).order('id', { ascending: true });
            break;
        case ORDEN_PRODUCTOS.STOCK_ASC:
            query = query.order('stock', { ascending: true }).order('id', { ascending: true });
            break;
        case ORDEN_PRODUCTOS.STOCK_DESC:
            query = query.order('stock', { ascending: false }).order('id', { ascending: true });
            break;
        case ORDEN_PRODUCTOS.RECIENTES:
        default:
            query = query.order('created_at', { ascending: false }).order('id', { ascending: false });
    }

    const { data: productos, error: errorProductos } = await query;
    if (errorProductos) {
        throw new Error('No se pudieron cargar los productos filtrados.');
    }

    return {
        categorias: categorias ?? [],
        filtros,
        productos: (productos ?? []) as ProductoAdmin[],
    };
}
