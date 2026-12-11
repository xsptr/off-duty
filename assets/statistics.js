// Private aggregates plus a short-lived receipt queue. No answer values are retained here.
import { outcome, roundGames } from "./results.js?v=20261210-9";
import { accepted } from "./engine.js";
export const wibDay = t => new Date(Number(t) + 7 * 3600000).toISOString().slice(0, 10);
export const counters = () => ({
	games: 0,
	points: 0,
	wins: 0,
	losses: 0,
	draws: 0,
	correct: 0,
	attempted: 0,
	matched: 0,
	rounds: 0,
	missions: 0,
	lines: 0,
	streak: 0,
	longest: 0
});
export function receipt(s, result, u, at) {
	let peers = Object.fromEntries(
		accepted(s)
			.filter(x => x !== u)
			.map(x => [x, true])
	);
	let row = {
		type: s.type,
		points: result.points[u],
		outcome: outcome(result, u, s.type),
		at,
		metric: result.metrics[u] || 0,
		played: result.played || 0,
		matches: result.matches || 0
	};
	if (s.type === "guess")
		row.attempted = accepted(s)[0] === u ? Math.floor(result.played / 2) : Math.ceil(result.played / 2);
	if (Object.keys(peers).length) row.peers = peers;
	return row;
}
const competitive = v => v === "win" || v === "loss" || v === "draw";
function bump(old, r) {
	let c = { ...counters(), ...old };
	c.games++;
	c.points += r.points;
	if (competitive(r.outcome)) {
		c[r.outcome === "win" ? "wins" : r.outcome === "loss" ? "losses" : "draws"]++;
		c.streak = r.outcome === "win" ? c.streak + 1 : 0;
		c.longest = Math.max(c.longest, c.streak);
	}
	c.rounds += r.played;
	if (r.type === "trivia" || r.type === "guess") {
		c.correct += r.metric;
		c.attempted += r.type === "guess" ? (r.attempted ?? Math.floor(r.played / 2)) : r.played;
	}
	if (r.type === "choice") c.matched += r.matches;
	if (r.type === "quest") c.missions += r.metric;
	if (r.type === "bingo") c.lines += r.metric;
	return c;
}
const arr = v => (Array.isArray(v) ? v.filter(Boolean) : Object.values(v || {}).filter(Boolean));
export const achievementLabels = {
	petty: "Petty Champion",
	mind: "Mind Reader",
	braincell: "Same Braincell",
	streak: "Unstoppable Nonsense",
	gabut: "Certified Gabut",
	trivia: "Big Brain Energy",
	bingo: "Chaos Collector",
	quest: "Side Quest Specialist",
	all: "Professionally Unserious",
	author: "Questionable Author"
};
export function addReceipt(state, id, r, now) {
	let s = state || {};
	if (s.processed?.[id]) return s;
	let a = {
		...s,
		version: (s.version || 0) + 1,
		totals: bump(s.totals, r),
		games: { ...s.games, [r.type]: bump(s.games?.[r.type], r) },
		rivals: { ...s.rivals },
		days: { ...s.days },
		achievements: { ...s.achievements },
		processed: { ...s.processed, [id]: true }
	};
	let day = wibDay(r.at),
		today = wibDay(now),
		cutoff = wibDay(now - 7 * 86400000);
	if (day >= cutoff && day <= today) a.days[day] = (a.days[day] || 0) + r.points;
	for (let d of Object.keys(a.days)) if (d < cutoff || d > today) delete a.days[d];
	let peers = Object.keys(r.peers || {});
	if (peers.length === 1) {
		let p = peers[0],
			old = a.rivals[p] || {},
			g = old.games?.[r.type] || {},
			next = bump(g, r),
			entry = { at: r.at, id, outcome: r.outcome },
			recent = [...arr(g.recent), entry].sort((x, y) => x.at - y.at || x.id.localeCompare(y.id)).slice(-10),
			totalRecent = [...arr(old.total?.recent), entry]
				.sort((x, y) => x.at - y.at || x.id.localeCompare(y.id))
				.slice(-10);
		a.rivals[p] = {
			...old,
			total: { ...bump(old.total, r), recent: totalRecent },
			games: { ...old.games, [r.type]: { ...next, recent } }
		};
	}
	let tests = {
		petty: a.totals.wins >= 10,
		mind: r.type === "guess" && r.metric > 0 && r.metric === (r.attempted ?? Math.floor(r.played / 2)),
		braincell: r.type === "choice" && r.played > 0 && r.matches === r.played,
		streak: a.totals.longest >= 5,
		gabut: a.totals.points >= 1000,
		trivia: r.type === "trivia" && r.played > 0 && r.metric === r.played,
		bingo: a.games.bingo?.lines >= 12,
		quest: a.games.quest?.missions >= 50,
		all: Object.keys(a.games).length >= 9
	};
	for (let [k, v] of Object.entries(tests)) if (v && !a.achievements[k]) a.achievements[k] = r.at;
	return a;
}
export function publicSummary(s) {
	return {
		version: s.version || 0,
		points: s.totals?.points || 0,
		games: s.totals?.games || 0,
		wins: s.totals?.wins || 0,
		days: s.days || {}
	};
}
export function awardAuthor(s, at) {
	if (s?.achievements?.author) return;
	return {
		...s,
		version: (s?.version || 0) + 1,
		totals: s?.totals || counters(),
		games: s?.games || {},
		achievements: { ...s?.achievements, author: at }
	};
}
