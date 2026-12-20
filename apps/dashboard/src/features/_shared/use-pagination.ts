import { useState } from "react";
import { DEFAULT_PAGE_SIZE } from "./data-table";

/** Página y filas por página de una lista. Cambiar el tamaño vuelve a la 1. */
export function usePagination() {
  const [page, setPage] = useState(1);
  const [perPage, setSize] = useState<number>(DEFAULT_PAGE_SIZE);

  function setPerPage(size: number) {
    setSize(size);
    setPage(1);
  }

  return { page, setPage, perPage, setPerPage };
}
