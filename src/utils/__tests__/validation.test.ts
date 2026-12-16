import {
  isValidCardNumber,
  isValidEmail,
  isValidExpiry,
  validateAddress,
  validatePayment,
} from '../validation';

describe('validation', () => {
  it.each([
    ['shopper@shoplite.test', true],
    ['no-at-sign', false],
    ['a@b.c', false],
    [' spaced@shoplite.test ', true],
  ])('isValidEmail(%p) -> %p', (value, expected) => {
    expect(isValidEmail(value)).toBe(expected);
  });

  it.each([
    ['4242 4242 4242 4242', true],
    ['4000000000000002', true],
    ['4242424242424241', false],
    ['1234', false],
  ])('isValidCardNumber(%p) -> %p', (value, expected) => {
    expect(isValidCardNumber(value)).toBe(expected);
  });

  it('checks expiry against the given date', () => {
    const now = new Date(2026, 5, 15);
    expect(isValidExpiry('06/26', now)).toBe(true);
    expect(isValidExpiry('05/26', now)).toBe(false);
    expect(isValidExpiry('13/30', now)).toBe(false);
    expect(isValidExpiry('1230', now)).toBe(false);
  });

  it('collects every address and payment error at once', () => {
    expect(Object.keys(validateAddress({ fullName: '', street: '', city: '', postcode: '!' }))).toEqual([
      'fullName',
      'street',
      'city',
      'postcode',
    ]);
    expect(Object.keys(validatePayment({ cardNumber: '1', expiry: 'x', cvc: '1' }))).toEqual([
      'cardNumber',
      'expiry',
      'cvc',
    ]);
  });
});
