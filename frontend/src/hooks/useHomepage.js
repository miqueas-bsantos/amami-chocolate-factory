import { useEffect, useState } from "react";

import { fetchHomepage, fetchProductsPage } from "../api";


export function useHomepage() {
  const [hero, setHero] = useState(null);
  const [featuredProduct, setFeaturedProduct] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [sections, setSections] = useState([]);
  const [nextPage, setNextPage] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHomepage() {
      try {
        setIsLoading(true);
        const payload = await fetchHomepage();
        if (!active) {
          return;
        }

        setHero(payload.hero);
        setFeaturedProduct(payload.featured_product);
        setPromotions(payload.promotions);
        setSections(payload.sections);
        setNextPage(payload.next_page);
        setHasMore(payload.has_more);
        setError("");
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadHomepage();

    return () => {
      active = false;
    };
  }, []);

  async function loadMore() {
    if (!nextPage || isLoadingMore) {
      return;
    }

    try {
      setIsLoadingMore(true);
      const payload = await fetchProductsPage(nextPage);
      setSections((currentSections) => [...currentSections, payload.section]);
      setNextPage(payload.next_page);
      setHasMore(payload.has_more);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return {
    hero,
    featuredProduct,
    promotions,
    sections,
    nextPage,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
  };
}
