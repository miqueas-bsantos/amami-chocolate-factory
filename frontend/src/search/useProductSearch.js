import { useEffect, useState } from "react";

import { fetchProductSearch } from "../api";


export function useProductSearch(query) {
  const [state, setState] = useState({
    error: "",
    items: [],
    normalizedQuery: "",
    status: "idle",
    totalItems: 0,
  });

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setState({ error: "", items: [], normalizedQuery: "", status: "idle", totalItems: 0 });
      return undefined;
    }

    let active = true;
    setState((current) => ({ ...current, error: "", status: "loading" }));

    async function loadSearchResults() {
      try {
        const payload = await fetchProductSearch(trimmedQuery);
        if (!active) {
          return;
        }
        setState({
          error: "",
          items: payload.items,
          normalizedQuery: payload.normalized_query,
          status: payload.items.length ? "results" : "empty",
          totalItems: payload.total_items,
        });
      } catch (error) {
        if (!active) {
          return;
        }
        setState({
          error: error.message,
          items: [],
          normalizedQuery: "",
          status: "error",
          totalItems: 0,
        });
      }
    }

    loadSearchResults();
    return () => {
      active = false;
    };
  }, [query]);

  return state;
}
