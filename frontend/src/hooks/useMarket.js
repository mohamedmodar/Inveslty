import { useCallback, useEffect, useState } from 'react';

// Live gold and currency prices, fetched straight from free public APIs
// (no key, CORS enabled) and cached for 10 minutes per browser tab.
const FX_URL = 'https://open.er-api.com/v6/latest/USD';
const GOLD_URL = 'https://api.gold-api.com/price/XAU';
const CACHE_KEY = 'investly:market';
const CACHE_MS = 10 * 60 * 1000;
const GRAMS_PER_OUNCE = 31.1034768;

const build = (fx, gold) => {
  const egpPerUsd = fx.rates.EGP;
  const egpPer = (code) => egpPerUsd / fx.rates[code];
  const gram24 = (gold.price * egpPerUsd) / GRAMS_PER_OUNCE;
  return {
    egpPerUsd,
    currencies: ['USD', 'EUR', 'GBP', 'SAR', 'AED'].map((code) => ({ code, egp: egpPer(code) })),
    goldOunceUsd: gold.price,
    gold: [
      { karat: 24, egp: gram24 },
      { karat: 21, egp: gram24 * (21 / 24) },
      { karat: 18, egp: gram24 * (18 / 24) },
    ],
    fxUpdated: new Date(fx.time_last_update_utc).toISOString(),
    goldUpdated: gold.updatedAt,
  };
};

export default function useMarket() {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async (force = false) => {
    if (!force) {
      try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.at < CACHE_MS) {
          setState({ data: cached.data, loading: false, error: null });
          return;
        }
      } catch {
        /* ignore bad cache */
      }
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const [fx, gold] = await Promise.all([
        fetch(FX_URL).then((r) => (r.ok ? r.json() : Promise.reject(new Error('fx')))),
        fetch(GOLD_URL).then((r) => (r.ok ? r.json() : Promise.reject(new Error('gold')))),
      ]);
      const data = build(fx, gold);
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
      setState({ data, loading: false, error: null });
    } catch {
      setState({ data: null, loading: false, error: 'Live prices could not be loaded. Check your connection and try again.' });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: () => load(true) };
}
