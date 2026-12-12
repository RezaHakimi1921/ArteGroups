import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "data/products.json"), "utf8"));
const slots = JSON.parse(readFileSync(join(root, "data/metric-slots.json"), "utf8"));

const ids = products.products.map((p) => p.product_id);
assert.deepEqual(ids, ["arte-service"]);
assert.ok(Array.isArray(products.candidates));

const requiredMetricIds = [
  "arte-service.users_total",
  "arte-service.new_users_mtd",
  "arte-service.branches_total",
  "arte-service.sms_charge_toman",
  "arte-service.package_purchases_count",
  "arte-service.package_purchases_amount_toman",
];

for (const id of ids) {
  assert.ok(Array.isArray(slots.products[id]), `slots missing for ${id}`);
  for (const slot of slots.products[id]) {
    assert.notEqual(slot.state, "available", `no fake available metrics in foundation: ${slot.metric_id}`);
    assert.equal(slot.value, null, `value must be null while disconnected: ${slot.metric_id}`);
  }
}

const arteSlots = slots.products["arte-service"];
const arteIds = arteSlots.map((s) => s.metric_id).sort();
assert.deepEqual(arteIds, [...requiredMetricIds].sort());
assert.ok(arteSlots.every((s) => s.state === "not_connected"));

console.log("smoke-lib: ok");
