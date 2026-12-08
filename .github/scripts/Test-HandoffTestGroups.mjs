import assert from 'node:assert/strict';
import { groups, assertInventory, assertGroupResult } from './HandoffTestGroups.mjs';

const names = groups.flatMap(group => group.names);
assert.equal(names.length, 109);
assert.equal(new Set(names).size, 109);
assertInventory(names);
const [first, second] = groups;
assertGroupResult(first, first.names.slice());
assert.throws(() => assertInventory(names.slice(1)));
assert.throws(() => assertInventory([...names, 'unknown case']));
assert.throws(() => assertInventory([names[1], ...names.slice(1)]));
assert.throws(() => assertGroupResult(first, first.names.slice().reverse()));
assert.throws(() => assertGroupResult(first, [...first.names.slice(1), second.names[0]]));
assert.throws(() => assertGroupResult({ id: first.id, names: [] }, []));
assert.throws(() => assertGroupResult({ id: 'unknown' }, []));

function assertTogetherInOrder(expected) {
  const owner = groups.find(group => group.names.includes(expected[0]));
  assert.ok(owner);
  assert.deepEqual(owner.names.filter(name => expected.includes(name)), expected);
}
assertTogetherInOrder([
  'one receiving call completes without a separately delivered ticket',
  'same event retry is idempotent',
  'v4 restrictions and HIGH confidence reject misleading dependency claims',
  'a second candidate cannot replay the grant',
]);
assertTogetherInOrder([1, 2, 3, 4, 5, 0, 6, 7, 8, '2', null].map(version =>
  'changed CURRENT renderer version ' + JSON.stringify(version) + ' is rejected before writes'));
assertTogetherInOrder([
  'held authoritative lock rejects a real receiving process with EEXIST and zero writes',
  'a deliberately late receiver is rejected without changing the completed winner',
]);
console.log('PASS: 109 handoff cases, exact names and order, missing/duplicate/unexpected cases and shared fixtures');
