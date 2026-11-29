// Send a Google Analytics page_view on every route change (including the first
// load), after the page has rendered.
export const onRouteUpdate = ({ location }) => {
  if (process.env.NODE_ENV !== "production" || typeof window.gtag !== "function") {
    return;
  }
  const sendPageView = () => {
    window.gtag("event", "page_view", {
      page_path: location
        ? location.pathname + location.search + location.hash
        : undefined,
    });
  };
  if ("requestAnimationFrame" in window) {
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(sendPageView, 0)));
  } else {
    setTimeout(sendPageView, 32);
  }
};
