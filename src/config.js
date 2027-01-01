// Brand & international defaults — edit here to rebrand in one line
export const BRAND = {
  name: "Wayfare",
  tagline: "International Travel Planner",
};

// Base prices in sample data are stored in INR; converted with fixed, approximate rates
export const CURRENCIES = {
  INR: { symbol: "₹", label: "INR ₹", locale: "en-IN", rate: 1, name: "Indian Rupee" },
  USD: { symbol: "$", label: "USD $", locale: "en-US", rate: 0.0107, name: "US Dollar" },
  EUR: { symbol: "€", label: "EUR €", locale: "de-DE", rate: 0.011, name: "Euro" },
  GBP: { symbol: "£", label: "GBP £", locale: "en-GB", rate: 0.0094, name: "British Pound" },
  JPY: { symbol: "¥", label: "JPY ¥", locale: "ja-JP", rate: 1.82, name: "Japanese Yen" },
  SGD: { symbol: "S$", label: "SGD S$", locale: "en-SG", rate: 0.016, name: "Singapore Dollar" },
  AED: { symbol: "AED ", label: "AED", locale: "en-AE", rate: 0.0393, name: "UAE Dirham" },
  AUD: { symbol: "A$", label: "AUD A$", locale: "en-AU", rate: 0.0185, name: "Australian Dollar" },
};

export const PASSPORTS = [
  { code: "IN", label: "India Passport" },
  { code: "US", label: "United States Passport" },
  { code: "GB", label: "United Kingdom Passport" },
  { code: "EU", label: "EU / Schengen Passport" },
];

export function formatMoney(amountInInr, currencyCode = "INR") {
  const c = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = amountInInr * c.rate;
  const digits = currencyCode === "JPY" || currencyCode === "INR" ? 0 : converted >= 100 ? 0 : 2;
  return new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(converted);
}
