import { firebaseConfig, avatars, statuses } from "./config.js";
import { games, choices, guesses, polls, trivia, bingo, quests, nudges } from "./content.js";
import { list, ids, accepted, bingoLines, shuffled, boardState } from "./engine.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
	getAuth,
	onAuthStateChanged,
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	signOut,
	deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
	getDatabase,
	ref,
	get,
	set,
	update,
	push,
	onValue,
	serverTimestamp,
	runTransaction,
	onDisconnect,
	query,
	orderByChild,
	endAt
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
const el = document.querySelector("#app");
const esc = x =>
	String(x ?? "").replace(
		/[&<>"']/g,
		c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
	);
const btn = (label, action, arg = "", cls = "secondary") =>
	`<button class="${cls}" data-action="${action}" data-arg="${esc(arg)}">${esc(label)}</button>`;
const card = s => `<div class="card">${s}</div>`;
const heading = (e, h, d = "") =>
	`<div class="eyebrow">${esc(e)}</div><h1>${esc(h)}</h1>${d ? `<p class="muted">${esc(d)}</p>` : ""}`;
let auth,
	db,
	uid = "",
	me = null,
	people = {},
	presence = {},
	index = {},
	sessions = {},
	inbox = {},
	answerCache = {},
	unsubs = [],
	sessionUnsubs = {},
	screen = "home",
	gameId = "",
	selected = [],
	chosenGame = "guess",
	avatar = 0,
	registering = false,
	busy = false,
	error = "",
	portal = "login",
	connected = false,
	connectionRef = null,
	notice = "";
const CHAT_TTL = 8 * 60 * 60 * 1000;
let chatPeer = "",
	chatMessages = {},
	chatOff = null,
	chatError = "",
	chatTimer = null,
	serverOffset = 0,
	clockReady = false,
	cleaning = false;
const serverNow = () => Date.now() + serverOffset;
const chatPath = (a, b) => "chats/" + [a, b].sort().join("/");
function closeChat() {
	if (chatOff) chatOff();
	chatOff = null;
	chatPeer = "";
	chatMessages = {};
	chatError = "";
}
function stopChat() {
	closeChat();
	clearInterval(chatTimer);
	chatTimer = null;
	clockReady = false;
	serverOffset = 0;
}
function openChat(peer) {
	closeChat();
	chatPeer = peer;
	screen = "chat";
	chatOff = onValue(
		R(chatPath(uid, peer)),
		snap => {
			chatMessages = snap.val() || {};
			drawChat();
		},
		() => {
			chatError = "Chat tidak dapat diakses. Periksa Firebase Rules.";
			drawChat();
		}
	);
	render();
}
function drawChat() {
	let pane = el.querySelector("#chat-log");
	if (!pane || screen !== "chat") return;
	let nearBottom = pane.scrollHeight - pane.scrollTop - pane.clientHeight < 70;
	let rows = Object.entries(chatMessages)
		.filter(([k, m]) => clockReady && m.at > serverNow() - CHAT_TTL)
		.sort((a, b) => a[1].at - b[1].at || a[0].localeCompare(b[0]));
	pane.innerHTML = chatError
		? `<p class="error">${esc(chatError)}</p>`
		: rows.length
			? rows
					.map(
						([k, m]) =>
							`<div class="chat-bubble ${m.from === uid ? "mine" : "theirs"}"><div>${esc(m.text)}</div><small>${new Date(m.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small></div>`
					)
					.join("")
			: '<p class="muted center">No recent messages. Say something unnecessary.</p>';
	if (nearBottom) pane.scrollTop = pane.scrollHeight;
}
async function cleanChats() {
	if (cleaning || !uid || !me || !connected || !clockReady) return;
	cleaning = true;
	let self = uid;
	try {
		for (let peer of Object.keys(people).filter(p => p !== self)) {
			if (uid !== self || !me) break;
			let path = chatPath(self, peer);
			let snap = await get(query(R(path), orderByChild("at"), endAt(serverNow() - CHAT_TTL)));
			let patch = {};
			snap.forEach(m => {
				patch[m.key] = null;
			});
			if (Object.keys(patch).length && uid === self) await update(R(path), patch);
		}
	} catch (e) {
		console.warn("Chat cleanup:", e.code || e.message);
	} finally {
		cleaning = false;
	}
}
async function sendChat(form) {
	let peer = chatPeer,
		self = uid,
		field = form.elements.message,
		text = field.value.trim();
	if (!text || text.length > 500 || !peer || !connected) return;
	let button = form.querySelector("button");
	button.disabled = true;
	try {
		await set(push(R(chatPath(self, peer))), { from: self, text, at: serverTimestamp() });
		if (field.value.trim() === text) field.value = "";
	} catch (e) {
		chatError = "Pesan gagal dikirim. Coba lagi.";
		drawChat();
	} finally {
		button.disabled = false;
	}
}
const R = (p = "") => (p === "" ? ref(db) : ref(db, p));

const email = u => `${u.toLowerCase()}@playground.invalid`;
const name = u => people[u]?.name || (u === uid ? me?.name : "Player") || "Player";
const face = u => people[u]?.avatar || "🐱";
const watch = (p, fn) => {
	let off = onValue(
		R(p),
		s => fn(s.val()),
		e => {
			console.warn(p, e.code);
		}
	);
	unsubs.push(off);
	return off;
};
const stop = () => {
	stopChat();
	unsubs.forEach(f => f());
	unsubs = [];
	Object.values(sessionUnsubs)
		.flat()
		.forEach(f => f());
	sessionUnsubs = {};
	sessions = {};
	answerCache = {};
	index = {};
	people = {};
	presence = {};
	inbox = {};
	if (connectionRef) {
		set(connectionRef, null).catch(() => {});
		connectionRef = null;
	}
};
function fail(e) {
	error =
		e?.code === "PERMISSION_DENIED" || e?.code === "permission-denied"
			? "Akses ditolak. Periksa kode undangan, keanggotaan atau Firebase Rules."
			: e?.code?.startsWith("auth/")
				? "Login/registrasi gagal: " + e.code.replace("auth/", "")
				: e?.message || String(e);
	render();
}
async function act(fn) {
	if (busy) return;
	busy = true;
	error = "";
	try {
		await fn();
	} catch (e) {
		fail(e);
	} finally {
		busy = false;
		render();
	}
}
function portalView() {
	document.body.classList.add("locked");
	el.innerHTML = `<section class="portal fade"><div class="card center"><img src="assets/lock.svg" width="64" alt=""><div class="eyebrow">Restricted access</div><h1>Private access.</h1><p class="muted">${portal === "register" ? "Invitation-only registration." : "Enter your credentials to continue."}</p><form id="access" style="text-align:left">${portal === "register" ? `<label>Invitation code</label><input name="invite" inputmode="numeric" pattern="[0-9]{12}" required maxlength="12" autocomplete="off"><label>Display name</label><input name="display" required maxlength="30"><label>Avatar</label><select name="avatar">${avatars.map(a => `<option>${a}</option>`).join("")}</select>` : ""}<label>Username</label><input name="username" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}" autocapitalize="none" autocomplete="username"><label>Private code</label><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{8,16}" minlength="8" maxlength="16" required autocomplete="${portal === "register" ? "new-password" : "current-password"}"><p class="muted">8–16 digit angka. Gunakan angka acak.</p>${error ? `<p class="error">${esc(error)}</p>` : ""}<button class="full" ${busy ? "disabled" : ""}>${portal === "register" ? "Create account" : "Continue"}</button></form>${btn(portal === "register" ? "Back to login" : "I have an invitation code", "portal", "", "secondary full")}</div><p class="footer">Authorized visitors only.</p></section>`;
}
async function join(user) {
	stop();
	uid = user.uid;
	let m = (await get(R("members/" + uid))).val();
	if (!m || m.active !== true) {
		await signOut(auth);
		throw Error("Akun belum memiliki keanggotaan aktif. Hubungi pengelola.");
	}
	me = m;
	screen = "home";
	watch("members/" + uid, v => {
		if (!v?.active) {
			signOut(auth);
			return;
		}
		me = v;
		render();
	});
	watch("profiles", v => {
		people = v || {};
		render();
		cleanChats();
	});
	watch(".info/serverTimeOffset", v => {
		serverOffset = Number(v) || 0;
		clockReady = true;
		drawChat();
		cleanChats();
	});
	chatTimer = setInterval(() => {
		drawChat();
		cleanChats();
	}, 30000);
	watch("presence", v => {
		presence = v || {};
		render();
	});
	watch("userSessions/" + uid, v => {
		index = v || {};
		syncSessions();
		render();
	});
	watch("inbox/" + uid, v => {
		inbox = v || {};
		render();
	});
	watch(".info/connected", v => {
		connected = !!v;
		if (v) {
			cleanChats();
			connectionRef = push(R("presence/" + uid));
			onDisconnect(connectionRef)
				.remove()
				.then(() => set(connectionRef, true))
				.catch(console.warn);
		}
		render();
	});
	render();
}
function syncSessions() {
	for (let id of Object.keys(sessionUnsubs))
		if (!index[id]) {
			sessionUnsubs[id].forEach(f => f());
			delete sessionUnsubs[id];
			delete sessions[id];
		}
	for (let id of Object.keys(index))
		if (!sessionUnsubs[id]) {
			sessionUnsubs[id] = [
				onValue(
					R("sessions/" + id),
					s => {
						sessions[id] = s.val();
						if (s.val() && gameId === id && screen === "play") loadAnswers(id, s.val());
						render();
					},
					() => {}
				)
			];
		}
}
function loadAnswers(id, s) {
	if (
		!s ||
		s.status !== "active" ||
		s.members?.[uid] !== "accepted" ||
		!["guess", "choice", "rps", "vote", "trivia"].includes(s.type)
	)
		return;
	let key = id + ":" + (s.round || 0);
	if (answerCache[key]?.watching) return;
	answerCache[key] = { watching: true, mine: null, all: null, ready: {} };
	let a = answerCache[key];
	let p = `answers/${id}/${s.round || 0}`;
	sessionUnsubs[id]?.push(
		onValue(
			R(`${p}/${uid}`),
			snap => {
				a.mine = snap.val();
				render();
			},
			() => {}
		)
	);
	sessionUnsubs[id]?.push(
		onValue(
			R(`ready/${id}/${s.round || 0}`),
			snap => {
				a.ready = snap.val() || {};
				if (accepted(sessions[id] || s).every(u => a.ready[u]) && !a.revealing) {
					a.revealing = true;
					get(R(p))
						.then(x => {
							a.all = x.val();
							render();
						})
						.catch(() => {
							a.revealing = false;
						});
				}
				render();
			},
			() => {}
		)
	);
}
function sessionCard(id, s) {
	if (!s) return "";
	let state = s.members?.[uid];
	if (state === "declined") return "";
	return card(
		`<div class="row"><div class="avatar">${games[s.type]?.icon || "🎮"}</div><div class="grow"><b>${esc(games[s.type]?.name)}</b><div class="muted">${
			ids(s)
				.filter(x => x !== uid)
				.map(name)
				.map(esc)
				.join(", ") || "Solo"
		} · ${esc(s.status)}</div></div></div>${state === "invited" ? btn("Accept", "accept", id, "full") + btn("Decline", "decline", id, "secondary full") : btn("Open session", "open", id, "secondary full")}`
	);
}
function render() {
	if (!me || !uid) {
		portalView();
		return;
	}
	document.body.classList.remove("locked");
	let html = `<header><div><strong>on duty, off topic.</strong><div class="muted">${connected ? "Connected" : "Reconnecting…"}</div></div>${btn(face(uid) + " Profile", "nav", "profile")}</header>`;
	if (notice) html += `<div class="notice">${esc(notice)}</div>`;
	if (error) html += `<p class="error">${esc(error)}</p>`;
	if (screen === "home") {
		html += `<div class="hero">${heading("Questionable productivity club", `Who's gabut today?`, `Welcome, ${name(uid)}.`)}<div class="row between"><span>Responsibility: active.</span><span style="font-size:40px">🐱</span></div></div><h2>The usual suspects.</h2><div class="grid">${list(
			people
		)
			.map(([u, p]) =>
				card(
					`<div class="row"><div class="avatar">${esc(p.avatar)}</div><div class="grow"><b>${esc(p.name)}${u === uid ? " (you)" : ""}</b><div class="muted">${presence[u] ? "● " : "○ "}${esc(p.status || statuses[0])}</div></div></div>`
				)
			)
			.join("")}</div><h2>Your games.</h2>${
			Object.entries(sessions)
				.map(([id, s]) => sessionCard(id, s))
				.join("") || '<p class="muted">No unnecessary activities yet.</p>'
		}${btn("＋ Start a game", "nav", "games", "full")}`;
	}
	if (screen === "games") {
		html += heading("Choose your distraction", "Pick a game.");
		html += `<div class="grid">${list(games)
			.map(
				([k, g]) =>
					`<button class="tile" data-action="choose" data-arg="${k}"><span>${g.icon}</span>${g.name}<div class="muted">${g.min}–${g.max} players</div></button>`
			)
			.join("")}</div><h2 style="margin-top:24px">My sessions</h2>${list(sessions)
			.map(([id, s]) => sessionCard(id, s))
			.join("")}`;
	}
	if (screen === "invite") {
		let g = games[chosenGame];
		html +=
			heading(g.name, "Choose your accomplices.", `${selected.length + 1}/${g.max} players`) +
			list(people)
				.filter(([u]) => u !== uid)
				.map(([u, p]) =>
					card(
						`<div class="row"><div class="avatar">${esc(p.avatar)}</div><div class="grow">${esc(p.name)}</div>${btn(selected.includes(u) ? "✓" : "Invite", "select", u)}</div>`
					)
				)
				.join("") +
			btn("Create session", "create", "", "full") +
			btn("Back", "nav", "games", "secondary full");
	}
	if (screen === "play") {
		let s = sessions[gameId];
		html += btn("← Games", "nav", "games");
		html += s ? playView(gameId, s) : "<p>Loading session…</p>";
		if (s && accepted(s).length === 2 && accepted(s).includes(uid))
			html += btn(
				"Private chat",
				"chat",
				accepted(s).find(u => u !== uid),
				"secondary full"
			);
	}
	if (screen === "chat") {
		html +=
			btn("← People", "nav", "people") +
			heading("Private conversation", name(chatPeer), "Messages expire after 8 hours.") +
			`<div id="chat-log" class="chat-log" role="log" aria-live="polite"></div><form id="chat-form" class="chat-form"><label class="sr-only" for="chat-input">Message</label><input id="chat-input" name="message" maxlength="500" placeholder="Say something…" autocomplete="off" required><button>Send</button></form><p class="muted">Expired messages are hidden; cleanup runs while a participant is online.</p>`;
	}
	if (screen === "people") {
		html += heading("The usual suspects", "People.");
		html += list(people)
			.filter(([u]) => u !== uid)
			.map(([u, p]) =>
				card(
					`<div class="row"><div class="avatar">${esc(p.avatar)}</div><div class="grow"><b>${esc(p.name)}</b><div class="muted">${esc(p.status)}</div></div>${btn("Chat", "chat", u)}${btn("Nudge", "nudge", u)}</div>`
				)
			)
			.join("");
	}
	if (screen === "nudge") {
		html += heading("No particular reason", "Send a distraction.", name(gameId));
		html +=
			nudges.map((n, i) => btn(n, "sendNudge", i, "secondary full")).join("") +
			`<form id="note"><label>Private note</label><textarea name="message" maxlength="240" required></textarea><button class="full">Send note</button></form>`;
	}
	if (screen === "inbox") {
		html += heading("Incoming distractions", "Inbox.");
		html += list(sessions)
			.filter(([id, s]) => s?.members?.[uid] === "invited")
			.map(([id, s]) => sessionCard(id, s))
			.join("");
		html +=
			list(inbox)
				.reverse()
				.map(([id, m]) =>
					card(
						`<b>${esc(name(m.from))}</b><p>${esc(m.text)}</p><small>${m.at ? new Date(m.at).toLocaleString("id-ID") : ""}</small>${btn("Dismiss", "dismiss", id, "secondary full")}`
					)
				)
				.join("") || '<p class="muted">No messages.</p>';
	}
	if (screen === "ranks") {
		html += heading(
			"Your personal statistics",
			"Gabut report.",
			"Skor dihitung dari sesi yang dapat kamu akses, bukan ranking global."
		);
		let total = 0,
			finished = 0;
		for (let [id, s] of list(sessions)) {
			if (!s || s.members?.[uid] !== "accepted") continue;
			let pts = score(id, s);
			total += pts;
			if (s.status === "finished") finished++;
			html += card(`<b>${esc(games[s.type]?.name)}</b><p>${pts} points · ${esc(s.status)}</p>`);
		}
		html += `<div class="hero"><h1>${total} pts</h1><p>${finished} completed sessions</p><h2>We survived.</h2><p>Jam 8 yaa</p></div>`;
	}
	if (screen === "profile") {
		html += heading("Your unofficial identity", "Profile.");
		html += `<form id="profile"><label>Display name</label><input name="name" maxlength="30" required value="${esc(people[uid]?.name || me.name)}"><label>Avatar</label><select name="avatar">${avatars.map(a => `<option ${face(uid) === a ? "selected" : ""}>${a}</option>`).join("")}</select><label>Status</label><select name="status">${statuses.map(s => `<option ${people[uid]?.status === s ? "selected" : ""}>${esc(s)}</option>`).join("")}</select><button class="full">Save profile</button></form>${btn("Logout", "logout", "", "secondary full")}`;
	}
	html += `<nav>${[
		["home", "⌂", "Home"],
		["games", "♟", "Games"],
		["people", "♧", "People"],
		["inbox", "✉", "Inbox"],
		["ranks", "★", "Report"]
	]
		.map(
			([k, i, n]) =>
				`<button class="${screen === k ? "active" : ""}" data-action="nav" data-arg="${k}"><span>${i}</span>${n}</button>`
		)
		.join("")}</nav><p class="footer">Professionally responsible. Occasionally unserious.</p>`;
	if (screen === "chat" && el.querySelector("#chat-form")) {
		drawChat();
		return;
	}
	if (
		document.activeElement?.matches("input,textarea,select") &&
		el.contains(document.activeElement) &&
		!el.querySelector("#access")
	)
		return;
	el.innerHTML = html;
	if (screen === "chat") {
		drawChat();
		let pane = el.querySelector("#chat-log");
		if (pane) pane.scrollTop = pane.scrollHeight;
	}
}
function playView(id, s) {
	let g = games[s.type],
		p = accepted(s),
		r = s.round || 0,
		host = s.host === uid;
	let h = `<div class="hero">${heading("Private session", g.name, ids(s).map(name).join(" · "))}</div>`;
	if (s.members[uid] !== "accepted") return h + sessionCard(id, s);
	if (s.status === "pending") {
		h += ids(s)
			.map(u => card(`${esc(name(u))} · ${esc(s.members[u])}`))
			.join("");
		if (host && p.length >= g.min) h += btn("Start with accepted players", "start", id, "full");
		return h + '<p class="muted">Waiting for invitations.</p>';
	}
	if (s.status === "finished") return h + card("<h2>Session finished.</h2><p>Check your personal report.</p>");
	if (s.type === "ttt" || s.type === "connect") {
		let w = s.type === "ttt" ? 3 : 7,
			hh = s.type === "ttt" ? 3 : 6,
			b = boardState(s.moves, p, w, hh, w === 3 ? 3 : 4);
		h += `<p>${b.done ? (b.winner ? esc(name(b.winner)) + " wins!" : "A draw.") : esc(name(p[b.turn % 2])) + "'s turn"}</p><div class="board ${w === 7 ? "connect" : ""}" style="grid-template-columns:repeat(${w},1fr)">${b.b.map((v, i) => `<button data-action="move" data-arg="${w === 7 ? i % 7 : i}" ${b.done || p[b.turn % 2] !== uid || (w === 3 && v) || (w === 7 && b.b[i % 7]) ? "disabled" : ""}>${v ? (v === p[0] ? "✕" : "◯") : "·"}</button>`).join("")}</div>`;
		if (b.done && host) h += btn("Finish game", "finish", id, "full");
		return h;
	}
	if (s.type === "bingo") {
		let marks = s.marks?.[uid] || {},
			order = shuffled(id + uid, 24),
			labels = bingo.filter((_, i) => i !== 12);
		h +=
			`<p>${bingoLines(marks)} lines · Mark only what happened.</p><div class="board bingo" style="grid-template-columns:repeat(5,1fr)">${Array.from({ length: 25 }, (_, i) => `<button class="${i === 12 || marks[i] ? "marked" : ""}" data-action="mark" data-arg="${i}" ${i === 12 ? "disabled" : ""}>${esc(i === 12 ? "FREE" : labels[order[i > 12 ? i - 1 : i]])}</button>`).join("")}</div>` +
			p.map(u => card(`${esc(name(u))} · ${bingoLines(s.marks?.[u])} lines`)).join("");
		return h + (host ? btn("Finish game", "finish", id, "secondary full") : "");
	}
	if (s.type === "quest") {
		return (
			h +
			quests
				.map((q, i) =>
					card(`<p>${esc(q)}</p>${btn(s.tasks?.[uid]?.[i] ? "✓ Done" : "Complete", "task", i, "secondary full")}`)
				)
				.join("") +
			(host ? btn("Finish session", "finish", id, "full") : "")
		);
	}
	let a = answerCache[id + ":" + r] || {},
		q,
		opts;
	if (s.type === "guess") {
		let x = guesses[r % guesses.length];
		q = x[0];
		opts = x.slice(1);
		h += `<p class="muted">${uid === p[r % 2] ? "Answer for yourself" : "Guess " + esc(name(p[r % 2])) + "’s answer"}</p>`;
	} else if (s.type === "choice") {
		q = "This or that?";
		opts = choices[r % choices.length];
	} else if (s.type === "rps") {
		q = "Choose your weapon (of comedy).";
		opts = ["✊ Rock", "✋ Paper", "✌️ Scissors"];
	} else if (s.type === "vote") {
		q = polls[r % polls.length];
		opts = p.map(name);
	} else {
		let x = trivia[r % trivia.length];
		q = x[0];
		opts = x[1];
	}
	h += `<div class="eyebrow">Round ${r + 1} / ${s.total}</div><h2>${esc(q)}</h2>`;
	if (a.all) {
		h += p.map(u => card(`<b>${esc(name(u))}</b><p>${esc(opts[a.all[u]?.value] ?? "Skipped")}</p>`)).join("");
		if (s.type === "trivia") h += card("Correct: " + esc(opts[trivia[r % trivia.length][2]]));
		if (s.type === "guess" || s.type === "choice")
			h += card(
				p.every(u => a.all[u]?.value >= 0) && new Set(p.map(u => a.all[u]?.value)).size === 1
					? "Suspiciously in sync."
					: "Interesting plot twist."
			);
		if (s.type === "rps") {
			let d = (a.all[p[0]].value - a.all[p[1]].value + 3) % 3;
			h += card(d === 0 ? "Draw" : esc(name(p[d === 1 ? 0 : 1])) + " wins!");
		}
		if (host) h += btn(r + 1 >= s.total ? "Finish session" : "Next round", "next", id, "full");
		else h += '<p class="muted">Waiting for host.</p>';
	} else if (a.mine !== null && a.mine !== undefined) {
		h += card("<h2>Answer locked.</h2><p>Waiting for the other humans.</p>");
	} else {
		h += `<div class="options">${opts.map((o, i) => btn(o, "answer", i)).join("")}${s.type === "rps" ? "" : btn("Skip question", "answer", -1)}</div>`;
	}
	h += `<p class="muted">${Object.keys(a.ready || {}).length}/${p.length} answered. No timer.</p>`;
	return h;
}
function score(id, s) {
	if (s.type === "bingo") return bingoLines(s.marks?.[uid]) * 25;
	if (s.type === "quest") return Object.values(s.tasks?.[uid] || {}).filter(Boolean).length * 10;
	if (["ttt", "connect"].includes(s.type)) {
		let w = s.type === "ttt" ? 3 : 7,
			b = boardState(s.moves, accepted(s), w, w === 3 ? 3 : 6, w === 3 ? 3 : 4);
		return b.done ? (b.winner === uid ? 15 : b.winner ? 0 : 5) : 0;
	}
	let total = 0,
		p = accepted(s);
	for (let r = 0; r <= s.round; r++) {
		let key = id + ":" + r,
			a = answerCache[key]?.all;
		if (!a) {
			if (!answerCache[key]?.scoreFetch) {
				answerCache[key] ??= {};
				answerCache[key].scoreFetch = true;
				get(R(`answers/${id}/${r}`))
					.then(v => {
						answerCache[key].all = v.val();
						render();
					})
					.catch(() => {});
			}
			continue;
		}
		let v = a[uid]?.value;
		if (v == null || v < 0) continue;
		if (s.type === "guess" && uid !== p[r % 2] && v === a[p[r % 2]]?.value) total += 10;
		if (s.type === "choice" && p.every(u => a[u]?.value === v)) total += 5;
		if (s.type === "trivia" && v === trivia[r % trivia.length][2]) total += 10;
		if (s.type === "rps" && p.length === 2 && (v - a[p.find(u => u !== uid)]?.value + 3) % 3 === 1) total += 5;
	}
	return total;
}
el.addEventListener("submit", e => {
	e.preventDefault();
	let f = Object.fromEntries(new FormData(e.target));
	if (e.target.id === "chat-form") {
		sendChat(e.target);
		return;
	}
	if (e.target.id === "access") {
		act(async () => {
			if (portal === "login") {
				await signInWithEmailAndPassword(auth, email(f.username), f.pin);
				return;
			}
			registering = true;
			let user;
			try {
				let c = await createUserWithEmailAndPassword(auth, email(f.username), f.pin);
				user = c.user;
				let claim = {
					uid: user.uid,
					active: true,
					name: f.display.trim(),
					username: f.username.toLowerCase(),
					avatar: f.avatar,
					invite: f.invite
				};
				await update(R(""), {
					["inviteCodes/" + f.invite + "/claimedBy"]: user.uid,
					["members/" + user.uid]: claim,
					["profiles/" + user.uid]: { name: claim.name, avatar: claim.avatar, status: statuses[0] }
				});
				registering = false;
				await join(user);
			} catch (e) {
				if (user) {
					let m = await get(R("members/" + user.uid)).catch(() => null);
					if (!m?.exists()) await deleteUser(user).catch(() => {});
					await signOut(auth).catch(() => {});
				}
				registering = false;
				throw e;
			}
		});
	} else if (e.target.id === "profile") {
		act(async () => {
			await set(R("profiles/" + uid), { name: f.name.trim(), avatar: f.avatar, status: f.status });
			notice = "Profile updated.";
		});
	} else if (e.target.id === "note") {
		act(() => send(f.message));
	}
});
async function send(text) {
	await set(push(R("inbox/" + gameId)), { from: uid, text: text.trim().slice(0, 240), at: serverTimestamp() });
	notice = "Message sent.";
	screen = "people";
}
el.addEventListener("click", e => {
	let b = e.target.closest("[data-action]");
	if (!b) return;
	let a = b.dataset.action,
		x = b.dataset.arg;
	error = "";
	notice = "";
	if (a === "portal") {
		portal = portal === "login" ? "register" : "login";
		render();
		return;
	}
	if (!me) return;
	if (a === "chat") {
		openChat(x);
		return;
	}
	if (a === "nav") {
		if (screen === "chat") {
			closeChat();
			el.innerHTML = "";
		}
		screen = x;
		render();
		return;
	}
	if (a === "choose") {
		chosenGame = x;
		selected = [];
		screen = "invite";
		render();
		return;
	}
	if (a === "select") {
		selected = selected.includes(x)
			? selected.filter(u => u !== x)
			: selected.length < games[chosenGame].max - 1
				? [...selected, x]
				: selected;
		render();
		return;
	}
	if (a === "open") {
		gameId = x;
		screen = "play";
		loadAnswers(x, sessions[x]);
		render();
		return;
	}
	if (a === "nudge") {
		gameId = x;
		screen = "nudge";
		render();
		return;
	}
	act(async () => {
		let s = sessions[gameId];
		if (a === "logout") {
			await signOut(auth);
			return;
		}
		if (a === "create") {
			let g = games[chosenGame];
			if (selected.length + 1 < g.min) throw Error("Pilih lebih banyak pemain.");
			let id = push(R("sessions")).key,
				members = { [uid]: "accepted" };
			selected.forEach(u => (members[u] = "invited"));
			let obj = {
				host: uid,
				type: chosenGame,
				status: selected.length ? "pending" : "active",
				members,
				round: 0,
				playerCount: 1,
				roster: { 0: uid },
				total: chosenGame === "guess" || chosenGame === "vote" ? 8 : chosenGame === "rps" ? 5 : 10,
				createdAt: serverTimestamp()
			};
			let patch = { ["sessions/" + id]: obj };
			Object.keys(members).forEach(u => (patch[`userSessions/${u}/${id}`] = true));
			await update(R(""), patch);
			gameId = id;
			screen = "play";
			return;
		}
		if (a === "accept" || a === "decline") {
			await set(R(`sessions/${x}/members/${uid}`), a === "accept" ? "accepted" : "declined");
			return;
		}
		if (a === "start") {
			let z = sessions[x];
			let patch = {
				status: "active",
				playerCount: accepted(z).length,
				roster: Object.fromEntries(accepted(z).map((u, i) => [i, u]))
			};
			for (let u of ids(z)) if (z.members[u] === "invited") patch["members/" + u] = "declined";
			await update(R("sessions/" + x), patch);
			return;
		}
		if (a === "finish") {
			await set(R(`sessions/${x}/status`), "finished");
			return;
		}
		if (a === "next") {
			await update(R("sessions/" + x), s.round + 1 >= s.total ? { status: "finished" } : { round: s.round + 1 });
			return;
		}
		if (a === "move") {
			let w = s.type === "ttt" ? 3 : 7,
				b = boardState(s.moves, accepted(s), w, w === 3 ? 3 : 6, w === 3 ? 3 : 4);
			if (b.done || accepted(s)[b.turn % 2] !== uid) throw Error("Not your turn.");
			await set(R(`sessions/${gameId}/moves/${b.turn}`), { uid, pos: Number(x) });
			return;
		}
		if (a === "mark" || a === "task") {
			let path = `sessions/${gameId}/${a === "mark" ? "marks" : "tasks"}/${uid}/${x}`;
			await set(R(path), a === "task" ? true : !s.marks?.[uid]?.[x]);
			return;
		}
		if (a === "answer") {
			let r = s.round || 0;
			await update(R(""), {
				[`answers/${gameId}/${r}/${uid}`]: { value: Number(x) },
				[`ready/${gameId}/${r}/${uid}`]: true
			});
			return;
		}
		if (a === "sendNudge") {
			await send(nudges[Number(x)]);
			return;
		}
		if (a === "dismiss") {
			await set(R(`inbox/${uid}/${x}`), null);
			return;
		}
	});
});
if (firebaseConfig.apiKey.startsWith("PASTE")) {
	el.innerHTML =
		'<section class="portal"><h1>Configuration required.</h1><p>Isi assets/config.js dengan konfigurasi Firebase Web App. Lihat README.md.</p></section>';
} else {
	try {
		let app = initializeApp(firebaseConfig);
		auth = getAuth(app);
		db = getDatabase(app);
		onAuthStateChanged(auth, async u => {
			if (registering) return;
			if (!u) {
				stop();
				uid = "";
				me = null;
				portal = "login";
				render();
				return;
			}
			try {
				await join(u);
			} catch (e) {
				fail(e);
			}
		});
	} catch (e) {
		fail(e);
	}
}

document.addEventListener("visibilitychange", () => {
	if (!document.hidden) {
		drawChat();
		cleanChats();
	}
});
