export interface ProductInfo {
  name: string;
  price: number;
}

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export const SORT_LABELS: Record<SortOption, string> = {
  az: 'Name (A to Z)',
  za: 'Name (Z to A)',
  lohi: 'Price (low to high)',
  hilo: 'Price (high to low)',
};

export const PRODUCTS = {
  backpack: {
    name: 'Sauce Labs Backpack',
    price: 29.99,
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    price: 9.99,
  },
  boltShirt: {
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
  },
  fleeceJacket: {
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
  },
  onesie: {
    name: 'Sauce Labs Onesie',
    price: 7.99,
  },
  redShirt: {
    name: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
  },
} as const satisfies Record<string, ProductInfo>;

export const ALL_PRODUCTS: readonly ProductInfo[] = Object.values(PRODUCTS);

export function sortCatalog(items: readonly ProductInfo[], option: SortOption): ProductInfo[] {
  const copy = [...items];
  switch (option) {
    case 'az':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'za':
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    case 'lohi':
      return copy.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    case 'hilo':
      return copy.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  }
}

export function parseUsdAmount(rawText: string): number {
  const match = rawText.match(/\$\s*(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Unable to parse USD price from text: "${rawText}"`);
  }
  return Number.parseFloat(match[1]);
}
