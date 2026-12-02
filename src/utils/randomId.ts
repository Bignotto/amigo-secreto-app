// 3 random bytes as 6 uppercase hex chars, e.g. "A1B2C3"
export function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}
