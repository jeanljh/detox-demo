export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export const digitsOnly = (value: string): string => value.replace(/\D/g, '');

// Luhn checksum
export const isValidCardNumber = (value: string): boolean => {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) {
        d -= 9;
      }
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
};

export const isValidExpiry = (value: string, now: Date = new Date()): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) {
    return false;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return false;
  }
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth >= now;
};

export const isValidCvc = (value: string): boolean => /^\d{3,4}$/.test(value.trim());

export const isValidPostcode = (value: string): boolean => /^[A-Za-z0-9 -]{3,10}$/.test(value.trim());

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export const validateAddress = (a: {
  fullName: string;
  street: string;
  city: string;
  postcode: string;
}): FieldErrors<'fullName' | 'street' | 'city' | 'postcode'> => {
  const errors: FieldErrors<'fullName' | 'street' | 'city' | 'postcode'> = {};
  if (a.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name';
  }
  if (a.street.trim().length < 3) {
    errors.street = 'Enter a street address';
  }
  if (a.city.trim().length < 2) {
    errors.city = 'Enter a city';
  }
  if (!isValidPostcode(a.postcode)) {
    errors.postcode = 'Enter a valid postcode';
  }
  return errors;
};

export const validatePayment = (
  p: { cardNumber: string; expiry: string; cvc: string },
  now?: Date,
): FieldErrors<'cardNumber' | 'expiry' | 'cvc'> => {
  const errors: FieldErrors<'cardNumber' | 'expiry' | 'cvc'> = {};
  if (!isValidCardNumber(p.cardNumber)) {
    errors.cardNumber = 'Card number is invalid';
  }
  if (!isValidExpiry(p.expiry, now)) {
    errors.expiry = 'Use MM/YY, not expired';
  }
  if (!isValidCvc(p.cvc)) {
    errors.cvc = 'CVC must be 3 or 4 digits';
  }
  return errors;
};
