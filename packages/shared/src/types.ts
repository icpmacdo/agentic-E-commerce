export type McpProductLookup = {
  sku: string;
  title: string;
  price: number;
  currency: string;
  available: number;
};

export type McpInventoryAvailability = {
  sku: string;
  available: number;
  locations?: { location: string; quantity: number }[];
};

export type McpShippingEta = {
  sku: string;
  zip: string;
  etaDays: number;
  carrier?: string;
};

