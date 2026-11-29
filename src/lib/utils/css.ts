export type CSSVariable = `--${string}`;

let cachedRootStyle: CSSStyleDeclaration;

export function getRootStyle(shouldRefresh = false) {
  return shouldRefresh || !cachedRootStyle
    ? (cachedRootStyle = getComputedStyle(document.documentElement))
    : cachedRootStyle;
}

type Rem = `${number}rem`;
const rem = /\d+rem/;

export function isRem(value: string): value is Rem {
  return rem.test(value);
}

export function remToPx(value: string, shouldRefresh = false) {
  if (!isRem(value)) {
    throw new EvalError(`${value} is not in \`rem\``);
  }

  const number = parseFloat(value);

  if (!isFinite(number) || isNaN(number)) {
    throw new RangeError(`${value} cannot be parsed into a valid number!`);
  }

  const rootSize = parseFloat(getRootStyle(shouldRefresh).fontSize);

  return rootSize * number;
}

export function getCSSVariable(variable: CSSVariable, shouldRefresh = false) {
  return getRootStyle(shouldRefresh).getPropertyValue(variable);
}

export function getFont(variable: CSSVariable, shouldRefresh = false) {
  return getCSSVariable(variable, shouldRefresh)
    .split(",")[0]
    .replace(/['"]/g, "")
    .trim();
}
