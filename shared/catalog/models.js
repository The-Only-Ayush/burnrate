export const MODELS = [
  {
    id: "anthropic/FILL-flagship",
    provider: "anthropic",
    label: "FILL flagship",
    size: "flagship",
    inPerM: 0,
    outPerM: 0,
    cacheReadPerM: 0,
    cacheWritePerM: 0,
    batchMultiplier: 0.5,
    tiers: { chat: 1, classification: 2, summarisation: 1, code: 1, rag: 1, agentic: 1 },
    priceSourceUrl: "https://FILL",
    tierSourceUrl: "https://FILL",
    checkedOn: "YYYY-MM-DD",
  },
];