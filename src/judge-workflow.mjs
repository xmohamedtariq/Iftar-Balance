import {baseline, confirm, demo, optimize, time} from './engine.mjs';

export function startDemo() {
  const sample = demo();
  return {sample, reference: baseline(sample), initial: optimize(sample)};
}

export function replanDemo(sample, volunteerId) {
  const changed = structuredClone(sample);
  const volunteer = changed.volunteers.find(person => person.id === volunteerId);
  if (!volunteer?.available) throw new Error('Choose an available volunteer.');
  volunteer.available = false;
  return {sample: changed, plan: optimize(changed), volunteer};
}

export function firstTrip(plan) {
  return plan.trips.reduce((first, trip) => !first || trip.arrive < first.arrive ? trip : first, null);
}

export function recordDemoHandover(sample, trip) {
  return confirm(sample, trip, time(trip.arrive));
}
