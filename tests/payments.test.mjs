import assert from 'node:assert/strict';
import {test} from 'node:test';
import {splitSale,createPaymentProvider} from '../packages/payments/src/sandbox.ts';
test('minor units split exactly without floats and commission rounds down',()=>{
 assert.deepEqual(splitSale(999n,1250),{gross:999n,commission:124n,creatorNet:875n});
 assert.deepEqual(splitSale(1n,9999),{gross:1n,commission:0n,creatorNet:1n});
 assert.throws(()=>splitSale(0n,100));
 assert.throws(()=>splitSale(100n,10001));
});
test('sandbox is unavailable outside development/test and has no external carrier',async()=>{
 assert.equal(createPaymentProvider('production','sandbox'),null);
 assert.equal(createPaymentProvider('development','live'),null);
 const p=createPaymentProvider('test','sandbox');
 assert.equal(p.kind,'SANDBOX');
 assert.deepEqual(await p.capture({reference:'local-order-1',currency:'CLP',amount:1000n}),
  {provider:'SANDBOX',reference:'local-order-1',currency:'CLP',amount:1000n});
 await assert.rejects(p.capture({reference:'local-order-1',currency:'CLP',amount:-4n}));
});
