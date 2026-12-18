import { useEffect, useState } from "react";

type Rate = { base: string; quote: string; rate: number; date: string };
const cache = new Map<string, { value: Rate; expires: number }>();
const pending = new Map<string, Promise<Rate>>();

export function useExchange(currency: string) {
  const [result, setResult] = useState<{ currency: string; value?: Rate }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (currency === "NGN") return;
    let active = true;
    async function load() {
      const cached = cache.get(currency);
      if (cached && cached.expires > Date.now()) return cached.value;
      const response = await fetch("https://api.frankfurter.dev/v2/rates?base=NGN&quotes=" + currency, {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error("Rate unavailable");
      const [rate]: Rate[] = await response.json();
      if (rate?.base !== "NGN" || rate.quote !== currency || !Number.isFinite(rate.rate) || rate.rate <= 0 ||
          !Number.isFinite(Date.parse(rate.date)) || Date.now() - Date.parse(rate.date) > 7 * 86400000 ||
          Date.parse(rate.date) > Date.now() + 86400000) throw new Error("Invalid reference rate");
      cache.set(currency, { value: rate, expires: Date.now() + 3600000 });
      return rate;
    }
    const request = pending.get(currency) ?? load().finally(() => pending.delete(currency));
    pending.set(currency, request);
    request.then(value => {
      if (active) setResult({ currency, value });
    }).catch(() => {
      if (active) setResult({ currency });
    });
    return () => {
      active = false;
    };
  }, [currency, attempt]);
  return {
    quote: result?.currency === currency ? result.value : undefined,
    loading: result?.currency !== currency,
    retry() {
      setResult(undefined);
      setAttempt(n => n + 1);
    },
  };
}
