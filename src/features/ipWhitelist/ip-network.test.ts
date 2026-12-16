import { isIpNetwork } from './ip-network';

describe('isIpNetwork (mirrors the backend rules)', () => {
  it.each([
    '203.0.113.7',
    '10.20.0.0/16',
    '10.0.0.0/8',
    '::1',
    '2001:db8::/32',
    '2001:DB8:0::/48',
    '::ffff:10.0.0.1',
    '::ffff:10.0.0.0/104',
  ])('accepts %s', (value) => {
    expect(isIpNetwork(value)).toBe(true);
  });

  it.each([
    '',
    '0.0.0.0/0',
    '10.0.0.0/7',
    '10.0.0.5/8',
    '256.1.1.1',
    '010.0.0.1',
    '10.0.0.1 ',
    'fe80::1%eth0',
    '2001:db8::/31',
    '2001:db8::1/64',
    '10.0.0.0/33',
    '10.0.0.0/',
    'localhost',
  ])('rejects %j', (value) => {
    expect(isIpNetwork(value)).toBe(false);
  });
});
