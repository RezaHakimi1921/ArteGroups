import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "data/products.json"), "utf8"));
const slots = JSON.parse(readFileSync(join(root, "data/metric-slots.json"), "utf8"));

const ids = products.products.map((p) => p.product_id);
assert.deepEqual(ids.sort(), ["alma", "arte-service", "restaurant-erp"].sort());
assert.equal(products.candidates.length, 0);

for (const id of ids) {
  assert.ok(Array.isArray(slots.products[id]), `slots missing for ${id}`);
  for (const slot of slots.products[id]) {
    assert.notEqual(slot.state, "available", `no fake available metrics in foundation: ${slot.metric_id}`);
    assert.equal(slot.value, null, `value must be null while disconnected: ${slot.metric_id}`);
  }
}

const restaurant = slots.products["restaurant-erp"];
assert.ok(restaurant.every((s) => s.state === "not_connected"));

console.log("smoke-lib: ok");
