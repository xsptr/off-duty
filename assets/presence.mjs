export const PRESENCE_TTL = 3 * 60 * 1000;

// Legacy boolean/string entries have no timestamp. They cannot prove a tab is still open.
export function presenceState(records, now, ttl = PRESENCE_TTL) {
	let active = false;
	let background = false;
	for (const entry of Object.values(records || {})) {
		if (!entry || typeof entry !== "object") continue;
		const at = entry.updatedAt;
		if (typeof at !== "number" || !Number.isFinite(at) || at > now + 5000 || now - at > ttl) continue;
		if (entry.state === "active") active = true;
		if (entry.state === "background") background = true;
	}
	return active ? "active" : background ? "background" : "offline";
}
