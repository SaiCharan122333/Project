/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CURRENCIES, formatMoney } from "../config";

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem("wayfare-currency");
    return saved && CURRENCIES[saved] ? saved : "INR";
  });

  const [passport, setPassport] = useState(
    () => localStorage.getItem("wayfare-passport") || "IN"
  );

  useEffect(() => {
    localStorage.setItem("wayfare-currency", currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem("wayfare-passport", passport);
  }, [passport]);

  const fmt = useCallback(
    (amountInInr) => formatMoney(amountInInr, currency),
    [currency]
  );

  const convert = useCallback(
    (amountInInr) => amountInInr * (CURRENCIES[currency]?.rate || 1),
    [currency]
  );

  return (
    <PreferencesContext.Provider
      value={{
        currency,
        setCurrency,
        passport,
        setPassport,
        fmt,
        convert,
        currencyInfo: CURRENCIES[currency] || CURRENCIES.INR,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return ctx;
}
