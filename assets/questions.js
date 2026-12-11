import { banks, categories, modeLabels } from "./content.js?v=20261210-9";
import { shuffled } from "./engine.js";
export function modesFor(type) {
	return banks[type]
		? [
				...(categories[type].some(c => c !== "flirty") ? ["mixed"] : []),
				...new Set(categories[type]),
				...(["guess", "choice", "vote", "trivia", "quest"].includes(type) ? ["custom"] : [])
			]
		: [];
}
export function poolFor(type, mode, custom = []) {
	if (!banks[type]) return [];
	if (mode === "custom") return custom.filter(q => q.type === type).map(q => ({ key: "c_" + q.id, data: q.data }));
	return banks[type]
		.map((data, i) => ({ key: "b_" + i, index: i, data, category: categories[type][i] }))
		.filter(q => (mode === "mixed" ? q.category !== "flirty" : q.category === mode));
}
export function choosePool(pool, count, seed, old = {}) {
	let shuffledPool = shuffled(seed, pool.length).map(i => pool[i]),
		used = { ...(old.used || {}) };
	let fresh = shuffledPool.filter(q => !used[q.key]),
		picked;
	if (!fresh.length) {
		for (let q of pool) delete used[q.key];
		fresh = shuffledPool;
	}
	picked = fresh.slice(0, count);
	for (let q of picked) used[q.key] = true;
	return { picked, used };
}
export function selectionFields(picked) {
	return {
		total: picked.length,
		questionIds: picked.map(q => q.index ?? -1),
		...Object.fromEntries(
			picked.flatMap((q, i) => (q.index === undefined ? [[`customQuestions/${i}`, { id: q.key, data: q.data }]] : []))
		)
	};
}
export function questionCountForSession(type, requested, available) {
	return type === "story" ? Math.min(1, available) : Math.min(requested || 10, available);
}
export function selectionFieldsForSession(type, picked, requested) {
	const fields = selectionFields(picked);
	if (type === "story") fields.total = requested || 10;
	return fields;
}
export function customData(type, question, opts, correct) {
	let q = String(question || "")
			.trim()
			.slice(0, 180),
		a = opts.map(x =>
			String(x || "")
				.trim()
				.slice(0, 100)
		);
	if (type === "choice") {
		if (!a[0] || !a[1] || a[0] === a[1]) throw Error("Enter two different options.");
		return a.slice(0, 2);
	}
	if (!q) throw Error("Enter a question.");
	if (type === "vote" || type === "quest") return q;
	if (a.length !== 4 || a.some(x => !x) || new Set(a).size !== 4) throw Error("Enter four different options.");
	if (type === "guess") return [q, ...a];
	if (type === "trivia") {
		let i = Number(correct);
		if (!Number.isInteger(i) || i < 0 || i > 3) throw Error("Select the correct option.");
		return [q, a, i];
	}
	throw Error("Unknown question type.");
}
export function customLabel(q) {
	return typeof q.data === "string" ? q.data : q.type === "choice" ? q.data.join(" / ") : q.data[0];
}
