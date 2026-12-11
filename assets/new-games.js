// Fresh prompts are kept separate so the original 1,050 entries retain their IDs.
import { extraGentleBanks } from "./new-game-extra.js?v=20261210-9";
export const newBanks = {
	story: [
		"Kalian menemukan catatan misterius di meja.", "Sebuah pesan salah kirim mengubah rencana malam ini.",
		"Lift berhenti di lantai yang tidak ada di gedung.", "Di kedai kopi, barista menyerahkan amplop tanpa nama.",
		"Playlist tiba-tiba memutar lagu yang belum pernah dibuat.", "Seekor kucing mengikuti kalian sepanjang jalan.",
		"Satu foto lama menampilkan kalian di tempat yang belum pernah dikunjungi.", "Tiket perjalanan datang tanpa tujuan.",
		"Hujan berhenti tepat saat kalian membuka pintu.", "Di saku jaket ada kunci kecil berwarna biru.",
		"Sebuah mesin penjual otomatis menawarkan satu permintaan.", "Pesan dari masa depan hanya berisi tiga kata."
	],
	sync: ["Tempat kabur sebentar", "Minuman penolong hari panjang", "Camilan tengah malam", "Warna suasana hari ini", "Lagu untuk perjalanan pulang", "Hewan yang mewakili kita", "Destinasi akhir pekan", "Makanan setelah lembur", "Kata untuk cuaca hujan", "Barang wajib saat jalan", "Nama kedai imajiner", "Emoji untuk hari ini"],
	radar: ["Seberapa sering kamu membuka chat hanya untuk melihat balasan?", "Seberapa spontan kamu menerima ajakan jalan?", "Seberapa besar kemungkinan kamu lupa waktu saat ngobrol?", "Seberapa suka kamu diberi kejutan kecil?", "Seberapa sering kamu menunda tidur demi satu episode lagi?", "Seberapa berani kamu mencoba menu yang belum dikenal?", "Seberapa nyaman kamu menikmati diam bersama?", "Seberapa sering kamu membuat rencana mendadak?", "Seberapa cepat kamu memilih tempat makan?", "Seberapa suka kamu mengirim meme random?", "Seberapa peka kamu pada perubahan suasana teman?", "Seberapa sering kamu bilang 'sebentar' padahal lama?"],
	plan: [
		["Ada waktu luang satu jam. Kalian akan...", "Cari makan", "Jalan tanpa tujuan", "Duduk dan cerita"],
		["Hujan tiba-tiba turun. Rencana cadangan?", "Cari kedai", "Main hujan", "Pulang dan nonton"],
		["Berangkat tanpa itinerary. Tujuan pertama?", "Tempat makan", "Taman", "Toko buku"],
		["Malam kosong tanpa tugas. Pilihanmu?", "Film", "Ngobrol", "Jajan"],
		["Ada tiket gratis. Mau ke mana?", "Konser", "Museum", "Taman hiburan"],
		["Kalian menemukan uang jajan ekstra. Dipakai untuk...", "Dessert", "Main game", "Ditabung"],
		["Tiba-tiba libur besok. Agenda?", "Tidur panjang", "Keluar kota", "Masak bareng"],
		["Satu tempat buka sampai larut. Mampir ke...", "Kafe", "Warung makan", "Bioskop"],
		["Harus pilih kegiatan tanpa layar. Pilihanmu?", "Jalan kaki", "Main kartu", "Ngobrol"],
		["Ada dua jam sebelum pulang. Kalian...", "Cari jajanan", "Lihat senja", "Keliling kota"]
	],
	reply: [
		["Dia bilang: 'Kok kamu tahu aku lagi butuh ditemani?'", "Aku hafal tanda-tandanya", "Kebetulan lewat", "Rahasia dong"],
		["Dia bilang: 'Kamu selalu punya alasan buat chat ya?'", "Iya, alasannya kamu", "Lagi gabut saja", "Itu kebetulan"],
		["Dia bertanya: 'Kangen, ya?'", "Sedikit. Mungkin banyak", "Menurutmu?", "Aku cuma cek sinyal"],
		["Dia bilang: 'Kalau jalan berdua, mau ke mana?'", "Ke tempat pilihanmu", "Cari makan dulu", "Bikin polling saja"],
		["Dia bertanya: 'Kenapa senyum sendiri?'", "Ingat obrolan kita", "Lihat meme", "Siapa yang senyum?"],
		["Dia bilang: 'Kamu perhatian banget hari ini.'", "Hari ini saja?", "Standar layanan", "Salah orang mungkin"],
		["Dia bertanya: 'Aku ganggu nggak?'", "Justru aku nunggu", "Tergantung snacknya", "Sedikit, bercanda"],
		["Dia bilang: 'Kita ngobrol sebentar saja, ya.'", "Sebentar versimu?", "Aku siap", "Pasang alarm dulu"]
	],
	fill: ["Kalau kita punya satu hari bebas, hal pertama yang kulakukan adalah ___.", "Pesan paling random yang ingin kukirim hari ini: ___.", "Nama tim kita seharusnya ___.", "Kalau mood hari ini jadi makanan, namanya ___.", "Rencana paling masuk akal saat bosan adalah ___.", "Hadiah kecil yang paling tidak terduga: ___.", "Kalau kita tersesat, kamu pasti akan ___.", "Judul film tentang obrolan kita: ___.", "Satu kebiasaan yang paling mudah dikenali dariku: ___.", "Alasan telat membalas yang paling kreatif: ___.", "Tempat paling pas untuk menghabiskan satu jam: ___.", "Kalimat pembuka cerita absurd kita: ___."]
};
for (const [type, entries] of Object.entries(extraGentleBanks)) newBanks[type].push(...entries);
export const newCategories = Object.fromEntries(Object.entries(newBanks).map(([k, a]) => [k, a.map(() => k === "reply" ? "flirty" : "casual")]));
export const playableGames = ["guess", "choice", "rps", "vote", "trivia", "story", "sync", "radar", "plan", "reply", "fill", "snake", "kotoba"];
export const gentleGames = ["story", "sync", "radar", "plan", "reply", "fill"];
