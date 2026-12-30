const numbers = {
  en: new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }),
  bn: new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 }),
};
const months = {
  en: new Intl.DateTimeFormat("en", { year: "numeric", month: "long", timeZone: "UTC" }),
  bn: new Intl.DateTimeFormat("bn-BD", { year: "numeric", month: "long", timeZone: "UTC" }),
};

export const money = (value: number, language: keyof typeof numbers = "en") => `৳${numbers[language].format(value)}`;
export const payMonth = (value: string, language: keyof typeof months = "en") => months[language].format(new Date(`${value}-01T00:00:00Z`));
export const asciiDigits = (value: string) => value.replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - 0x9e6));
