export const ESTADOS_PEDIDOS = {
    pendiente: 'pendiente', confirmado: 'confirmado', preparando: 'preparando',
    en_camino: 'en_camino', entregado: 'entregado', cancelado: 'cancelado', todos: 'todos',
} as const;
export const ORDENES_PEDIDOS = {
    recientes: 'recientes', antiguos: 'antiguos', totalDesc: 'total_desc', totalAsc: 'total_asc',
} as const;
export const FILTROS_COMPROBANTE = { todos: 'todos', con: 'con', sin: 'sin' } as const;
export const FILTROS_ENVIO = {
    todos: 'todos', retiro: 'retiro', mensajeriaLocal: 'mensajeria_local', correo: 'correo',
} as const;

export interface FiltrosPedidos {
    readonly estado: string;
    readonly orden: string;
    readonly q: string;
    readonly fecha_desde: string;
    readonly fecha_hasta: string;
    readonly comprobante: string;
    readonly envio: string;
}

export const PARAMETROS_PEDIDOS = ['estado', 'orden', 'q', 'fecha_desde', 'fecha_hasta', 'comprobante', 'envio'] as const;
const ESTADOS_VALIDOS = new Set<string>(Object.values(ESTADOS_PEDIDOS));
const ORDENES_VALIDAS = new Set<string>(Object.values(ORDENES_PEDIDOS));
const COMPROBANTES_VALIDOS = new Set<string>(Object.values(FILTROS_COMPROBANTE));
const ENVIOS_VALIDOS = new Set<string>(Object.values(FILTROS_ENVIO));

export function normalizarFechaPedido(value: string | null | undefined): string {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
}

export function normalizarFiltrosPedidos(input: URLSearchParams | Record<string, string | string[] | undefined>): FiltrosPedidos {
    const get = (key: string): string | undefined => input instanceof URLSearchParams
        ? input.get(key) ?? undefined
        : Array.isArray(input[key]) ? input[key]?.[0] : input[key];
    const estado = get('estado');
    const orden = get('orden');
    const comprobante = get('comprobante');
    const envio = get('envio');
    return {
        estado: estado && ESTADOS_VALIDOS.has(estado) ? estado : ESTADOS_PEDIDOS.pendiente,
        orden: orden && ORDENES_VALIDAS.has(orden) ? orden : ORDENES_PEDIDOS.recientes,
        q: (get('q') ?? '').trim().slice(0, 80),
        fecha_desde: normalizarFechaPedido(get('fecha_desde')),
        fecha_hasta: normalizarFechaPedido(get('fecha_hasta')),
        comprobante: comprobante && COMPROBANTES_VALIDOS.has(comprobante) ? comprobante : FILTROS_COMPROBANTE.todos,
        envio: envio && ENVIOS_VALIDOS.has(envio) ? envio : FILTROS_ENVIO.todos,
    };
}

export function crearQueryPedidos(input: URLSearchParams | Record<string, string | string[] | undefined>): string {
    const filters = normalizarFiltrosPedidos(input);
    const params = new URLSearchParams();
    for (const key of PARAMETROS_PEDIDOS) {
        const value = filters[key];
        const defaultValue = key === 'estado' ? ESTADOS_PEDIDOS.pendiente
            : key === 'orden' ? ORDENES_PEDIDOS.recientes
            : key === 'comprobante' || key === 'envio' ? 'todos' : '';
        if (value && value !== defaultValue) params.set(key, value);
    }
    return params.toString();
}

interface PedidoBuscable {
    readonly id: string;
    readonly cliente: {
        readonly nombre_completo: string;
        readonly telefono: string;
    } | null;
}

export function buscarPedidos<T extends PedidoBuscable>(pedidos: ReadonlyArray<T>, query: string): T[] {
    const normalizarTexto = (valor: string) => valor
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .toLocaleLowerCase('es');
    const term = normalizarTexto(query.trim());
    if (!term) return [...pedidos];
    const digits = term.replace(/\D/g, '');
    return pedidos.filter((pedido) => {
        const telefono = pedido.cliente?.telefono ?? '';
        return pedido.id.toLocaleLowerCase('es').startsWith(term)
            || normalizarTexto(pedido.cliente?.nombre_completo ?? '').includes(term)
            || normalizarTexto(telefono).includes(term)
            || (digits.length > 0 && telefono.replace(/\D/g, '').includes(digits));
    });
}
