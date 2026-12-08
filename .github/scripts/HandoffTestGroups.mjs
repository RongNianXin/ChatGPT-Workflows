import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const inventory = JSON.parse(readFileSync(new URL('./handoff-test-groups.json', import.meta.url), 'utf8'));
const groupById = new Map();
const ownerByName = new Map();
for (const group of inventory) {
  assert.match(group.id, /^[a-z]+(?:-[a-z]+)*$/);
  assert.ok(!groupById.has(group.id), 'Duplicate group: ' + group.id);
  assert.ok(Array.isArray(group.names) && group.names.length, 'Empty group: ' + group.id);
  groupById.set(group.id, group);
  for (const name of group.names) {
    assert.ok(typeof name === 'string' && name.trim() === name && name.length, 'Invalid case name');
    assert.ok(!ownerByName.has(name), 'Repeated case in handoff inventory: ' + name);
    ownerByName.set(name, group.id);
  }
  Object.freeze(group.names);
  Object.freeze(group);
}
export const groups = Object.freeze(inventory);

// Groups may interleave in the suite. Preserve declaration order within each
// group because several cases intentionally observe a previous case's fixture.
export function assertInventory(actualNames) {
  assert.ok(Array.isArray(actualNames), 'Expected the registered case names');
  const observed = new Map(groups.map(group => [group.id, []]));
  for (const name of actualNames) {
    const id = ownerByName.get(name);
    assert.ok(id, 'Unregistered handoff case: ' + name);
    observed.get(id).push(name);
  }
  for (const group of groups) assertGroupResult(group, observed.get(group.id));
}

export function assertGroupResult(group, names) {
  const registered = groupById.get(group?.id);
  assert.ok(registered, 'Unknown handoff group: ' + group?.id);
  assert.deepEqual(names, registered.names, 'Expected exact case names and order for ' + group.id);
}
