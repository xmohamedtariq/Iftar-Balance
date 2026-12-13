// Aggregate only records already scoped to one authorized operating window.
// No participant identifiers, names, coordinates, or codes leave this module.
export function aggregateEvidence(report, mode) {
  const trips = report.assignments || [];
  const delivered = trips.filter(t => t.status === 'delivered');
  const quantity = t => t.delivered_qty ?? t.qty;
  const total = rows => rows.reduce((n, t) => n + quantity(t), 0);
  const scheduled = trips.filter(t => t.status === 'scheduled');
  const inTransit = trips.filter(t => t.status === 'in_transit');
  const codeConfirmed = delivered.filter(t => t.proof_verified_at);
  return {
    schemaVersion: 1,
    serviceDate: report.date,
    dataType: mode === 'sample' ? 'fictional_sample' : 'organization_recorded',
    independentlyVerified: false,
    metrics: {
      scheduledMeals: scheduled.reduce((n, t) => n + t.qty, 0),
      inTransitMeals: inTransit.reduce((n, t) => n + t.qty, 0),
      recordedDeliveredMeals: total(delivered),
      codeConfirmedMeals: total(codeConfirmed),
      coordinatorRecordedMeals: total(delivered.filter(t => !t.proof_verified_at)),
      recordedHandovers: delivered.length,
      recipientOrganizationRecordsReached: new Set(delivered.map(t => t.need_id)).size,
      remainingRequestedMeals: (report.records || []).filter(r => r.kind === 'needs').reduce((n, r) => n + r.qty, 0)
    },
    definitions: {
      scheduledMeals: 'Reserved assignments not yet dispatched; not delivered.',
      inTransitMeals: 'Dispatched assignments without a recorded handover.',
      recordedDeliveredMeals: 'Actual recorded quantities from completed handovers; cancelled assignments and partner stock transfers are excluded.',
      codeConfirmedMeals: 'Subset of recorded handovers with a consumed one-time code, not an independent identity or food-safety audit.',
      recipientOrganizationRecordsReached: 'Distinct receiving organization records; not unique people served.',
      remainingRequestedMeals: 'Current recorded demand, which includes reserved requests and may change when records are edited.'
    },
    limitations: [
      ...(mode === 'sample' ? ['All quantities are fictional; this export is not evidence of real meals delivered.'] : []),
      'No unique beneficiary count or avoided-waste claim can be inferred from these totals.',
      'No field validation or causal improvement is established by this snapshot.'
    ]
  };
}
