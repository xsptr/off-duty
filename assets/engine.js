export const list = obj => Object.entries(obj || {});
export const ids = s => Object.keys(s.members || {});
export const accepted = s => {
	const p = ids(s).filter(u => s.members[u] === "accepted");
	const r = Object.values(s.roster || {});
	return s.status !== "pending" && r.length === p.length && r.every(u => p.includes(u)) ? r : p;
};
export const completeLine = (b, w, h, n) => {
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++) {
			let v = b[y * w + x];
			if (!v) continue;
			for (let [dx, dy] of [
				[1, 0],
				[0, 1],
				[1, 1],
				[-1, 1]
			]) {
				let xx = x + (n - 1) * dx,
					yy = y + (n - 1) * dy;
				if (xx < 0 || xx >= w || yy >= h) continue;
				if (Array.from({ length: n }, (_, i) => b[(y + i * dy) * w + x + i * dx]).every(c => c === v)) return v;
			}
		}
	return "";
};
export const bingoLines = marks => {
	let l = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => i * 5 + j));
	l.push(
		...Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => j * 5 + i)),
		[0, 6, 12, 18, 24],
		[4, 8, 12, 16, 20]
	);
	return l.filter(a => a.every(i => i === 12 || marks?.[i])).length;
};
export function shuffled(seed, n) {
	let a = Array.from({ length: n }, (_, i) => i),
		x = 2166136261;
	for (let c of seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
	for (let i = n - 1; i > 0; i--) {
		x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
		let j = x % (i + 1);
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
export function boardState(moves, players, w, h, n) {
	let b = Array(w * h).fill(""),
		winner = "",
		turn = 0;
	for (let [k, m] of list(moves).sort((a, b) => Number(a[0]) - Number(b[0]))) {
		if (winner || m.uid !== players[turn % 2]) break;
		let pos = m.pos;
		if (w === 7) {
			let col = pos;
			pos = -1;
			for (let y = h - 1; y >= 0; y--)
				if (!b[y * w + col]) {
					pos = y * w + col;
					break;
				}
		}
		if (pos < 0 || pos >= b.length || b[pos]) break;
		b[pos] = m.uid;
		turn++;
		winner = completeLine(b, w, h, n);
	}
	return { b, winner, turn, done: !!winner || b.every(Boolean) };
}
