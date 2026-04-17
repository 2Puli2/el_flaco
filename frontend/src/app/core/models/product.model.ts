export interface MenuProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  isVegan?: boolean;
  isSpicy?: boolean;
  allergens?: string[];
  available?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuProduct[];
}
