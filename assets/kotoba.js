import { shuffled } from "./engine.js";
import { kotobaMaterials } from "./kotoba-data.js?v=20261210-9";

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

export const kotobaCategories = {
	all: "Semua materi", adjective: "Kata sifat", verb: "Kata kerja", irodori: "Daftar kosakata Irodori",
	aisatsu: "Aisatsu", hiragana: "Kosakata materi Hiragana", katakana: "Kosakata materi Katakana", custom: "Tambahanmu"
};

export function kotobaPool(extras = {}, category = "all") {
	const entries = kotobaBase.map(data => [data[0], data[1], data[2], data[3] || "", "adjective", "adjective"]);
	const seen = new Set(entries.map(data => data[0]));
	for (const group of ["verbs", "greetings", "hiragana", "katakana", "irodori"]) for (const data of kotobaMaterials[group]) {
		if (seen.has(data[0])) continue;
		seen.add(data[0]);
		entries.push(data);
	}
	const pool = entries.map((data, index) => ({ key: `b_${index}`, data }));
	for (const [id, word] of Object.entries(extras || {})) {
		if (!word || !kanaOnly(word.jp) || !word.romaji || !word.meaning) continue;
		if (seen.has(word.jp)) continue;
		seen.add(word.jp);
		pool.push({ key: `c_${id}`, data: [word.jp, word.romaji, word.meaning, word.note || "", "custom", "custom"] });
	}
	return category === "all" ? pool : pool.filter(q => q.data[4] === category);
}

export function kotobaQuestion(entry, pool, seed, direction = "meaning") {
	const [jp, romaji, meaning, note = "", category = "custom", group = category] = entry.data;
	const reverse = direction === "japanese";
	const answer = reverse ? jp : meaning;
	const seenAnswers = new Set();
	const candidates = pool.filter(q => {
		const value = reverse ? q.data[0] : q.data[2];
		if (q.key === entry.key || q.data[4] !== category || q.data[2] === meaning || value === answer || seenAnswers.has(value)) return false;
		seenAnswers.add(value);
		return true;
	});
	const nearby = candidates.filter(q => q.data[5] === group);
	const rest = candidates.filter(q => q.data[5] !== group);
	const shuffledNear = shuffled(seed + entry.key + ":near", nearby.length).map(i => nearby[i]);
	const shuffledRest = shuffled(seed + entry.key + ":rest", rest.length).map(i => rest[i]);
	let distractors = [...shuffledNear, ...shuffledRest].slice(0, 3).map(q => reverse ? q.data[0] : q.data[2]);
	if (distractors.length < 3) throw Error("Pilihan kotoba dalam kategori tidak cukup.");
	const options = shuffled(seed + ":options:" + entry.key, 4).map(i => [answer, ...distractors][i]);
	return [reverse ? meaning : jp, options, options.indexOf(answer), romaji, note, category, reverse ? "japanese" : "meaning"];
}

export function kotobaFields(picked, pool, sessionId, direction = "meaning") {
	return {
		total: picked.length,
		questionIds: picked.map(() => -1),
		...Object.fromEntries(picked.map((q, i) => [`customQuestions/${i}`, { id: q.key, data: kotobaQuestion(q, pool, sessionId, direction) }]))
	};
}
