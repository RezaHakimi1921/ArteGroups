import { getAllSlots, getSlotsMeta } from "./metric-slots";

/** Back-compat helper for catalog views — slots are the source of truth now. */
export function getSampleCatalog() {
  const meta = getSlotsMeta();
  return {
    catalog_version: meta.catalog_version,
    note: "Slotهای draft از data/metric-slots.json — هیچ مقدار production جعلی نیست.",
    metrics: getAllSlots(),
  };
}
