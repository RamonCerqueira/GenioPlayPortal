export function documentCode(value: unknown) {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[.\/\s-]/g, "").toUpperCase();
  const cpf = digits.length === 11;
  if (!/^(?:\d{11}|[A-Z0-9]{12}\d{2})$/.test(digits) || /^(.)\1+$/.test(digits))
    return null;
  for (let size = digits.length - 2; size < digits.length; size++) {
    let sum = 0;
    for (let i = 0; i < size; i++) {
      const weight = cpf ? size + 1 - i : 2 + ((size - 1 - i) % 8);
      sum += (digits.charCodeAt(i) - 48) * weight;
    }
    if (((11 - (sum % 11)) % 11) % 10 !== Number(digits[size])) return null;
  }
  return digits;
}
