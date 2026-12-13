import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregateEvidence} from '../src/evidence.mjs';

test('evidence counts actual partial quantities, excludes cancelled stock and omits identifying fields',()=>{
 const report={date:'2026-12-12',records:[{kind:'needs',qty:15,name:'PRIVATE',lat:12.8}],assignments:[
  {status:'delivered',qty:50,delivered_qty:30,need_id:'same',proof_verified_at:'now',donor_name:'PRIVATE',proof:'SECRET'},
  {status:'delivered',qty:20,need_id:'same'},
  {status:'scheduled',qty:10,need_id:'other'},
  {status:'in_transit',qty:5,need_id:'other'},
  {status:'cancelled',qty:999,need_id:'never'}
 ]};
 const evidence=aggregateEvidence(report,'sample');
 assert.deepEqual(evidence.metrics,{scheduledMeals:10,inTransitMeals:5,recordedDeliveredMeals:50,codeConfirmedMeals:30,coordinatorRecordedMeals:20,recordedHandovers:2,recipientOrganizationRecordsReached:1,remainingRequestedMeals:15});
 assert.equal(evidence.dataType,'fictional_sample');
 assert.equal(evidence.independentlyVerified,false);
 assert.doesNotMatch(JSON.stringify(evidence),/PRIVATE|SECRET|12\.8|donor_name|need_id/);
 assert.match(evidence.limitations.join(' '),/fictional/);
});
test('live evidence remains organization-recorded and never claims unique beneficiaries or independent verification',()=>{
 const evidence=aggregateEvidence({date:'2026-12-12'},'live');
 assert.equal(evidence.dataType,'organization_recorded');
 assert.equal(evidence.metrics.recordedDeliveredMeals,0);
 assert.equal(evidence.independentlyVerified,false);
 assert.match(evidence.limitations.join(' '),/No unique beneficiary/);
});
