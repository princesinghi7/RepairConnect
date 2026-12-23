import test from 'node:test';import assert from 'node:assert/strict';
test('INR amounts are represented as integer paise',()=>{const rupees=125.5;const paise=Math.round(rupees*100);assert.equal(paise,12550);assert.equal(Number.isInteger(paise),true);});
