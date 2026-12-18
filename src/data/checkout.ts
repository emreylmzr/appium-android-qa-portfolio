export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface OrderSummary {
  subtotal: number;
  tax: number;
  total: number;
}

export const VALID_CUSTOMER: CustomerInfo = {
  firstName: 'Emre',
  lastName: 'QA',
  postalCode: '34000',
};

export const CHECKOUT_ERRORS = {
  firstNameRequired: 'First Name is required',
  lastNameRequired: 'Last Name is required',
  postalCodeRequired: 'Postal Code is required',
} as const;

export const ORDER_CONFIRMATION = {
  // v2.2.1 renders "YOU ORDER" instead of "YOUR ORDER".
  header: 'THANK YOU FOR YOU ORDER',
  body: 'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
} as const;

const TAX_RATE = 0.08;

export function calculateExpectedTotals(prices: readonly number[]): OrderSummary {
  const subtotal = Number(prices.reduce((sum, value) => sum + value, 0).toFixed(2));
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));
  return { subtotal, tax, total };
}
