export const DATE_UTC = new Date(Date.UTC(2026, 11, 5, 17));
export const DATE_END_UTC = new Date(Date.UTC(2026, 11, 6, 0));
export const DATE_DISPLAY = DATE_UTC.toLocaleDateString("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "utc",
});

export const auto = "auto";
export type Auto = typeof auto;

export const isServer = typeof window === "undefined";

export const supportsInvokerCommands =
  !isServer && "commandForElement" in HTMLButtonElement.prototype;

export const supportsInterestFor =
  !isServer &&
  ("interestfor" in HTMLAnchorElement.prototype ||
    "interestfor" in HTMLButtonElement.prototype);

export interface LinkObject {
  label: string;
  href: string;
}
