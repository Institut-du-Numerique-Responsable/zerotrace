const DAY = 86_400_000;

// Below this many people, a figure could describe one person's request.
export const MIN_SAMPLE_SIZE = 10;

function median(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * Figures for one service, from the requests of people who agreed to share them.
 * Counts people, not requests: one person writing ten times is still one person.
 * A figure is null when too few people stand behind it.
 */
export function serviceStatistics(requests, minSampleSize = MIN_SAMPLE_SIZE) {
  const firstByPerson = new Map();
  for (const request of requests) {
    if (!request.sentAt) continue;
    const known = firstByPerson.get(request.userEmail);
    if (!known || request.sentAt < known.sentAt) firstByPerson.set(request.userEmail, request);
  }
  const sent = [...firstByPerson.values()];
  const delays = sent.filter((request) => request.repliedAt).map((request) => (request.repliedAt - request.sentAt) / DAY);
  return {
    responseRate: sent.length >= minSampleSize ? delays.length / sent.length : null,
    medianResponseDays: delays.length >= minSampleSize ? Math.round(median(delays)) : null,
  };
}
