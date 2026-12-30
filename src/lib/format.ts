const amount = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const month = new Intl.DateTimeFormat("en", { year: "numeric", month: "long", timeZone: "UTC" });

export const money = (value: number) => `৳${amount.format(value)}`;
export const payMonth = (value: string) => month.format(new Date(`${value}-01T00:00:00Z`));
