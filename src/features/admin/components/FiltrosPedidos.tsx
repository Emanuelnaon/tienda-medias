'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/src/lib/utils/cn';
import { ESTADOS_PEDIDO, type EstadoPedido } from '@/src/features/logistica';
import { crearQueryPedidos, normalizarFiltrosPedidos } from '@/src/features/admin/utils/filtrosPedidos';

const FILTRO_TODOS = 'todos';

type FiltroEstado = EstadoPedido | typeof FILTRO_TODOS;

const FILTROS: ReadonlyArray<FiltroEstado> = [
    'pendiente',
    'confirmado',
    'preparando',
    'en_camino',
    'entregado',
    'cancelado',
    FILTRO_TODOS,
];

const ETIQUETAS_FILTROS: Record<FiltroEstado, string> = {
    pendiente: ESTADOS_PEDIDO.pendiente.label,
    confirmado: ESTADOS_PEDIDO.confirmado.label,
    preparando: ESTADOS_PEDIDO.preparando.label,
    en_camino: ESTADOS_PEDIDO.en_camino.label,
    entregado: ESTADOS_PEDIDO.entregado.label,
    cancelado: ESTADOS_PEDIDO.cancelado.label,
    [FILTRO_TODOS]: 'Todos',
};

const ETIQUETAS_CHIPS = {
    q: 'Búsqueda',
    fecha_desde: 'Desde',
    fecha_hasta: 'Hasta',
    comprobante: 'Comprobante',
    envio: 'Envío',
} as const;

interface FiltrosPedidosProps {
    readonly estadoActivo: string;
    readonly ordenActivo: string;
}

export function FiltrosPedidos({ estadoActivo, ordenActivo }: FiltrosPedidosProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const filters = normalizarFiltrosPedidos(searchParams);

    const hrefWith = (updates: Record<string, string | null>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(updates)) {
            if (value === null) params.delete(key);
            else params.set(key, value);
        }
        const query = crearQueryPedidos(params);
        return `/admin/pedidos${query ? `?${query}` : ''}`;
    };

    const handleFiltrar = (filtro: FiltroEstado) => {
        router.push(hrefWith({ estado: filtro }));
    };

    const handleOrdenar = (orden: string) => {
        router.push(hrefWith({ orden }));
    };

    return (
        <div className="space-y-4">
            <nav aria-label="Filtrar pedidos por estado" className="hidden gap-1 overflow-x-auto border-b border-border md:flex">
                {FILTROS.map((filtro) => {
                    const isActive = estadoActivo === filtro;
                    return (
                        <button
                            key={filtro}
                            type="button"
                            onClick={() => handleFiltrar(filtro)}
                            className={cn(
                                'whitespace-nowrap rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet',
                                isActive
                                    ? 'border-violet text-violet-soft-foreground'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                            )}
                        >
                            {ETIQUETAS_FILTROS[filtro]}
                        </button>
                    );
                })}
            </nav>

            <div className="flex flex-col gap-2 md:hidden">
                <label htmlFor="filtro_estado_pedido" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Filtrar por estado
                </label>
                <select
                    id="filtro_estado_pedido"
                    value={estadoActivo}
                    onChange={(evento) => handleFiltrar(evento.target.value as FiltroEstado)}
                    className="min-h-11 w-full rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-violet/20"
                >
                    {FILTROS.map((filtro) => (
                        <option key={filtro} value={filtro}>
                            {ETIQUETAS_FILTROS[filtro]}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex items-center gap-3">
                <label htmlFor="orden_pedidos" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ordenar
                </label>
                <select
                    id="orden_pedidos"
                    value={ordenActivo}
                    onChange={(evento) => handleOrdenar(evento.target.value)}
                    className="min-h-11 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-violet/20"
                >
                    <option value="recientes">Más recientes</option>
                    <option value="antiguos">Más antiguos</option>
                    <option value="total_desc">Total: mayor a menor</option>
                    <option value="total_asc">Total: menor a mayor</option>
                </select>
            </div>
            <details className="rounded-xl border border-border bg-card p-4">
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">Filtros avanzados</summary>
                <form action="/admin/pedidos" method="get" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <input type="hidden" name="estado" value={estadoActivo} />
                    <input type="hidden" name="orden" value={ordenActivo} />
                    <label className="grid gap-1 text-xs font-semibold">Cliente, teléfono o ID
                        <input name="q" maxLength={80} defaultValue={filters.q} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm" />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">Desde
                        <input type="date" name="fecha_desde" defaultValue={filters.fecha_desde} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm" />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">Hasta
                        <input type="date" name="fecha_hasta" defaultValue={filters.fecha_hasta} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm" />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">Comprobante
                        <select name="comprobante" defaultValue={filters.comprobante} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm">
                            <option value="todos">Todos</option><option value="con">Con comprobante</option><option value="sin">Sin comprobante</option>
                        </select>
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">Envío
                        <select name="envio" defaultValue={filters.envio} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm">
                            <option value="todos">Todos</option><option value="retiro">Retiro</option><option value="mensajeria_local">Mensajería local</option><option value="correo">Correo</option>
                        </select>
                    </label>
                    <div className="flex items-end gap-2">
                        <button className="min-h-11 rounded-lg bg-violet px-4 text-sm font-semibold text-violet-foreground transition-colors hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">Aplicar</button>
                        <Link href={hrefWith({ q: null, fecha_desde: null, fecha_hasta: null, comprobante: null, envio: null })} className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">Limpiar</Link>
                    </div>
                </form>
            </details>
            <div className="flex flex-wrap gap-2" aria-label="Filtros activos">
                {(['q', 'fecha_desde', 'fecha_hasta', 'comprobante', 'envio'] as const).filter((key) => filters[key] && filters[key] !== 'todos').map((key) => (
                    <Link key={key} href={hrefWith({ [key]: null })} className="inline-flex min-h-9 items-center rounded-full border border-violet bg-violet-soft px-3 py-1 text-xs font-bold text-violet-soft-foreground transition-colors hover:bg-violet hover:text-violet-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">{ETIQUETAS_CHIPS[key]}: {filters[key]} ×</Link>
                ))}
            </div>
        </div>
    );
}
