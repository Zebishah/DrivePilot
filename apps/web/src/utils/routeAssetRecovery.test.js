import assert from "node:assert/strict";
import test from "node:test";
import { isRouteAssetLoadError, recoverRouteAsset } from "./routeAssetRecovery.ts";

const assetError = new TypeError("Failed to fetch dynamically imported module: /assets/Home-old.js");

function environment() {
  const entries = new Map();
  let reloads = 0;
  return {
    online: true,
    getStorage: () => ({
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    }),
    reload: () => { reloads++; },
    reloadCount: () => reloads,
  };
}

test("recognises actual dynamic import and CSS preload failures across browsers", () => {
  for (const message of [
    "Failed to fetch dynamically imported module: /assets/Home-old.js",
    "error loading dynamically imported module: /assets/Home-old.js",
    "Importing a module script failed.",
    "Unable to preload CSS for /assets/Home-old.css",
  ]) {
    assert.equal(isRouteAssetLoadError(new TypeError(message)), true);
  }
});

test("never treats an ordinary application or API exception as a chunk failure", () => {
  for (const error of [
    new TypeError("Cannot read properties of undefined"),
    new TypeError("Failed to fetch"),
    new Error("Unexpected render failure"),
    "Failed to fetch dynamically imported module",
  ]) {
    assert.equal(isRouteAssetLoadError(error), false);
    const env = environment();
    assert.equal(recoverRouteAsset(error, env), false);
    assert.equal(env.reloadCount(), 0);
  }
});

test("retries a chunk failure once, including after a full document reload", () => {
  const env = environment();
  assert.equal(recoverRouteAsset(assetError, env), true);
  assert.equal(env.reloadCount(), 1);
  const equivalentTabEnvironment = { ...env };
  assert.equal(recoverRouteAsset(assetError, equivalentTabEnvironment), false);
  assert.equal(env.reloadCount(), 1);
});

test("offline visitors and visitors with blocked storage retain manual recovery", () => {
  const env = environment();
  assert.equal(recoverRouteAsset(assetError, { ...env, online: false }), false);
  assert.equal(recoverRouteAsset(assetError, {
    ...env,
    getStorage: () => { throw new Error("Storage unavailable"); },
  }), false);
  assert.equal(recoverRouteAsset(assetError, {
    ...env,
    getStorage: () => ({
      getItem: () => null,
      setItem: () => { throw new Error("Storage unavailable"); },
    }),
  }), false);
  assert.equal(env.reloadCount(), 0);
});
