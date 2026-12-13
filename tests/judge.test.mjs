import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

import {firstTrip, recordDemoHandover, replanDemo, startDemo} from '../src/judge-workflow.mjs';
import {time} from '../src/engine.mjs';

const modulePath = new URL('../public/judge/judge.mjs', import.meta.url);

test('judge scenario recalculates after each volunteer withdrawal and records only the first handover', () => {
  const start = startDemo();
  assert.deepEqual([start.reference,start.initial.meals],[85,125]);
  const expected = [[90,30],[95,45],[105,40],[110,40]];
  for (const [index, volunteer] of start.sample.volunteers.entries()) {
    const {sample,plan} = replanDemo(start.sample,volunteer.id);
    assert.equal(plan.meals,expected[index][0]);
    assert.equal(plan.meals + plan.unmet,125);
    assert.ok(plan.trips.every(trip => trip.volunteerId !== volunteer.id));
    assert.equal(sample.receipts.length,0);
    const trip = firstTrip(plan);
    assert.equal(recordDemoHandover(sample,trip).qty,expected[index][1]);
    assert.equal(sample.receipts.length,1);
    assert.throws(() => recordDemoHandover(sample,trip));
  }
  assert.equal(start.sample.receipts.length,0);
  assert.ok(start.sample.volunteers.every(volunteer => volunteer.available));
});

test('judge controls distinguish dispatch from handover and switch language in place', async () => {
  const source = await readFile(modulePath,'utf8');
  const elements = new Map();
  const document = {documentElement:{}, getElementById(id) {
    if (!elements.has(id)) elements.set(id, {
      addEventListener(event,handler) { this[event] = handler; },
      setAttribute() {}, focus() {}
    });
    return elements.get(id);
  }};
  vm.runInNewContext(source.replace(/^import .+\n/gm,''),{
    document, firstTrip, recordDemoHandover, replanDemo, startDemo,
    time, structuredClone
  });
  const click = id => elements.get(id).click();
  const scene = () => elements.get('scene').innerHTML;
  assert.match(scene(),/Meals are available/);
  click('next');
  assert.match(scene(),/85/);
  click('next');
  assert.match(scene(),/Still uncovered<\/dt><dd>35/);
  click('next');
  assert.match(scene(),/In transit<\/dt><dd>30/);
  assert.doesNotMatch(scene(),/Handed over<\/dt><dd>30/);
  click('next');
  assert.match(scene(),/Handed over<\/dt><dd>30/);
  click('language');
  assert.equal(document.documentElement.dir,'rtl');
  assert.match(scene(),/تم تسجيل عملية تسليم واحدة/);
  click('next');
  assert.match(scene(),/الوجبات متوفرة/);
});
