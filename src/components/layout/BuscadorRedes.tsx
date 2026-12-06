'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function BuscadorRedes() {
    const [termino, setTermino] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = termino.trim();
        if (!trimmed) return;

        router.push(`/buscar?q=${encodeURIComponent(trimmed)}`);
    };

    return (
        <form onSubmit={handleSubmit} className="relative w-full">
            <div className="relative flex items-center">
                <input
                    aria-describedby="ayuda-buscador-productos"
                    aria-label="Buscar productos"
                    type="text"
                    value={termino}
                    onChange={(e) => setTermino(e.target.value)}
                    maxLength={80}
                    placeholder="Código o nombre del producto"
                    className="min-h-11 w-full rounded-lg border border-border bg-muted py-2 pl-3 pr-12 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet motion-reduce:transition-none"
                />
                <button
                    type="submit"
                    className="absolute right-0 flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-violet-soft hover:text-violet-soft-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none"
                    aria-label="Buscar productos"
                >
                    <Search className="w-4 h-4" />
                </button>
            </div>
            <p id="ayuda-buscador-productos" className="sr-only">Ejemplo: MA-247, 1001 o taza Dragon Ball</p>
        </form>
    );
}
