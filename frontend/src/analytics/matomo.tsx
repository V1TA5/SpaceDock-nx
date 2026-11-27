
import { useEffect } from "react";
import { useLocation } from "react-router";

declare global {
  interface Window {
    _paq: unknown[][];
  }
}

const MATOMO_URL = "/stats/";
const MATOMO_SITE_ID = "1";

export function Matomo() {
  const location = useLocation();

  // Initialize Matomo once
  useEffect(() => {
    window._paq = window._paq || [];

    window._paq.push(["setTrackerUrl", MATOMO_URL + "matomo.php"]);
    window._paq.push(["setSiteId", MATOMO_SITE_ID]);
    window._paq.push(["enableLinkTracking"]);

    const script = document.createElement("script");
    script.async = true;
    script.src = MATOMO_URL + "matomo.js";

    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  // Track React Router navigation
  useEffect(() => {
    window._paq = window._paq || [];

    window._paq.push(["setCustomUrl", window.location.href]);
    window._paq.push(["setDocumentTitle", document.title]);
    window._paq.push(["trackPageView"]);
  }, [location]);

  return null;
}
