import { createSupabasePublicClient } from '@/src/lib/supabase/server';
import { formatearCodigoBuscable } from '@/src/lib/productos/codigoProducto';
import type { Database } from '@/src/types/supabase';

type CategoriaResumen = Pick<
    Database['public']['Tables']['categorias']['Row'],
    'id' | 'nombre' | 'slug'
>;

export type ProductoResultadoBusqueda = Database['public']['Tables']['productos']['Row'] & {
    categorias: CategoriaResumen | null;
};

export interface ResultadoBusquedaProductos {
    readonly coincidenciaCodigo: ProductoResultadoBusqueda | null;
    readonly resultados: ReadonlyArray<ProductoResultadoBusqueda>;
    readonly termino: string;
}

const LIMITE_TERMINO = 80;
const LIMITE_RESULTADOS = 24;
const SELECCION_PRODUCTO = '*, categorias:categorias(id,nombre,slug)';

export function normalizarTerminoBusqueda(valor: string): string {
    return valor.normalize('NFKC').trim().slice(0, LIMITE_TERMINO);
}

export function escaparPatronIlike(valor: string): string {
    return valor.replace(/[\\%_]/g, (caracter) => `\\${caracter}`);
}

export function ordenarResultadosPorRelevancia(
    productos: ReadonlyArray<ProductoResultadoBusqueda>,
    termino: string,
): ProductoResultadoBusqueda[] {
    const terminoNormalizado = termino.toLocaleLowerCase('es');

    const obtenerPuntaje = (producto: ProductoResultadoBusqueda) => {
        const nombre = producto.nombre.toLocaleLowerCase('es');
        const descripcion = producto.descripcion?.toLocaleLowerCase('es') ?? '';
        if (nombre === terminoNormalizado) return 0;
        if (nombre.startsWith(terminoNormalizado)) return 1;
        if (nombre.includes(terminoNormalizado)) return 2;
        if (descripcion.includes(terminoNormalizado)) return 3;
        return 4;
    };

    return [...productos].sort((a, b) => {
        const diferenciaPuntaje = obtenerPuntaje(a) - obtenerPuntaje(b);
        if (diferenciaPuntaje !== 0) return diferenciaPuntaje;
        return b.created_at.localeCompare(a.created_at);
    });
}

export async function buscarProductos(entrada: string): Promise<ResultadoBusquedaProductos> {
    const termino = normalizarTerminoBusqueda(entrada);
    if (!termino) {
        return { coincidenciaCodigo: null, resultados: [], termino };
    }

    const supabase = createSupabasePublicClient();
    const codigo = formatearCodigoBuscable(termino);
    const { data: coincidenciaCodigo, error: errorCodigo } = await supabase
        .from('productos')
        .select(SELECCION_PRODUCTO)
        .eq('codigo_corto', codigo)
        .maybeSingle();

    if (errorCodigo) {
        throw new Error('No se pudo consultar el código del producto.');
    }

    if (coincidenciaCodigo) {
        return {
            coincidenciaCodigo: coincidenciaCodigo as ProductoResultadoBusqueda,
            resultados: [],
            termino,
        };
    }

    const patron = `%${escaparPatronIlike(termino)}%`;
    const [resultadoNombre, resultadoDescripcion] = await Promise.all([
        supabase
            .from('productos')
            .select(SELECCION_PRODUCTO)
            .ilike('nombre', patron)
            .order('created_at', { ascending: false })
            .limit(LIMITE_RESULTADOS),
        supabase
            .from('productos')
            .select(SELECCION_PRODUCTO)
            .ilike('descripcion', patron)
            .order('created_at', { ascending: false })
            .limit(LIMITE_RESULTADOS),
    ]);

    if (resultadoNombre.error || resultadoDescripcion.error) {
        throw new Error('No se pudo completar la búsqueda de productos.');
    }

    const productosUnicos = new Map<string, ProductoResultadoBusqueda>();
    for (const producto of [...(resultadoNombre.data ?? []), ...(resultadoDescripcion.data ?? [])]) {
        productosUnicos.set(producto.id, producto as ProductoResultadoBusqueda);
    }

    return {
        coincidenciaCodigo: null,
        resultados: ordenarResultadosPorRelevancia([...productosUnicos.values()], termino)
            .slice(0, LIMITE_RESULTADOS),
        termino,
    };
}
