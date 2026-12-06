import { Suspense } from 'react';
import {
    listarPedidosPendientes,
    type PedidoPendiente,
} from '@/src/features/admin/actions/pedidosActions';
import { TablaPedidos } from '@/src/features/admin/components/TablaPedidos';
import { FiltrosPedidos } from '@/src/features/admin/components/FiltrosPedidos';
import { normalizarFiltrosPedidos } from '@/src/features/admin/utils/filtrosPedidos';

interface PageProps {
    readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PedidosPage({ searchParams }: PageProps) {
    const filtros = normalizarFiltrosPedidos(await searchParams);

    return (
        <section className="space-y-5 sm:space-y-6">
            <header className="space-y-2">
                <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Gestión de pedidos</h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">Filtra, ordena y actualiza el estado de cada pedido.</p>
            </header>

            <FiltrosPedidos estadoActivo={filtros.estado} ordenActivo={filtros.orden} />

            <Suspense fallback={<p className="text-sm text-foreground/60">Cargando pedidos...</p>}>
                <TablaPedidosWrapper filtros={filtros} />
            </Suspense>
        </section>
    );
}

async function TablaPedidosWrapper({ filtros }: { filtros: ReturnType<typeof normalizarFiltrosPedidos> }) {
    let pedidos: PedidoPendiente[] | null = null;
    let errorMessage: string | null = null;

    try {
        pedidos = await listarPedidosPendientes(filtros.estado, filtros.orden, filtros);
    } catch (error: unknown) {
        errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    }

    if (errorMessage) {
        return (
            <div className="rounded-md border border-red-500/50 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
                {errorMessage}
            </div>
        );
    }

    return <TablaPedidos pedidos={pedidos ?? []} estadoActivo={filtros.estado} ordenActivo={filtros.orden} />;
}
