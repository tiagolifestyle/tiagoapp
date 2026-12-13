import { openFoodFactsUrl, parseOpenFoodFactsProduct, type ScannedProductResult } from "@tiagolifestyle/shared";

export type BarcodeLookup = ScannedProductResult | { status: "error" };

// Procura o produto na Open Food Facts (gratuita, sem conta). "error" = sem internet ou serviço ocupado.
export async function lookupBarcode(code: string, fallbackName: string): Promise<BarcodeLookup> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(openFoodFactsUrl(code), { signal: controller.signal });
    if (response.status === 404) return { status: "not_found" };
    if (!response.ok) return { status: "error" };
    return parseOpenFoodFactsProduct(code, await response.json(), fallbackName);
  } catch {
    return { status: "error" };
  } finally {
    clearTimeout(timer);
  }
}
