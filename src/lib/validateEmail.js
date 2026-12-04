export function validateEmail(raw) {
  const value = raw.trim();
  if (value === "") return { ok: true, value: null };          
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(value)) return { ok: false, error: "Некорректный email" };
  return { ok: true, value };
}