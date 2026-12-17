const test = require("node:test");
const assert = require("node:assert/strict");
const { privateKeyToAccount, generatePrivateKey } = require("viem/accounts");
const message = require("./score-message.cjs");
const { scores } = require("./scores.cjs");

test("signed requests are bound to a wallet, domain and expiry", async () => {
  const wallet = privateKeyToAccount(generatePrivateKey());
  const address = wallet.address.toLowerCase();
  const expires = Date.now() + 60000;
  const signature = await wallet.signMessage({ message: message("test.local", address, expires) });
  const proof = { address, expires, signature };
  const env = { DATABASE_URL: "local", SCORE_SECRET: "x".repeat(32) };
  let calls = 0;
  const connect = () => async (_, id) => {
    calls++;
    assert.match(id, /^[0-9a-f]{64}$/);
    return [];
  };
  const run = (args, host = "test.local") => scores({ ...proof, ...args }, host, env, connect);
  assert.deepEqual(await run({}), [200, 0]);
  assert.deepEqual(await run({}, "other.local"), [401]);
  assert.deepEqual(await run({ address: "0x" + "1".repeat(40) }), [401]);
  assert.deepEqual(await run({ expires: 0 }), [400]);
  for (const score of [-1, 0.1, "10", null, 2147483648])
    assert.deepEqual(await run({ score }), [400]);
  assert.equal(calls, 1);
});
