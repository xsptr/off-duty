// Pure selection and animation math; spinning alone never creates a session.
export function wheelCandidates(games, available) {
	return available.filter(type => {
		const game = games[type];
		return game && game.min <= 2 && game.max >= 2;
	});
}
export function chooseWheel(candidates, previous = "", random = Math.random()) {
	const pool = candidates.length > 1 ? candidates.filter(type => type !== previous) : candidates;
	if (!pool.length) throw Error("Belum ada game untuk diputar.");
	return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, random) * pool.length))];
}
export function wheelAngle(current, index, count) {
	const step = 360 / count;
	const target = (360 - (index + .5) * step + 360) % 360;
	return current + 4 * 360 + (target - current % 360 + 360) % 360;
}
