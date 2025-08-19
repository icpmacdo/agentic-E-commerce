import { env } from '../config';

export function buildAgentsMd(params: { domain: string; merchantName: string; baseUrl: string; rateLimitRps: number }) {
  const { domain, merchantName, baseUrl, rateLimitRps } = params;
  return `# Agents for ${merchantName}

These endpoints provide read-only access to product data for assistants and agents. Rate limit: ${rateLimitRps} req/s.

Base URL: ${baseUrl}

## Tools

- products.lookup: Look up basic product info by SKU.
  - Method: GET
  - Endpoint: ${baseUrl}/products.lookup?sku=SKU123
- inventory.availability: Get total and per-location availability by SKU.
  - Method: GET
  - Endpoint: ${baseUrl}/inventory.availability?sku=SKU123
- shipping.eta: Estimate shipping ETA for a SKU and destination ZIP.
  - Method: GET
  - Endpoint: ${baseUrl}/shipping.eta?sku=SKU123&zip=94105

## Example: How to checkout

1. Use \\`products.lookup\\` to fetch price and name
2. Check availability via \\`inventory.availability\\`
3. Quote delivery via \\`shipping.eta\\`
4. Provide the customer a link to checkout on our site: https://${domain}/products/{handle}?variant={sku}

## Authentication

Provide header \\`x-mcp-key: <key>\\` supplied in your dashboard. Keys are read-only and rotate periodically.
`;
}

