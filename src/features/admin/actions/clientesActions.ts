'use server';

import { revalidatePath } from 'next/cache';
import type { Database } from '@/src/types/supabase';
import { verificarAdministrador, obtenerTenantIdAdmin } from '@/src/lib/auth/admin';
import { calcularEtiquetaCliente } from '@/src/features/admin/utils';
import {
    coincideBusquedaCliente,
    type FiltrosClientes,
} from '@/src/features/admin/utils/filtrosClientes';

type ClienteRow = Database['public']['Tables']['clientes']['Row'];

type PedidoResumen = Pick<
    Database['public']['Tables']['pedidos']['Row'],
    'id' | 'created_at' | 'total' | 'estado' | 'comprobante_numero'
>;

type EtiquetaCliente = {
    readonly texto: string;
    readonly estilos: string;
};

export type ClienteConEtiqueta = ClienteRow & {
    readonly etiqueta: EtiquetaCliente | null;
};

export type ClienteConPedidos = ClienteRow & {
    readonly pedidos: ReadonlyArray<PedidoResumen>;
};

export async function listarClientes(filtros: FiltrosClientes): Promise<ClienteConEtiqueta[]> {
    const supabase = await verificarAdministrador('gestionar clientes');
    const tenantId = await obtenerTenantIdAdmin();

    let query = supabase
        .from('clientes')
        .select('*')
        .eq('tenant_id', tenantId);

    if (filtros.bloqueado === 'activos') query = query.eq('bloqueado', false);
    if (filtros.bloqueado === 'bloqueados') query = query.eq('bloqueado', true);
    if (filtros.segmento === 'sin_pedidos') query = query.or('cantidad_pedidos.is.null,cantidad_pedidos.lte.0');
    if (filtros.segmento === 'nuevo') query = query.eq('cantidad_pedidos', 1);
    if (filtros.segmento === 'regular') query = query.eq('cantidad_pedidos', 2);
    if (filtros.segmento === 'frecuente') query = query.gte('cantidad_pedidos', 3);

    const orden = {
        gasto_desc: { columna: 'total_gastado', ascendente: false },
        gasto_asc: { columna: 'total_gastado', ascendente: true },
        pedidos_desc: { columna: 'cantidad_pedidos', ascendente: false },
        pedidos_asc: { columna: 'cantidad_pedidos', ascendente: true },
        recientes: { columna: 'created_at', ascendente: false },
        antiguos: { columna: 'created_at', ascendente: true },
    } as const;
    const criterio = orden[filtros.orden];

    const { data, error } = await query
        .order(criterio.columna, { ascending: criterio.ascendente, nullsFirst: false })
        .order('id', { ascending: true });

    if (error) {
        throw new Error(`No se pudieron cargar los clientes: ${error.message}`);
    }

    return (data ?? [])
        .filter((cliente) => coincideBusquedaCliente(cliente, filtros.q))
        .map((cliente) => ({
            ...cliente,
            etiqueta: calcularEtiquetaCliente(cliente.cantidad_pedidos ?? null),
        }));
}

export async function obtenerClientePorId(id: string): Promise<ClienteConPedidos | null> {
    if (!id || typeof id !== 'string') {
        throw new Error('El ID del cliente es requerido y debe ser válido.');
    }

    const supabase = await verificarAdministrador('gestionar clientes');
    const tenantId = await obtenerTenantIdAdmin();

    const { data, error } = await supabase
        .from('clientes')
        .select('*, pedidos(id, created_at, total, estado, comprobante_numero)')
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .order('created_at', { foreignTable: 'pedidos', ascending: false })
        .maybeSingle();

    if (error) {
        throw new Error(`No se pudo cargar el cliente: ${error.message}`);
    }

    return data as unknown as ClienteConPedidos | null;
}

export async function actualizarNotasCliente(
    id: string,
    notas: string,
): Promise<{ success: boolean; clienteId: string }> {
    if (!id || typeof id !== 'string') {
        throw new Error('El ID del cliente es requerido y debe ser válido.');
    }

    const supabase = await verificarAdministrador('gestionar clientes');
    const tenantId = await obtenerTenantIdAdmin();

    const notasTrimmed = notas.trim();
    const notasValue = notasTrimmed === '' ? null : notasTrimmed;

    const { data, error } = await supabase
        .from('clientes')
        .update({ notas: notasValue })
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .select('id')
        .single();

    if (error) {
        throw new Error(`Error al actualizar las notas: ${error.message}`);
    }

    revalidatePath('/admin/clientes');
    revalidatePath(`/admin/clientes/${id}`);

    return { success: true, clienteId: (data as { id: string }).id };
}

export async function actionToggleBloqueoCliente(
    id: string,
    bloqueado: boolean,
): Promise<{ success: boolean; clienteId: string }> {
    if (!id || typeof id !== 'string') {
        throw new Error('El ID del cliente es requerido y debe ser válido.');
    }

    const supabase = await verificarAdministrador('gestionar clientes');
    const tenantId = await obtenerTenantIdAdmin();

    const { data, error } = await supabase
        .from('clientes')
        .update({ bloqueado })
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .select('id')
        .single();

    if (error) {
        throw new Error(`Error al actualizar el estado de bloqueo: ${error.message}`);
    }

    revalidatePath('/admin/clientes');
    revalidatePath(`/admin/clientes/${id}`);

    return { success: true, clienteId: (data as { id: string }).id };
}
