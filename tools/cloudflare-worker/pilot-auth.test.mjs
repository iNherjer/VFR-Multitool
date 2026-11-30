import assert from "node:assert/strict";
import worker from "./worker-merged-full.js";

function makeKv(seed = {}) {
  const store = new Map(Object.entries(seed));
  const putCalls = [];
  return {
    store,
    putCalls,
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      putCalls.push(key);
      store.set(key, value);
    },
    async list({ prefix = "", limit = 1000, cursor = "" } = {}) {
      const all = [...store.keys()].filter(key => key.startsWith(prefix)).sort();
      const start = cursor ? Number(cursor) : 0;
      const page = all.slice(start, start + limit);
      const next = start + page.length;
      return {
        keys: page.map(name => ({ name })),
        list_complete: next >= all.length,
        cursor: next < all.length ? String(next) : ""
      };
    }
  };
}

async function call(env, path, options = {}) {
  const response = await worker.fetch(new Request(`https://example.test${path}`, options), env, {});
  const text = await response.text();
  return { response, body: text ? JSON.parse(text) : null };
}

const kv = makeKv({
  DEMOX: JSON.stringify({ pin: "1357", syncId: "DEMOX", flights: [] }),
  PlayedByDemon: JSON.stringify({ pin: "2468", syncId: "PlayedByDemon", flights: [] }),
  GROUP_TEST: JSON.stringify({ members: [] }),
  "homebase:DEMOX": JSON.stringify({ baseRevision: 1 })
});
const env = { GA_SYNC_KV: kv };

const verified = await call(env, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "demox", pin: "1357" })
});
assert.equal(verified.response.status, 200);
assert.deepEqual(verified.body, { ok: true, pilotId: "DEMOX" });
assert.equal(verified.response.headers.get("X-Pilot-ID"), "DEMOX");
const demoxAfterFirstLogin = JSON.parse(kv.store.get("DEMOX"));
assert.equal(demoxAfterFirstLogin.lastAppSeenDay, new Date().toISOString().slice(0, 10));
assert.ok(Number.isFinite(demoxAfterFirstLogin.lastAppSeen));
const demoxWritesAfterFirstLogin = kv.putCalls.filter(key => key === "DEMOX").length;

const verifiedAgain = await call(env, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "DEMOX", pin: "1357" })
});
assert.equal(verifiedAgain.response.status, 200);
assert.equal(kv.putCalls.filter(key => key === "DEMOX").length, demoxWritesAfterFirstLogin);

const mixedCase = await call(env, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "PLAYEDBYDEMON", pin: "2468" })
});
assert.equal(mixedCase.response.status, 200);
assert.equal(mixedCase.body.pilotId, "PlayedByDemon");

const wrongPin = await call(env, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "DeMoX", pin: "0000" })
});
assert.equal(wrongPin.response.status, 401);
assert.equal(wrongPin.body.code, "pin_invalid");

const missing = await call(env, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "unknown", pin: "1357" })
});
assert.equal(missing.response.status, 404);
assert.equal(missing.body.code, "pilot_not_found");

const syncGet = await call(env, "/api/sync/dEmOx?pin=1357");
assert.equal(syncGet.response.status, 200);
assert.equal(syncGet.response.headers.get("X-Pilot-ID"), "DEMOX");
assert.equal(syncGet.body.syncId, "DEMOX");

const syncUpdate = await call(env, "/api/sync/DeMoX", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "1357", flights: ["updated"] })
});
assert.equal(syncUpdate.response.status, 200);
assert.equal(syncUpdate.body.pilotId, "DEMOX");
assert.equal(kv.store.has("DeMoX"), false);
assert.deepEqual(JSON.parse(kv.store.get("DEMOX")).flights, ["updated"]);

const register = await call(env, "/api/sync/NewPilot", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "9999", flights: [] })
});
assert.equal(register.response.status, 200);
assert.equal(register.body.pilotId, "NEWPILOT");
assert.equal(kv.store.has("NEWPILOT"), true);
assert.equal(kv.store.has("NewPilot"), false);

const collisionKv = makeKv({
  Pilot: JSON.stringify({ pin: "1111" }),
  PILOT: JSON.stringify({ pin: "2222" })
});
const collision = await call({ GA_SYNC_KV: collisionKv }, "/api/auth/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pilotId: "pilot", pin: "1111" })
});
assert.equal(collision.response.status, 409);
assert.equal(collision.body.code, "pilot_id_collision");

console.log("pilot auth tests ok");

// A missing checklist key must not trigger the case-insensitive KV list search.
{
  const chkKv = makeKv({ DEMOX: JSON.stringify({ pin: "1357", syncId: "DEMOX" }) });
  let listCalls = 0;
  const originalList = chkKv.list.bind(chkKv);
  chkKv.list = async (...args) => { listCalls++; return originalList(...args); };
  const missingIndex = await call({ GA_SYNC_KV: chkKv }, "/api/sync/CHKIDX_DEMOX?pin=1357");
  assert.equal(missingIndex.response.status, 404);
  const missingItem = await call({ GA_SYNC_KV: chkKv }, "/api/sync/CHK_DEMOX_custom_1?pin=1357");
  assert.equal(missingItem.response.status, 404);
  assert.equal(listCalls, 0);
  const missingPilot = await call({ GA_SYNC_KV: chkKv }, "/api/sync/demox?pin=1357");
  assert.equal(missingPilot.response.status, 200);
  assert.equal(listCalls, 1);
}

// Other casing: the first lookup lists once and writes the index; later lookups read the index.
{
  const idxKv = makeKv({ MixedCase: JSON.stringify({ pin: "777", syncId: "MixedCase" }) });
  let listCalls = 0;
  const originalList = idxKv.list.bind(idxKv);
  idxKv.list = async (...args) => { listCalls++; return originalList(...args); };
  const idxEnv = { GA_SYNC_KV: idxKv };
  const first = await call(idxEnv, "/api/sync/MIXEDCASE?pin=777");
  assert.equal(first.response.status, 200);
  assert.equal(idxKv.store.get("pilotidx:mixedcase"), "MixedCase");
  const listsAfterFirst = listCalls;
  assert.ok(listsAfterFirst <= 1);
  const second = await call(idxEnv, "/api/sync/mixedcase?pin=777");
  assert.equal(second.response.status, 200);
  assert.equal(listCalls, listsAfterFirst);
  // Unknown IDs reuse the cached key list instead of listing again.
  for (const id of ["nobody-1", "nobody-2", "nobody-3"]) {
    assert.equal((await call(idxEnv, `/api/sync/${id}?pin=1`)).response.status, 404);
  }
  assert.ok(listCalls <= 1);
  // The index key itself is not readable through the sync route.
  assert.equal((await call(idxEnv, "/api/sync/pilotidx:mixedcase?pin=777")).response.status, 400);
}

// Crew-Pinnwand darf bis 1 MiB gross sein, Profile bleiben bei 256 KiB.
const groupHeaders = { "Content-Type": "application/json", "X-Pilot-ID": "DEMOX", "X-Pilot-PIN": "1357" };
const groupBody = (bytes) => JSON.stringify({ members: [], notes: [{ id: 1, type: "flight", flightDataGz: "x".repeat(bytes) }] });
const groupMid = await call(env, "/api/sync/GROUP_TEST", { method: "POST", headers: groupHeaders, body: groupBody(600 * 1024) });
assert.equal(groupMid.response.status, 200);
const groupTooBig = await call(env, "/api/sync/GROUP_TEST", { method: "POST", headers: groupHeaders, body: groupBody(1100 * 1024) });
assert.equal(groupTooBig.response.status, 413);
const profileTooBig = await call(env, "/api/sync/DEMOX", { method: "POST", headers: groupHeaders, body: JSON.stringify({ pin: "1357", pad: "x".repeat(300 * 1024) }) });
assert.equal(profileTooBig.response.status, 413);
