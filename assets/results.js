import { accepted, bingoLines, boardState } from "./engine.js";
import { trivia, banks } from "./content.js?v=20261210-6";
import { gentleGames } from "./new-games.js?v=20261210-6";
export const roundGames = ["guess", "choice", "rps", "vote", "trivia", "kotoba", ...gentleGames];
const legacyLengths = { guess: 8, choice: 20, vote: 8, trivia: 10, quest: 12 };
export function questionIndex(s, r) {
	return s.questionIds?.[r] ?? r % (legacyLengths[s.type] || 1);
}
export function questionAt(s, r) {
	return s.customQuestions?.[r]?.data ?? banks[s.type]?.[questionIndex(s, r)];
}
export function taskList(s) {
	return s.questionIds ? Object.values(s.questionIds).map((_, i) => questionAt(s, i)) : banks.quest.slice(0, 12);
}

export function calculate(s, rounds = {}) {
	const p = accepted(s),
		points = Object.fromEntries(p.map(u => [u, 0])),
		metrics = { ...points },
		breakdown = [];
	let winners = [],
		matches = 0,
		played = 0;
	if (s.type === "snake") {
		const b = s.board;
		if (p.length !== 2 || b?.phase !== "done" || ![b.p0, b.p1].includes(30)) throw Error("Board is unfinished.");
		const winner = b.p0 === 30 ? p[0] : p[1];
		points[winner] = 15;
		metrics[winner] = 1;
		return { points, metrics, winners: [winner], played: b.turn, matches, breakdown };
	}
	if (["ttt", "connect"].includes(s.type)) {
		const w = s.type === "ttt" ? 3 : 7,
			b = boardState(s.moves, p, w, w === 3 ? 3 : 6, w === 3 ? 3 : 4);
		if (!b.done) throw Error("Board is unfinished.");
		winners = b.winner ? [b.winner] : p;
		for (const u of p) points[u] = b.winner ? (u === b.winner ? 15 : 0) : 5;
		return { points, metrics, winners, played: b.turn, matches, breakdown };
	}
	if (s.type === "bingo" || s.type === "quest") {
		for (const u of p) {
			metrics[u] =
				s.type === "bingo"
					? bingoLines(s.marks?.[u])
					: Object.entries(s.tasks?.[u] || {}).filter(([k, v]) => v && Number(k) >= 0 && Number(k) < taskList(s).length)
							.length;
			points[u] = metrics[u] * (s.type === "bingo" ? 25 : 10);
		}
	} else
		for (let r = 0; r < s.total; r++) {
			const a = rounds[r];
			if (!a || !p.every(u => a[u])) throw Error("Round " + (r + 1) + " is not complete.");
			let v = p.map(u => a[u].value),
				win = [];
			played++;
			if (gentleGames.includes(s.type)) {
				if ((s.type === "sync" || s.type === "fill") && v.every(x => typeof x === "string" && x.trim()) && v[0].trim().toLocaleLowerCase() === v[1].trim().toLocaleLowerCase()) matches++;
				if ((s.type === "plan" || s.type === "reply") && v[0] >= 0 && v[0] === v[1]) matches++;
				if (s.type === "radar" && v.every(x => x >= 0) && Math.abs(v[0] - v[1]) <= 2) matches++;
				breakdown.push({ values: v, winners: [] });
				continue;
			}
			if (s.type === "rps") {
				let d = (v[0] - v[1] + 3) % 3;
				if (d) win = [p[d === 1 ? 0 : 1]];
			}
			if (s.type === "guess" && v.every(x => x >= 0) && v[0] === v[1]) win = [p[1 - (r % 2)]];
			if (s.type === "choice" && v.every(x => x >= 0) && new Set(v).size === 1) {
				matches++;
				win = p;
			}
			if (s.type === "trivia" || s.type === "kotoba") win = p.filter((u, i) => v[i] === questionAt(s, r)?.[2]);
			if (s.type === "vote") for (const x of v) if (p[x]) metrics[p[x]]++;
			for (const u of win) {
				metrics[u]++;
				points[u] += s.type === "rps" || s.type === "choice" ? 5 : 10;
			}
			breakdown.push({ values: v, winners: win });
		}
	if (!["choice", "vote", "quest", ...gentleGames].includes(s.type))
		winners = p.filter(u => points[u] === Math.max(...Object.values(points)));
	return { points, metrics, winners, played, matches, breakdown };
}
export function outcome(result, u, type) {
	if (["choice", "vote", "quest", ...gentleGames].includes(type)) return "played";
	return result.winners.length === 1
		? result.winners[0] === u
			? "win"
			: "loss"
		: result.winners.includes(u)
			? "draw"
			: "loss";
}
