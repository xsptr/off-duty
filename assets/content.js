export const games = {
	guess: { name: "Guess My Answer", min: 2, max: 2, icon: "🧠", desc: "For research purposes." },
	choice: { name: "This or That", min: 2, max: 10, icon: "💬", desc: "Suspiciously similar brains." },
	bingo: { name: "PJTU Bingo", min: 2, max: 10, icon: "▦", desc: "Collect the chaos." },
	ttt: { name: "Tic Tac Toe", min: 2, max: 2, icon: "✕", desc: "Petty competition." },
	connect: { name: "Connect Four", min: 2, max: 2, icon: "🔴", desc: "Four in a row." },
	rps: { name: "Rock Paper Scissors", min: 2, max: 2, icon: "✌️", desc: "A very serious dispute." },
	vote: { name: "Most Likely To", min: 2, max: 10, icon: "🗳️", desc: "Unofficial survey." },
	trivia: { name: "Quick Trivia", min: 2, max: 10, icon: "💡", desc: "Brain activity optional." },
	quest: { name: "Side Quest", min: 1, max: 10, icon: "🧭", desc: "Absolutely unnecessary." }
};
Object.assign(games, {
	story: { name: "Sambung Cerita", min: 2, max: 2, icon: "📖", desc: "Satu cerita, dua penulis." },
	sync: { name: "Satu Frekuensi", min: 2, max: 2, icon: "📡", desc: "Pikirkan satu kata." },
	radar: { name: "Radar Kebiasaan", min: 2, max: 2, icon: "📍", desc: "Bandingkan kebiasaan kalian." },
	plan: { name: "Rencana Dadakan", min: 2, max: 2, icon: "🗺️", desc: "Pilihan spontan berdua." },
	reply: { name: "Rayu atau Mengelak", min: 2, max: 2, icon: "😉", desc: "Jawaban santai yang sedikit teasing." },
	fill: { name: "Isi Titik-Titik", min: 2, max: 2, icon: "✏️", desc: "Dua jawaban untuk satu kalimat." }
});
games.snake = { name: "Ular Tangga Mini", min: 2, max: 2, icon: "🎲", desc: "Jalan pelan, ngobrol santai." };
games.kotoba = { name: "Kotoba Kissa", min: 2, max: 2, icon: "🍵", desc: "Tebak arti kotoba berdua, tanpa kanji." };
export const choices = [
	["Ngopi", "Cari makan"],
	["Chat random", "Telfon malam"],
	["Film komedi", "Film misteri"],
	["Road trip", "Staycation"],
	["Pantai", "Gunung"],
	["Manis", "Asin"],
	["Pagi", "Malam"],
	["Rencana matang", "Spontan"],
	["Musik", "Podcast"],
	["Buku", "Film"],
	["Makan di luar", "Masak sendiri"],
	["Kopi", "Matcha"],
	["Hujan", "Cerah"],
	["Kucing", "Anjing"],
	["Jalan kaki", "Naik kendaraan"],
	["Nonton bioskop", "Nonton di rumah"],
	["Quality time", "Me time"],
	["Hadiah kecil", "Pesan personal"],
	["Chat panjang", "Voice note"],
	["Jam 8 yaa", "Jam 7 juga boleh"]
];
export const guesses = [
	["Habis bertugas, aku lebih pilih…", "Ngopi", "Makan", "Nonton", "Tidur"],
	["Kalau capek, aku lebih suka…", "Ditemani", "Dikasih makanan", "Sendiri", "Jalan-jalan"],
	["Effort yang paling menarik menurutku…", "Ingat hal kecil", "Kejutan", "Meluangkan waktu", "Bikin website"],
	["Minuman favoritku…", "Kopi", "Teh", "Air putih", "Jus"],
	["Liburan ideal…", "Pantai", "Gunung", "Kota", "Di rumah"],
	["Kalau bosan, aku biasanya…", "Chat", "Musik", "Game", "Tidur"],
	["Genre film favorit…", "Komedi", "Drama", "Misteri", "Aksi"],
	["Kalau dia bilang Jam 8 yaa…", "Telfon sebentar", "Sampai ngantuk", "Chat aja", "Jam 7 boleh"]
];
export const polls = [
	"Siapa paling mungkin sudah mikirin makan?",
	"Siapa paling mungkin bikin aplikasi karena gabut?",
	"Siapa paling mungkin punya playlist paling random?",
	"Siapa paling mungkin lupa kopi sampai dingin?",
	"Siapa paling mungkin menemukan tempat makan enak?",
	"Siapa paling mungkin membuat pantun spontan?",
	"Siapa paling mungkin memilih film terbaik?",
	"Siapa paling mungkin membawa snack ekstra?"
];
export const trivia = [
	["Planet terbesar?", ["Mars", "Jupiter", "Venus", "Bumi"], 1],
	["Berapa sisi segi enam?", ["4", "5", "6", "8"], 2],
	["Ibu kota Jepang?", ["Kyoto", "Osaka", "Tokyo", "Nara"], 2],
	["Simbol kimia emas?", ["Ag", "Au", "Fe", "Cu"], 1],
	["Laut terluas?", ["Atlantik", "Pasifik", "Hindia", "Arktik"], 1],
	["Hewan mamalia?", ["Hiu", "Paus", "Gurita", "Tuna"], 1],
	["Jumlah nada pada tangga nada diatonis?", ["5", "6", "7", "9"], 2],
	["Warna campuran biru dan kuning pada cat?", ["Hijau", "Ungu", "Merah", "Putih"], 0],
	["Benua terbesar?", ["Afrika", "Asia", "Eropa", "Australia"], 1],
	["Satuan arus listrik?", ["Volt", "Watt", "Ampere", "Ohm"], 2]
];
export const bingo = [
	"Kopi dingin",
	"Cek jam",
	"Cari colokan",
	"Bawa charger",
	"Menunggu sesi",
	"Mikir makan",
	"Minum air",
	"Cuaca panas",
	"Chat random",
	"Menguap",
	"Buka laptop",
	"Buka HP",
	"FREE SPACE",
	"Lihat jadwal",
	"Duduk lagi",
	"Minum kopi",
	"Baterai menipis",
	"Lapar",
	"Pindah kursi",
	"Sinyal lemot",
	"Selesai laporan",
	"Telepon masuk",
	"Ambil pulpen",
	"Lupa waktu",
	"Ingin pulang"
];
export const quests = [
	"Buat headline absurd tentang mood hari ini.",
	"Pilih lagu yang menggambarkan hari ini.",
	"Buat pantun dua baris tentang gabut.",
	"Rating minumanmu seperti kritikus kuliner.",
	"Temukan benda oren tanpa meninggalkan tugas.",
	"Deskripsikan hari ini dalam tiga emoji.",
	"Buat nama kedai kopi imajiner.",
	"Tulis satu rekomendasi film.",
	"Sebutkan tiga snack terbaik.",
	"Buat slogan untuk hari yang panjang.",
	"Ceritakan satu hal menyenangkan hari ini.",
	"Buat judul film tentang pekerjaan hari ini."
];
export const nudges = [
	"Oi, lagi ngapain?",
	"Jangan lupa ngopi.",
	"Gabut detection activated.",
	"Udah makan belum?",
	"Available for nonsense?",
	"Jam 8 yaa"
];

// V1.2 banks. V1.1 entries are kept at their original indices for migration.
import { extra, categories } from "./question-bank.js";
import { newBanks, newCategories } from "./new-games.js?v=20261210-9";
for (const [key, bank] of Object.entries({ guess: guesses, choice: choices, vote: polls, trivia, quest: quests }))
	bank.push(...extra[key]);
Object.assign(categories, newCategories);
export { categories };
export const banks = { guess: guesses, choice: choices, vote: polls, trivia, quest: quests, ...newBanks };
export const modeLabels = {
	mixed: "Mixed (non-flirty)",
	casual: "Casual & Fun",
	personal: "Getting to Know You",
	deep: "Beyond Small Talk",
	office: "Actually Working",
	absurd: "Absolute Nonsense",
	flirty: "Suspiciously Personal (opt-in)",
	entertainment: "Entertainment",
	science: "Science",
	geography: "Geography",
	culture: "Culture",
	technology: "Technology",
	logic: "Logic & Numbers",
	custom: "Custom Collection"
};
export const instructions = {
	guess:
		"Alternate roles. One player answers about themselves; the other guesses. Reveal together. Correct guess: +10. Skip is allowed.",
	choice:
		"Choose A or B. All participants must match on a non-skipped choice for +5 each. No winner: compare match rate.",
	bingo:
		"Mark only events you actually experienced. The center is free. Each horizontal, vertical or diagonal line gives +25. Host finishes.",
	ttt: "Alternate X and O on a 3 × 3 board. Three in a line wins; full board with no line is a draw. +15 win, +5 draw.",
	connect: "Alternate dropping a piece into one of seven columns. Four in a row wins; +15 win, +5 draw.",
	rps: "Five rounds. Rock beats scissors, scissors beats paper, paper beats rock. +5 per round won. Most round wins wins the match.",
	vote: "Vote for a player who fits the prompt. Results are revealed after everyone votes. No competition points. Skip is allowed.",
	trivia:
		"Choose one answer. Correct answers earn +10. Highest score wins; tied top scores share the result. No timer.",
	quest:
		"Complete optional missions honestly, only during free time. +10 per completed mission. Host finishes; no competitive winner."
};
Object.assign(instructions, {
	kotoba: "Pilih materi dan arah tebakan: kata Jepang ke arti Indonesia, atau arti Indonesia ke kata Jepang. Setiap jawaban benar +10 poin. Hasil dibuka setelah kalian berdua menjawab. Tanpa soal menulis atau membaca angka.",
	snake: "Dua pemain bergiliran. Lempar dadu, lihat hasilnya, lalu tekan Jalan. Tangga naik, ular turun. Pertanyaan muncul di kedua layar; pemain yang melangkah boleh menjawab atau melewati. Pertama mencapai petak 30 menang.",
	story: "Bergantian menulis satu kalimat untuk meneruskan cerita. Teman yang menunggu menekan Siap lanjut. Baca ceritanya di hasil akhir.",
	sync: "Tulis satu kata sesuai topik, lalu buka bersama. Setiap jawaban sama menambah hitungan frekuensi. Tanpa pemenang.",
	radar: "Masing-masing pilih angka 0–10 sesuai kebiasaan sendiri. Lihat jarak jawaban kalian setelah keduanya menjawab. Tanpa pemenang.",
	plan: "Pilih salah satu rencana spontan. Bandingkan hasilnya setelah keduanya memilih. Tanpa pemenang.",
	reply: "Pilih respons yang paling kamu suka. Tema teasing hanya dimainkan jika kalian berdua menerima undangan. Tanpa pemenang.",
	fill: "Isi bagian kosong dengan jawaban singkat. Lihat jawaban kalian berdua setelah terkunci. Tanpa pemenang."
});
