const safeCallLink = value => {
	try {
		const url = new URL(value);
		return url.protocol === "https:" && url.hostname === "call.whatsapp.com" && /^\/voice\/[A-Za-z0-9]+$/.test(url.pathname) && !url.search && !url.hash ? url.href : "";
	} catch { return ""; }
};

let overlay = null, escapeHandler = null, afterClose = null;

export function closeSurprise(notify = true) {
	if (!overlay) return;
	overlay.remove();
	overlay = null;
	if (escapeHandler) document.removeEventListener("keydown", escapeHandler);
	escapeHandler = null;
	document.body.classList.remove("surprise-open");
	const callback = afterClose;
	afterClose = null;
	if (notify && callback) callback();
}

export const surpriseIsOpen = () => !!overlay;

export function showSurprise(callLink, senderName = "seseorang", onClose = null) {
	const link = safeCallLink(callLink);
	if (!link || overlay) return false;
	let step = 0, choice = "", ending = "";
	const replies = {
		"Keluar sebentar": "Menarik. Aku juga kebetulan belum menentukan tujuan.",
		"Ngobrol sampai lupa waktu": "Pilihan yang agak berbahaya. Aku biasanya susah berhenti kalau obrolannya cocok.",
		"Pura-pura sibuk": "Baiklah. Aku akan pura-pura percaya kalau kamu benar-benar sibuk."
	};
	const action = (label, code, secondary = false) =>
		`<button type="button" class="surprise-action${secondary ? " secondary" : ""}" data-surprise="${code}">${label}</button>`;
	overlay = document.createElement("div");
	afterClose = onClose;
	overlay.className = "surprise-overlay";
	overlay.innerHTML = `<section class="surprise-sheet" role="dialog" aria-modal="true" aria-label="Catatan kecil"><div class="surprise-top"><span>catatan kecil<span aria-hidden="true">.</span></span><button type="button" data-surprise="close" aria-label="Tutup catatan">✕</button></div><svg class="surprise-sky" viewBox="0 0 132 74" aria-hidden="true" focusable="false"><path d="M91 7a31 31 0 1 0 28 48A35 35 0 0 1 91 7Z" fill="currentColor"/><path d="M27 12l2.5 7.5L37 22l-7.5 2.5L27 32l-2.5-7.5L17 22l7.5-2.5L27 12ZM50 39l1.7 5.3L57 46l-5.3 1.7L50 53l-1.7-5.3L43 46l5.3-1.7L50 39ZM14 48l1.4 4.6L20 54l-4.6 1.4L14 60l-1.4-4.6L8 54l4.6-1.4L14 48Z" fill="currentColor"/></svg><div class="surprise-content" aria-live="polite"></div><div class="surprise-foot"><span>Untuk yang kebetulan mampir.</span><span class="surprise-dots" aria-hidden="true"></span></div></section>`;
	const content = overlay.querySelector(".surprise-content");
	const render = () => {
		const screens = [
			`<p class="surprise-kicker">Ada catatan dari ${escapeHTML(senderName)}</p><h2>Ini bukan <em>undangan.</em></h2><p class="surprise-lead">Cuma halaman kecil yang kebetulan sampai ke kamu. Kebetulannya jangan dipikirkan terlalu jauh.</p><div class="surprise-note"><small>CATATAN 01</small><p>Tapi kalau penasaran, boleh dibuka.</p><span>Tidak ada pertanyaan sulit. Sepertinya.</span>${action("Buka catatannya", "next")}</div>`,
			`<p class="surprise-kicker">Pertanyaan yang sangat biasa</p><h2>Satu jam <em>kosong.</em></h2><p class="surprise-lead">Kalau hari ini mendadak punya satu jam tanpa rencana, kamu akan pilih yang mana?</p><div class="surprise-note"><small>CATATAN 02</small><p>Cuma satu pilihan. Aku tidak akan menilai.</p>${action("Keluar sebentar", "choose:Keluar sebentar")}${action("Ngobrol sampai lupa waktu", "choose:Ngobrol sampai lupa waktu", true)}${action("Pura-pura sibuk", "choose:Pura-pura sibuk", true)}</div>`,
			`<p class="surprise-kicker">Oke, jawabanmu tercatat</p><h2>Agak <em>menarik.</em></h2><p class="surprise-lead">Aku cuma mencoba menebak. Sepertinya tebakanku tidak terlalu meleset.</p><div class="surprise-note"><small>CATATAN 03</small><p>${escapeHTML(replies[choice] || "Kebetulan yang cukup menarik.")}</p><span>Tenang, ini tetap bukan undangan. Mungkin.</span>${action("Lanjut sedikit", "next")}</div>`,
			`<p class="surprise-kicker">Catatan terakhir, janji</p><h2>Kalau begitu, <em>bagaimana?</em></h2><p class="surprise-lead">Aku bisa menyebutnya rencana. Kamu boleh menyebutnya kebetulan.</p><div class="surprise-note"><small>CATATAN 04</small><p>${ending === "yes" ? "Oke. Kalau masih ada waktu, kita lanjut cerita sebentar?" : ending ? "Alibinya sederhana: cuma mau memastikan satu hal lewat suara." : "Baik. Kita sebut saja kebetulan yang direncanakan."}</p><span>${ending ? "Tidak perlu lama. Aku cuma ingin dengar ceritamu." : "Aku ada satu ide kecil. Tapi keputusan menyebutnya ajakan ada di kamu."}</span>${ending ? action("Lanjut cerita sebentar", "call") : action("Anggap ini ajakan", "end:yes") + action("Aku butuh alibi dulu", "end:maybe", true)}</div>`
		];
		content.innerHTML = `<div class="surprise-enter">${screens[step]}</div>`;
		overlay.querySelector(".surprise-dots").innerHTML = Array.from({ length: 4 }, (_, i) => `<i class="${i === step ? "on" : ""}"></i>`).join("");
	};
	overlay.addEventListener("click", event => {
		const code = event.target.closest("[data-surprise]")?.dataset.surprise;
		if (!code) return;
		if (code === "close") { closeSurprise(); return; }
		if (code === "call") { window.location.assign(link); return; }
		if (code === "next") step = Math.min(step + 1, 3);
		if (code.startsWith("choose:")) { choice = code.slice(7); step = 2; }
		if (code.startsWith("end:")) ending = code.slice(4);
		render();
	});
	escapeHandler = event => {
		if (event.key === "Escape" && overlay) closeSurprise();
	};
	document.addEventListener("keydown", escapeHandler);
	document.body.append(overlay);
	document.body.classList.add("surprise-open");
	render();
	overlay.querySelector('[data-surprise="close"]')?.focus();
	return true;
}

export { safeCallLink };

function escapeHTML(value) {
	return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&#39;" })[char]);
}
