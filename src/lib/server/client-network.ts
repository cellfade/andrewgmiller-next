import { isIP } from "node:net";

export function clientNetworkPrefix(header: string | null) {
  if (!header || header.length > 45 || !/^[\da-f:.]+$/i.test(header)) return null;
  if (isIP(header) === 4) return header;
  if (isIP(header) !== 6) return null;

  // WHATWG canonicalizes equivalent IPv6 and embedded IPv4 spellings.
  const address = new URL(`http://[${header}]/`).hostname.slice(1, -1);
  const mapped = /^::ffff:([\da-f]+):([\da-f]+)$/i.exec(address);
  if (mapped) {
    const words = mapped.slice(1).map((word) => parseInt(word, 16));
    return words.flatMap((word) => [word >> 8, word & 255]).join(".");
  }
  const [left, right] = address.split("::");
  const start = left ? left.split(":") : [];
  const end = right ? right.split(":") : [];
  const expanded = right === undefined
    ? start
    : [...start, ...Array.from({ length: 8 - start.length - end.length }, () => "0"), ...end];
  return `${expanded.slice(0, 4).map((word) => parseInt(word, 16).toString(16)).join(":")}::/64`;
}

