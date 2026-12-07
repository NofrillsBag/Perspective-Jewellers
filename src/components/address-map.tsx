import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; lat: number; lon: number; label: string }
  | { status: 'notfound' }
  | { status: 'error' };

/**
 * Looks the address up on OpenStreetMap (free, no key) and shows a small map of the area.
 * It only informs the shopper: an address that is not found never blocks checkout.
 * `signal` changes whenever the parent wants a fresh check (e.g. when the postal code field is left).
 */
export function AddressMap({ query, signal }: { query: string; signal: number }) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const abort = useRef<AbortController | null>(null);
  const ready = query.replace(/[,\s]/g, '').length >= 6;

  const check = async () => {
    if (!ready) return;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setState({ status: 'loading' });
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`, { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      const list = (await res.json()) as { lat: string; lon: string; display_name: string }[];
      const hit = list[0];
      setState(hit ? { status: 'found', lat: Number(hit.lat), lon: Number(hit.lon), label: hit.display_name } : { status: 'notfound' });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setState({ status: 'error' });
    }
  };

  useEffect(() => { if (signal > 0) void check(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [signal]);
  useEffect(() => () => abort.current?.abort(), []);

  const found = state.status === 'found' ? state : null;
  const frame = found ? `https://www.openstreetmap.org/export/embed.html?bbox=${found.lon - 0.006}%2C${found.lat - 0.004}%2C${found.lon + 0.006}%2C${found.lat + 0.004}&layer=mapnik&marker=${found.lat}%2C${found.lon}` : '';

  return (
    <div className="address-map">
      <Button type="button" variant="editorialOutline" onClick={() => void check()} disabled={!ready || state.status === 'loading'}>
        <MapPin />{state.status === 'loading' ? 'Checking…' : 'Check address on map'}
      </Button>
      <div role="status" aria-live="polite">
        {state.status === 'notfound' && <p className="muted-note">We could not find that address on the map. Check the spelling, or continue anyway. This is a demo.</p>}
        {state.status === 'error' && <p className="muted-note">The map service could not be reached. You can still continue.</p>}
        {found && <p className="muted-note address-found">Found: {found.label}</p>}
      </div>
      {found && <>
        <iframe className="address-map-frame" title="Map of the delivery address" src={frame} loading="lazy" referrerPolicy="no-referrer" />
        <a className="text-link" href={`https://www.openstreetmap.org/?mlat=${found.lat}&mlon=${found.lon}#map=17/${found.lat}/${found.lon}`} target="_blank" rel="noopener noreferrer">View larger map</a>
      </>}
    </div>
  );
}
