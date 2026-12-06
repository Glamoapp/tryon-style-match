declare global {
  interface Window {
    nextlookMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

let mapsLoading: Promise<void> | undefined;

// Resolve only after Google's callback: an asynchronous script's load event
// does not guarantee that the Map constructor is available yet.
export function loadGoogleMaps(): Promise<void> {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (mapsLoading) return mapsLoading;

  const key = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY'];
  const channel = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID'];
  if (!key) return Promise.reject(new Error('The map is not configured yet.'));

  mapsLoading = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    window.gm_authFailure = () => {
      const message = 'Google Maps could not authorize this website. Please publish the latest update and reload the page.';
      window.dispatchEvent(new CustomEvent('nextlook:maps-error', { detail: message }));
      fail(message);
    };
    const timeout = window.setTimeout(() => fail('The map took too long to load. Please try again.'), 20000);
    const fail = (message: string) => {
      window.clearTimeout(timeout);
      delete window.nextlookMapsReady;
      script.remove();
      mapsLoading = undefined;
      reject(new Error(message));
    };
    window.nextlookMapsReady = () => {
      window.clearTimeout(timeout);
      delete window.nextlookMapsReady;
      if (!window.google?.maps?.Map) {
        fail('The map could not start. Please try again.');
        return;
      }
      resolve();
    };
    const params = new URLSearchParams({
      key, loading: 'async', callback: 'nextlookMapsReady',
      channel: channel || '', v: 'weekly', language: 'en', region: 'US',
    });
    script.id = 'nextlook-google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => fail('The map could not load. Check your connection and try again.');
    document.head.appendChild(script);
  });
  return mapsLoading;
}