import { useEffect, useState } from "react";

import { useApiRequestCount } from "./requestActivity";


export default function GlobalLoadingIndicator() {
  const activeRequestCount = useApiRequestCount();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!activeRequestCount) {
      setIsVisible(false);
      return undefined;
    }

    const timeout = window.setTimeout(() => setIsVisible(true), 120);
    return () => window.clearTimeout(timeout);
  }, [activeRequestCount]);

  if (!isVisible || !activeRequestCount) {
    return null;
  }

  return (
    <div aria-live="polite" aria-atomic="true" className="global-loading-indicator" role="status">
      <div className="global-loading-indicator__bar" />
      <span className="global-loading-indicator__label">Loading fresh data...</span>
    </div>
  );
}
