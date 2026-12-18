"use client";

import { createContext, useContext, useMemo } from "react";
import { useExchange } from "./useExchange";

const initial = { originIso: "NG", city: "Lagos", currency: "NGN" };
const Context = createContext({ defaults: initial, money: (n: number) => "₦" + n.toLocaleString("en-NG") });
export const useTravelDefaults = () => useContext(Context);

export function TravelDefaults({ defaults, children }: { defaults: typeof initial; children: React.ReactNode }) {
  const { quote } = useExchange(defaults.currency);
  const value = useMemo(() => {
    const format = new Intl.NumberFormat("en", { style: "currency", currency: quote?.quote ?? "NGN", maximumFractionDigits: 0 });
    return { defaults, money: (n: number) => format.format(n * (quote?.rate ?? 1)) };
  }, [defaults, quote]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
