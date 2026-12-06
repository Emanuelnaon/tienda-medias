import type { Database } from '@/src/types/supabase';

export const ESTADO_BLOQUEO_CLIENTE = {
    todos: 'todos',
    activos: 'activos',
    bloqueados: 'bloqueados',
} as const;

export const SEGMENTO_CLIENTE = {
    todos: 'todos',
    sin_pedidos: 'sin_pedidos',
    nuevo: 'nuevo',
    regular: 'regular',
    frecuente: 'frecuente',
} as const;

export const ORDEN_CLIENTES = {
    gasto_desc: 'gasto_desc',
    gasto_asc: 'gasto_asc',
    pedidos_desc: 'pedidos_desc',
    pedidos_asc: 'pedidos_asc',
    recientes: 'recientes',
    antiguos: 'antiguos',
} as const;

export type EstadoBloqueoCliente = typeof ESTADO_BLOQUEO_CLIENTE[keyof typeof ESTADO_BLOQUEO_CLIENTE];
export type SegmentoCliente = typeof SEGMENTO_CLIENTE[keyof typeof SEGMENTO_CLIENTE];
export type OrdenClientes = typeof ORDEN_CLIENTES[keyof typeof ORDEN_CLIENTES];

export interface FiltrosClientes {
    readonly q: string;
    readonly bloqueado: EstadoBloqueoCliente;
    readonly segmento: SegmentoCliente;
    readonly orden: OrdenClientes;
}

type ParametroBusqueda = string | string[] | undefined;
type ClienteBuscable = Pick<Database['public']['Tables']['clientes']['Row'], 'nombre_completo' | 'telefono' | 'email'>;

const MAX_LONGITUD_BUSQUEDA = 80;

function primerValor(valor: ParametroBusqueda): string {
    return Array.isArray(valor) ? valor[0] ?? '' : valor ?? '';
}

export function normalizarFiltrosClientes(params: Readonly<Record<string, ParametroBusqueda>>): FiltrosClientes {
    const q = primerValor(params.q).trim().slice(0, MAX_LONGITUD_BUSQUEDA);
    const bloqueado = primerValor(params.bloqueado);
    const segmento = primerValor(params.segmento);
    const orden = primerValor(params.orden);

    return {
        q,
        bloqueado: Object.values(ESTADO_BLOQUEO_CLIENTE).includes(bloqueado as EstadoBloqueoCliente)
            ? bloqueado as EstadoBloqueoCliente
            : ESTADO_BLOQUEO_CLIENTE.todos,
        segmento: Object.values(SEGMENTO_CLIENTE).includes(segmento as SegmentoCliente)
            ? segmento as SegmentoCliente
            : SEGMENTO_CLIENTE.todos,
        orden: Object.values(ORDEN_CLIENTES).includes(orden as OrdenClientes)
            ? orden as OrdenClientes
            : ORDEN_CLIENTES.gasto_desc,
    };
}

export function normalizarTextoBusquedaCliente(valor: string): string {
    return valor
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .toLocaleLowerCase('es');
}

export function coincideBusquedaCliente(cliente: ClienteBuscable, busqueda: string): boolean {
    const termino = normalizarTextoBusquedaCliente(busqueda.trim());
    if (!termino) return true;

    const textoCoincide = [cliente.nombre_completo, cliente.email ?? '']
        .some((valor) => normalizarTextoBusquedaCliente(valor).includes(termino));
    const digitosTermino = termino.replace(/\D/g, '');
    const digitosTelefono = cliente.telefono.replace(/\D/g, '');
    const telefonoCoincide = digitosTermino.length > 0 && digitosTelefono.includes(digitosTermino);

    return textoCoincide || telefonoCoincide;
}
