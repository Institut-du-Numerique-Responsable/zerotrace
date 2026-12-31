import { emailFor } from "@unlock-my-data/sdk";

// Erasing these accounts could destroy evidence, and the tracking emails could
// reveal their use to someone close to the person.
const EXCLUDED_GROUPS = ["victims"];
// Nothing is ticked in advance here: the person picks each service.
const SENSITIVE_GROUPS = ["public", "health", "finance"];

const idsIn = (groups, names) =>
  new Set(groups.filter((group) => names.includes(group.id)).flatMap((group) => group.serviceIds));

/** Groups to display, with each service's default state. Takes the result of the SDK's loadDirectory(). */
export function listGroups({ services, groups }) {
  // A renamed group would silently lift these protections.
  for (const id of [...EXCLUDED_GROUPS, ...SENSITIVE_GROUPS]) {
    if (!groups.some((group) => group.id === id)) throw new Error(`Unlock My Data group not found: ${id}`);
  }
  const byId = new Map(services.map((service) => [service.id, service]));
  const excluded = idsIn(groups, EXCLUDED_GROUPS);
  const sensitive = idsIn(groups, SENSITIVE_GROUPS);
  return groups
    .filter((group) => !EXCLUDED_GROUPS.includes(group.id))
    .map((group) => ({
      id: group.id,
      label: group.label,
      services: group.serviceIds
        .filter((id) => byId.has(id) && !excluded.has(id))
        .map((id) => ({
          id,
          name: byId.get(id).name,
          preselected: !sensitive.has(id),
          hasEmail: emailFor(byId.get(id), "delete") !== null,
        })),
    }));
}

/**
 * Turns the person's selection into requests to send, and services to handle by hand.
 * Ids that listGroups does not offer are ignored, so a forged form cannot reach them.
 */
export function prepareRequests(directory, { serviceIds, userEmail, lang }) {
  const offered = new Set(listGroups(directory).flatMap((group) => group.services.map((service) => service.id)));
  const selected = new Set(serviceIds);
  const requests = [];
  const manual = [];
  for (const service of directory.services) {
    if (!selected.has(service.id) || !offered.has(service.id)) continue;
    const serviceEmail = emailFor(service, "delete");
    if (serviceEmail) {
      requests.push({ serviceId: service.id, serviceName: service.name, serviceEmail, userEmail, lang });
    } else {
      manual.push({ serviceId: service.id, serviceName: service.name });
    }
  }
  return { requests, manual };
}
