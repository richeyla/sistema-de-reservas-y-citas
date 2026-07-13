import { useState } from 'react';

export function usePaginacion<T>(items: T[], porPagina = 10) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(items.length / porPagina));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const inicio = (paginaSegura - 1) * porPagina;
  const paginados = items.slice(inicio, inicio + porPagina);

  return { pagina: paginaSegura, setPagina, totalPaginas, paginados, total: items.length, porPagina };
}
