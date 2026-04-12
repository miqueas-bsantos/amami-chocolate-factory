import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { useApiRequestCount } from "./requestActivity";


export default function GlobalLoadingIndicator() {
  const activeRequestCount = useApiRequestCount();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    if (!activeRequestCount) {
      setIsVisible(false);
      return undefined;
    }

    const timeout = window.setTimeout(() => setIsVisible(true), 120);
    return () => window.clearTimeout(timeout);
  }, [activeRequestCount]);

  if (isHomePage || !isVisible || !activeRequestCount) {
    return null;
  }

  return (
    <div aria-live="polite" aria-atomic="true" className="global-loading-indicator" role="status">
      <div className="global-loading-indicator__bar" />
      <span className="global-loading-indicator__label">Loading fresh data...</span>
    </div>
  );
}
