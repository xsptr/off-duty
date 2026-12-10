import { shuffled } from "./engine.js";

// Irodori A1 adjective list supplied for this project. Japanese prompts use kana only.
export const kotobaBase = [
	["かわいい", "kawaii", "lucu / gemas"], ["すき(な)", "suki", "suka"], ["きらい(な)", "kirai", "tidak suka"], ["すごい", "sugoi", "hebat"],
	["だいじょうぶ(な)", "daijoubu", "tidak apa-apa"], ["いい", "ii / yoi", "baik / bagus"], ["おいしい", "oishii", "enak / lezat"], ["ひろい", "hiroi", "luas"],
	["せまい", "semai", "sempit"], ["おおきい", "ookii", "besar"], ["ちいさい", "chiisai", "kecil"], ["あたらしい", "atarashii", "baru"],
	["ふるい", "furui", "lama / kuno"], ["しずか(な)", "shizuka", "tenang / sunyi"], ["うるさい", "urusai", "berisik"], ["きれい(な)", "kirei", "bersih / cantik"],
	["きたない", "kitanai", "kotor"], ["はやい", "hayai", "awal / cepat"], ["おそい", "osoi", "lambat / terlambat"], ["えらい", "erai", "mengagumkan"],
	["たのしい", "tanoshii", "menyenangkan"], ["ざんねん(な)", "zannen", "disayangkan"], ["たかい", "takai", "tinggi / mahal"], ["ひくい", "hikui", "rendah"],
	["やすい", "yasui", "murah"], ["にぎやか(な)", "nigiyaka", "ramai"], ["ほしい", "hoshii", "ingin (benda)"], ["かっこいい", "kakkoii", "keren"],
	["おもしろい", "omoshiroi", "menarik / menghibur"], ["たいへん(な)", "taihen", "berat / merepotkan"], ["まあまあ(な)", "maa maa", "biasa saja"],
	["おおい", "ooi", "banyak"], ["すくない", "sukunai", "sedikit"], ["あつい", "atsui", "panas (cuaca)", "Untuk cuaca atau udara yang panas."],
	["あたたかい", "atatakai", "hangat"], ["さむい", "samui", "dingin (cuaca)", "Untuk cuaca atau udara dingin."],
	["つめたい", "tsumetai", "dingin (benda)", "Untuk benda atau sentuhan dingin."], ["ながい", "nagai", "panjang"],
	["みじかい", "mijikai", "pendek"], ["とおい", "tooi", "jauh"], ["ちかい", "chikai", "dekat"]
];

export const kanaOnly = word => /^[\u3040-\u30ffー()・\s]+$/u.test(word);

export function kotobaPool(extras = {}) {
	const entries = kotobaBase.map((data, index) => ({ key: `b_${index}`, data }));
	for (const [id, word] of Object.entries(extras || {})) {
		if (!word || !kanaOnly(word.jp) || !word.romaji || !word.meaning) continue;
		entries.push({ key: `c_${id}`, data: [word.jp, word.romaji, word.meaning, word.note || ""] });
	}
	return entries;
}

export function kotobaQuestion(entry, pool, seed) {
	const [jp, romaji, meaning, note = ""] = entry.data;
	const distinct = pool.filter((q, i) => q.data[2] !== meaning && pool.findIndex(x => x.data[2] === q.data[2]) === i);
	const other = shuffled(seed + entry.key, distinct.length).map(i => distinct[i].data[2]);
	const options = shuffled(seed + ":options:" + entry.key, 4).map(i => [meaning, ...other.slice(0, 3)][i]);
	return [jp, options, options.indexOf(meaning), romaji, note];
}

export function kotobaFields(picked, pool, sessionId) {
	return {
		total: picked.length,
		questionIds: picked.map(() => -1),
		...Object.fromEntries(picked.map((q, i) => [`customQuestions/${i}`, { id: q.key, data: kotobaQuestion(q, pool, sessionId) }]))
	};
}
