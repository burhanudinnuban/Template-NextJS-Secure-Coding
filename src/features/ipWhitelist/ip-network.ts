/**
 * Client-side check of an IP address / CIDR network — same rules as the backend
 * (`src/common/security/ip-address.util.ts` there), so users get instant feedback.
 * The backend validates again; this is only for usability.
 *
 *  - plain IPv4 (no leading zeros) or IPv6 (no zone id), optional `/prefix`
 *  - host bits must be zero (`10.20.0.0/16`, not `10.20.0.5/16`)
 *  - at most /8 (IPv4) or /32 (IPv6) wide — `0.0.0.0/0` is never accepted
 */
const OCTET_PATTERN = /^(?:0|[1-9]\d{0,2})$/;
const HEXTET_PATTERN = /^[0-9a-f]{1,4}$/;
const PREFIX_PATTERN = /^\d{1,3}$/;
const MIN_PREFIX = { 4: 8, 6: 32 } as const;
const BITS = { 4: 32, 6: 128 } as const;
export const MAX_NETWORK_LENGTH = 49;

function ipv4(text: string): bigint | null {
  const octets = text.split('.');
  if (octets.length !== 4 || !octets.every((o) => OCTET_PATTERN.test(o) && Number(o) <= 255)) {
    return null;
  }
  return octets.reduce((value, octet) => (value << 8n) | BigInt(octet), 0n);
}

function ipv6(input: string): bigint | null {
  if (input.includes('%') || !input.includes(':')) {
    return null;
  }
  let text = input.toLowerCase();
  const lastColon = text.lastIndexOf(':');
  const tail = text.slice(lastColon + 1);
  if (tail.includes('.')) {
    const v4 = ipv4(tail);
    if (v4 === null) {
      return null;
    }
    text = `${text.slice(0, lastColon + 1)}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = text.split('::');
  if (halves.length > 2) {
    return null;
  }
  const head = halves[0] ? halves[0].split(':') : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - rest.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) {
    return null;
  }
  const groups = [
    ...head,
    ...new Array<string>(halves.length === 2 ? missing : 0).fill('0'),
    ...rest,
  ];
  let value = 0n;
  for (const group of groups) {
    if (!HEXTET_PATTERN.test(group)) {
      return null;
    }
    value = (value << 16n) | BigInt(`0x${group}`);
  }
  return value;
}

/** True when the value is an address or network the backend accepts. */
export function isIpNetwork(input: string): boolean {
  if (input.length === 0 || input.length > MAX_NETWORK_LENGTH) {
    return false;
  }
  const slash = input.indexOf('/');
  const addressText = slash === -1 ? input : input.slice(0, slash);
  let version: 4 | 6 = 4;
  let value = ipv4(addressText);
  if (value === null) {
    value = ipv6(addressText);
    version = 6;
    if (value !== null && value >> 32n === 0xffffn) {
      value &= 0xffffffffn; // IPv4-mapped IPv6 = IPv4
      version = 4;
    }
  }
  if (value === null) {
    return false;
  }
  let prefix: number = BITS[version];
  if (slash !== -1) {
    const prefixText = input.slice(slash + 1);
    if (!PREFIX_PATTERN.test(prefixText)) {
      return false;
    }
    prefix = Number(prefixText) - (version === 4 && addressText.includes(':') ? 96 : 0);
  }
  if (prefix < MIN_PREFIX[version] || prefix > BITS[version]) {
    return false;
  }
  return (value & ((1n << BigInt(BITS[version] - prefix)) - 1n)) === 0n;
}
