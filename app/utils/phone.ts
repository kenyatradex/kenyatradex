/** Tidies a number while it's typed: 0721596259, 721596259 and +254721596259 all become (254) 721 596 259. Other countries' numbers stay as typed. */
export function formatPhone(typed: string) {
  let digits = typed.replace(/\D/g, "");
  if (/^0?[17]/.test(digits) && !typed.trim().startsWith("+")) digits = `254${digits}`;
  if (!digits.startsWith("254")) return typed;
  digits = digits.replace(/^2540+/, "254").slice(0, 12);
  if (digits.length <= 3) return digits;
  return `(254) ${digits.slice(3).match(/\d{1,3}/g)!.join(" ")}`;
}

/** A Kenyan number has nine digits after 254; the world's have eight to fifteen in all. */
export function isPhone(typed: string) {
  const digits = typed.replace(/\D/g, "");
  return digits.startsWith("254") ? digits.length === 12 : digits.length >= 8 && digits.length <= 15;
}
