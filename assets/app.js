import { calculate, outcome, roundGames, questionIndex, questionAt, taskList } from "./results.js?v=20261210-9";
import { playableGames, gentleGames } from "./new-games.js?v=20261210-9";
import { wheelCandidates, chooseWheel, wheelAngle } from "./game-wheel.js";
import { greetingFor, themeFor } from "./greeting.js?v=20261215-3";
import { kanaOnly, kotobaPool, kotobaFields, kotobaCategories } from "./kotoba.js?v=20261210-9";
import {
	ladders,
	snakes,
	legacyPrompts,
	promptSquares,
	promptForBoard,
	initialBoard,
	squares,
	rolledBoard,
	movedBoard,
	answeredBoard
} from "./snake.js?v=20261216-5";
import { quickReactions, reactionOptions, nextReaction } from "./chat-reactions.js?v=20261222-1";
import { presenceState } from "./presence.mjs?v=20261228-1";
import { stickers, stickerById, stickerSvg } from "./stickers.js?v=20261222-1";
import {
	addReceipt,
	receipt,
	counters,
	publicSummary,
	wibDay,
	achievementLabels,
	awardAuthor
} from "./statistics.js?v=20261210-9";
import {
	modesFor,
	poolFor,
	choosePool,
	questionCountForSession,
	selectionFieldsForSession,
	customData,
	customLabel
} from "./questions.js?v=20261210-9";
import { firebaseConfig, avatars, statuses } from "./config.js";
import { showSurprise, closeSurprise, surpriseIsOpen, safeCallLink } from "./surprise.js?v=20261215-3";
import {
	games,
	choices,
	guesses,
	polls,
	trivia,
	bingo,
	quests,
	nudges,
	banks,
	modeLabels,
	instructions
} from "./content.js?v=20261222-1";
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
const chatPinIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8l-1.2 5 3 3v2H6v-2l3-3L8 3ZM12 13v8"/></svg>`;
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
	finishedAnswers = {},
	lastRevealShown = new Set(),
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
	presenceReady = false,
	presenceHeartbeat = null,
	specialInvites = {},
	specialPeer = "",
	specialClaiming = false,
	notice = "";
let stats = {},
	statsReady = false,
	pendingStats = {},
	leaderboard = {},
	customMine = {},
	customCommunity = {},
	customKotoba = {},
	drafts = {},
	alerts = {},
	prefs = { sound: false, quiet: false },
	seenAlerts = new Set(),
	alertsReady = false,
	finalizing = new Set(),
	cleanupBusy = false,
	aggregateBusy = false,
	peerForStats = "",
	roundCount = 10,
	mode = "mixed",
	source = "personal",
	rematchOf = "",
	questionType = "guess",
	wheelResult = "",
	wheelSpinning = false,
	wheelRotation = 0,
	wheelTimer = null,
	kotobaHint = "",
	kotobaCategory = "all",
	kotobaDirection = "meaning",
	kotobaListCategory = "all",
	kotobaSearch = "",
	kotobaVisible = 40,
	homeGreeting = "";
const DAY = 86400000;
const defaultPrefs = {
	sound: false,
	quiet: false,
	chat: true,
	nudge: true,
	note: true,
	invite: true,
	activity: true,
	achievement: true,
	victorySound: true
};
const socialTypes = ["chat", "note", "nudge"];
const alertText = {
	chat: "A little distraction.",
	nudge: "You've been nudged.",
	note: "Someone left you a little something.",
	invite: "Someone needs a worthy opponent.",
	rematch: "This isn't over.",
	accept: "Challenge accepted.",
	turn: "The ball is in your court.",
	answered: "Someone's waiting for you.",
	result: "The results are in.",
	achievement: "Unnecessary achievement unlocked."
};
let audio;
function tone(type) {
	if (
		!prefs.sound ||
		prefs.quiet ||
		!audio ||
		audio.state !== "running" ||
		type === "answered" ||
		(type === "result" && !prefs.victorySound)
	)
		return;
	try {
		let o = audio.createOscillator(),
			g = audio.createGain();
		o.frequency.value = type === "nudge" ? 440 : type === "result" ? 880 : 660;
		g.gain.setValueAtTime(0.045, audio.currentTime);
		g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
		o.connect(g);
		g.connect(audio.destination);
		o.start();
		o.stop(audio.currentTime + 0.2);
	} catch {}
}
document.addEventListener(
	"pointerdown",
	() => {
		try {
			audio ??= new (window.AudioContext || window.webkitAudioContext)();
			audio.resume().catch(() => {});
		} catch {}
	},
	{ passive: true }
);
function toast(text, type, key) {
	if (prefs.quiet || document.hidden || !allowedAlert(type)) return;
	let t = document.createElement("div");
	t.className = "v12-toast";
	t.setAttribute("role", "status");
	t.textContent = text;
	if (key) {
		let b = document.createElement("button");
		b.textContent = "Open";
		b.className = "secondary";
		b.onclick = () => {
			t.remove();
			act(() => readAlert(key));
		};
		t.append(b);
	}
	document.body.append(t);
	tone(type);
	setTimeout(() => t.remove(), 4000);
}
const alertTTL = a => (socialTypes.includes(a.type) ? CHAT_TTL : DAY);
const liveAlerts = () => list(alerts).filter(([k, a]) => clockReady && a.at > serverNow() - alertTTL(a));
const unread = () => liveAlerts().filter(([k, a]) => !a.readAt).length;
const unreadPeer = u => liveAlerts().filter(([k, a]) => a.type === "chat" && a.from === u && !a.readAt).length;
const unreadChats = () => liveAlerts().filter(([, a]) => a.type === "chat" && !a.readAt).length;
const unreadInbox = () => liveAlerts().filter(([, a]) => ["nudge", "note"].includes(a.type) && !a.readAt).length;
const navSection = s =>
	({
		chat: "people",
		nudge: "people",
		versus: "people",
		surpriseSend: "people",
		invite: "games",
		play: "games",
		questions: "profile",
		kotobaBank: "games"
	})[s] || s;
function relativeTime(timestamp) {
	if (!Number.isFinite(Number(timestamp)) || Number(timestamp) <= 0) return "Waktu belum tersedia";
	const seconds = Math.max(0, Math.floor((serverNow() - Number(timestamp)) / 1000));
	if (seconds < 60) return "Baru saja";
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes} menit lalu`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours} jam lalu`;
	const days = Math.floor(hours / 24);
	return days < 7
		? `${days} hari lalu`
		: new Date(Number(timestamp)).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}
function updateRelativeTimes() {
	for (const time of el.querySelectorAll("time[data-relative-at]"))
		time.textContent = relativeTime(Number(time.dataset.relativeAt));
}
const notificationTitles = {
	chat: "Pesan baru",
	nudge: "Sapaan kecil",
	note: "Catatan pribadi",
	invite: "Ajakan bermain",
	rematch: "Main lagi?",
	accept: "Undangan diterima",
	turn: "Giliran bermain",
	answered: "Jawaban masuk",
	result: "Hasil permainan",
	achievement: "Pencapaian baru"
};
function notificationCard(k, a) {
	return `<article class="inbox-card ${a.readAt ? "" : "unread"}"><div class="inbox-card-head"><b>${esc(notificationTitles[a.type] || "Aktivitas baru")}</b><time data-relative-at="${Number(a.at) || 0}">${esc(relativeTime(a.at))}</time></div><p>${esc(a.from === uid ? "Aktivitasmu" : name(a.from))} · ${esc(alertText[a.type] || "Ada kabar baru.")}</p>${btn("Buka", "readAlert", k, "inbox-open")}</article>`;
}
const allowedAlert = t =>
	prefs[
		["invite", "rematch", "accept"].includes(t) ? "invite" : ["turn", "answered", "result"].includes(t) ? "activity" : t
	] !== false;
function claimToast(k) {
	try {
		let key = "odot-toast:" + uid,
			old = JSON.parse(localStorage.getItem(key) || "[]");
		if (old.includes(k)) return false;
		localStorage.setItem(key, JSON.stringify([...old, k].slice(-120)));
	} catch {}
	return true;
}
function refreshBell() {
	let b = el.querySelector('[data-action="nav"][data-arg="notifications"]');
	if (b) b.textContent = "🔔 " + unread();
	for (const [section, count] of [
		["people", unreadChats()],
		["inbox", unreadInbox()]
	]) {
		const button = el.querySelector(`.bottom-nav [data-arg="${section}"]`);
		if (!button) continue;
		const icon = button.querySelector(".nav-icon");
		if (!icon) continue;
		let badge = icon.querySelector(".nav-badge");
		if (count && !badge) {
			badge = document.createElement("b");
			badge.className = "nav-badge";
			badge.setAttribute("aria-hidden", "true");
			icon.append(badge);
		}
		if (badge) {
			if (count) badge.textContent = count > 9 ? "9+" : String(count);
			else badge.remove();
		}
		button.setAttribute(
			"aria-label",
			`${section === "people" ? "People" : "Inbox"}${count ? `, ${count} ${section === "people" ? "pesan baru" : "nudge atau catatan baru"}` : ""}`
		);
	}
}
function alertUpdate(v) {
	alerts = v || {};
	for (let [k, a] of list(alerts)) {
		if (!seenAlerts.has(k)) {
			seenAlerts.add(k);
			if (
				alertsReady &&
				clockReady &&
				a.at > serverNow() - alertTTL(a) &&
				!a.readAt &&
				!(a.type === "chat" && (screen === "chat" || roomChatEl) && chatPeer === a.from) &&
				claimToast(k)
			)
				toast(alertText[a.type] + " " + (a.from === uid ? "" : name(a.from)), a.type, k);
		}
	}
	alertsReady = true;
	refreshBell();
	if (screen === "chat" || roomChatEl) markChatRead();
	if (screen === "inbox") markInboxRead();
	render();
}
function alertPatch(peer, type, refId, patch, key = "") {
	let k = key || push(R("notifications/" + peer)).key;
	patch["notifications/" + peer + "/" + k] = { from: uid, type, refId, at: serverTimestamp() };
}
async function markChatRead() {
	if ((screen !== "chat" && !roomChatEl) || !chatPeer || document.hidden) return;
	let p = {};
	for (let [k, a] of liveAlerts())
		if (!a.readAt && a.type === "chat" && a.from === chatPeer) p[k + "/readAt"] = serverTimestamp();
	if (Object.keys(p).length) await update(R("notifications/" + uid), p).catch(() => {});
}
let markingInboxRead = false;
async function markInboxRead() {
	if (screen !== "inbox" || document.hidden || markingInboxRead) return;
	let patch = {};
	for (const [k, a] of liveAlerts())
		if (!a.readAt && ["nudge", "note"].includes(a.type)) patch[k + "/readAt"] = serverTimestamp();
	if (!Object.keys(patch).length) return;
	markingInboxRead = true;
	try {
		await update(R("notifications/" + uid), patch);
	} catch {
	} finally {
		markingInboxRead = false;
	}
}
async function readAlert(k) {
	let a = alerts[k];
	if (!a) return;
	if (!a.readAt) await set(R("notifications/" + uid + "/" + k + "/readAt"), serverTimestamp()).catch(() => {});
	if (a.type === "chat") {
		if (a.at > serverNow() - CHAT_TTL) openChat(a.from);
		else notice = "Message expired.";
	} else if (a.type === "achievement") {
		closeChat();
		screen = "ranks";
	} else if (["invite", "rematch", "accept", "turn", "answered", "result"].includes(a.type)) {
		closeChat();
		if (sessions[a.refId] && !expired(sessions[a.refId])) {
			gameId = a.refId;
			screen = "play";
			loadAnswers(gameId, sessions[gameId]);
		} else {
			screen = "games";
			notice = "Session is no longer available.";
		}
	} else {
		closeChat();
		screen = "inbox";
	}
}
async function aggregate() {
	if (aggregateBusy || !uid || !connected || !clockReady) return;
	aggregateBusy = true;
	let self = uid;
	try {
		let rows = (await get(R("pendingStats/" + self))).val() || {},
			path = R("playerStats/" + self);
		for (let [id, row] of list(rows).sort((a, b) => a[1].at - b[1].at || a[0].localeCompare(b[0]))) {
			if (self !== uid) break;
			let tx = await runTransaction(path, old => addReceipt(old, id, row, serverNow()), { applyLocally: false });
			if (!tx.committed) continue;
			await set(R("pendingStats/" + self + "/" + id), null);
		}
		if (self !== uid) return;
		let fresh = (await get(path)).val();
		if (fresh) {
			await runTransaction(
				R("leaderboard/" + self),
				old => (!old || old.version <= fresh.version ? publicSummary(fresh) : undefined),
				{ applyLocally: false }
			);
		}
	} catch (e) {
		console.warn("Statistics pending:", e.code || e.message);
	} finally {
		aggregateBusy = false;
	}
}
async function finalize(id, s, legacy = false) {
	if (finalizing.has(id) || !connected || !clockReady || !uid || s.members?.[uid] !== "accepted" || s.statsQueued)
		return;
	let self = uid;
	finalizing.add(id);
	try {
		let rounds = {};
		if (roundGames.includes(s.type))
			for (let r = 0; r < s.total; r++) rounds[r] = (await get(R("answers/" + id + "/" + r))).val();
		let result = calculate(s, rounds);
		if (self !== uid) return;
		let at = serverTimestamp(),
			base = "sessions/" + id + "/",
			patch = { [base + "finishedAt"]: at, [base + "result"]: result, [base + "statsQueued"]: true };
		if (!legacy) patch[base + "status"] = "finished";
		for (let u of accepted(s)) {
			patch["pendingStats/" + u + "/" + id] = receipt(s, result, u, at);
			if (u !== uid && !legacy) alertPatch(u, "result", id, patch, "result_" + id);
		}
		await update(R(), patch);
		aggregate();
	} catch (e) {
		if (!legacy && sessions[id]?.status !== "finished") throw e;
		console.warn("Legacy result retained:", e.code || e.message);
	} finally {
		finalizing.delete(id);
	}
}
async function finishGame(id, s) {
	return finalize(id, s, false);
}
function maybeFinish(id, s) {
	if (s?.status !== "active" || s.members?.[uid] !== "accepted" || !connected || !clockReady || !s.version) return;
	if (s.type === "snake" && s.board?.phase === "done") finalize(id, s).catch(() => {});
	else if (["ttt", "connect"].includes(s.type)) {
		let w = s.type === "ttt" ? 3 : 7;
		if (boardState(s.moves, accepted(s), w, w === 3 ? 3 : 6, w === 3 ? 3 : 4).done) finalize(id, s).catch(() => {});
	}
}
function roundLabel(s, r, v) {
	if (v < 0) return "Skipped";
	if (s.type === "story" || s.type === "sync" || s.type === "fill") return v;
	let q = questionAt(s, r);
	if (s.type === "radar") return v + "/10";
	if (s.type === "plan" || s.type === "reply") return q?.[v + 1];
	if (s.type === "rps") return ["✊ Rock", "✋ Paper", "✌️ Scissors"][v];
	if (s.type === "vote") return name(accepted(s)[v]);
	if (s.type === "trivia" || s.type === "kotoba") return q?.[1]?.[v];
	if (s.type === "guess") return q?.[v + 1];
	return q?.[v];
}
function resultView(id, s) {
	let z = s.result;
	if (!z)
		return card(
			"<h2>Session finished.</h2><p>Legacy result is being recovered. Incomplete older games are retained, not deleted.</p>"
		);
	let p = accepted(s),
		w = Object.values(z.winners || {}),
		title = gentleGames.includes(s.type)
			? s.type === "story"
				? "Cerita kalian selesai."
				: "Momen berdua selesai."
			: s.type === "choice"
				? "Same braincell?"
				: s.type === "vote"
					? "The people have spoken."
					: s.type === "quest"
						? "Mission accomplished."
						: w.length === 1
							? name(w[0]) + " wins!"
							: w.length === p.length
								? "A draw."
								: "Joint winners: " + w.map(name).join(", ");
	let rank = [...p].sort((a, b) => (s.type === "vote" ? z.metrics[b] - z.metrics[a] : z.points[b] - z.points[a])),
		hero = `<div class="hero result-hero ${w.includes(uid) && w.length === 1 ? "victory" : w.length === 1 ? "defeat" : "draw"}"><div class="eyebrow">Final results · ${esc(games[s.type].name)}</div><div class="result-icon">${w.length === 1 ? "🏆" : s.type === "choice" ? "💬" : s.type === "quest" ? "🧭" : "✨"}</div><h1>${esc(title)}</h1>${s.type === "choice" ? `<p>${z.matches}/${z.played} matching rounds · ${z.played ? Math.round((z.matches / z.played) * 100) : 0}% in sync</p>` : gentleGames.includes(s.type) ? `<p>${z.played} bagian${s.type === "story" ? " cerita" : " · " + z.matches + " jawaban dekat atau sama"}</p>` : ""}${gentleGames.includes(s.type) ? `<p>${p.map(u => esc(name(u))).join(" & ")}</p>` : rank.map(u => `<div class="result-row"><span>${esc(face(u))} ${esc(name(u))}${w.includes(u) ? " ★" : ""}</span><strong>${z.points[u]} pts</strong><small>${s.type === "rps" ? z.metrics[u] + " round wins" : s.type === "vote" ? z.metrics[u] + " votes" : s.type === "guess" || s.type === "trivia" || s.type === "kotoba" ? z.metrics[u] + " correct" : s.type === "bingo" ? z.metrics[u] + " lines" : s.type === "quest" ? z.metrics[u] + " missions" : ""}</small></div>`).join("")}</div>`;
	if (["ttt", "connect"].includes(s.type)) {
		let n = s.type === "ttt" ? 3 : 7,
			b = boardState(s.moves, p, n, n === 3 ? 3 : 6, n === 3 ? 3 : 4);
		hero += card(
			`<p>${b.turn} moves · final board</p><div class="board" style="grid-template-columns:repeat(${n},1fr)">${b.b.map(v => `<button disabled>${v ? (v === p[0] ? "✕" : "◯") : "·"}</button>`).join("")}</div>`
		);
	}
	if (s.type === "snake" && s.board)
		hero += card(
			`<h3>Papan terakhir</h3><p>${esc(name(accepted(s)[0]))}: ${s.board.p0}/30 · ${esc(name(accepted(s)[1]))}: ${s.board.p1}/30</p><small>${s.board.turn} giliran selesai</small>`
		);
	let rows = list(z.breakdown)
		.map(([r, b]) => {
			let q = questionAt(s, +r);
			return card(
				`<b>${gentleGames.includes(s.type) ? "Bagian" : "Round"} ${Number(r) + 1}</b>${q && s.type !== "choice" && !(s.type === "story" && Number(r)) ? `<p>${esc(typeof q === "string" ? q : q[0])}</p>` : ""}<p>${p
					.map((u, i) => ({ u, i }))
					.filter(({ u }) => s.type !== "story" || u === p[Number(r) % 2])
					.map(({ u, i }) => esc(name(u)) + ": " + esc(roundLabel(s, +r, b.values[i]) ?? "—"))
					.join(
						" · "
					)}</p>${s.type === "trivia" || s.type === "kotoba" ? `<small>Correct: ${esc(q?.[1]?.[q?.[2]])}${s.type === "kotoba" ? " · " + esc(q?.[3]) : ""}</small>` : ""}<small>${
					Object.values(b.winners || {})
						.map(name)
						.map(esc)
						.join(", ") || "—"
				}</small>`
			);
		})
		.join("");
	return (
		hero +
		(p.length === 2
			? versus(
					p.find(u => u !== uid),
					s.type
				)
			: "") +
		rows +
		(playableGames.includes(s.type) ? btn("Rematch", "rematch", id, "full") : "") +
		btn("Back to lobby", "nav", "games", "secondary full")
	);
}
function versus(peer, type) {
	let c = (type ? stats.rivals?.[peer]?.games?.[type] : stats.rivals?.[peer]?.total) || counters(),
		recent = Object.values(c.recent || {});
	return card(
		`<h3>All-time VS · ${esc(name(peer))}</h3><p><b>${c.wins || 0}</b> wins · <b>${c.losses || 0}</b> losses · <b>${c.draws || 0}</b> draws</p><small>${c.games || 0} shared sessions · streak ${c.streak || 0} · best ${c.longest || 0}</small>${c.wins + c.losses + c.draws ? `<p>${Math.round((c.wins / (c.wins + c.losses + c.draws)) * 100)}% win rate</p>` : ""}${c.rounds && type === "choice" ? `<p>${Math.round((c.matched / c.rounds) * 100)}% all-time match rate</p>` : ""}${c.attempted ? `<p>${Math.round((c.correct / c.attempted) * 100)}% accuracy</p>` : ""}${recent.length ? `<div class="recent">${recent.map(r => `<span class="${esc(r.outcome)}">${{ win: "W", loss: "L", draw: "D", played: "·" }[r.outcome]}</span>`).join("")}</div>` : ""}`
	);
}
function expired(s) {
	if (!s || !clockReady) return false;
	let now = serverNow();
	return (
		(s.status === "finished" && s.statsQueued && s.finishedAt && s.finishedAt <= now - DAY) ||
		(s.status === "pending" && s.createdAt && s.createdAt <= now - DAY) ||
		(s.status === "active" && (s.lastActivity || s.createdAt) && (s.lastActivity || s.createdAt) <= now - 7 * DAY)
	);
}
async function maintenance() {
	if (cleanupBusy || !uid || !connected || !clockReady) return;
	cleanupBusy = true;
	let self = uid;
	try {
		await aggregate();
		for (let [id, s] of list(sessions)) {
			if (self !== uid) break;
			if (!s) continue;
			if (s.status === "finished" && !s.statsQueued && s.members?.[uid] === "accepted") await finalize(id, s, true);
			if (expired(s) && (s.status !== "finished" || s.statsQueued)) {
				let patch = { ["sessions/" + id]: null, ["answers/" + id]: null, ["ready/" + id]: null };
				for (let u of ids(s)) patch["userSessions/" + u + "/" + id] = null;
				await update(R(), patch).catch(() => {});
			}
		}
		for (let [k, a] of list(alerts))
			if (a.at <= serverNow() - alertTTL(a)) await set(R("notifications/" + self + "/" + k), null).catch(() => {});
		for (let [k, m] of list(inbox))
			if (m.at <= serverNow() - CHAT_TTL) await set(R("inbox/" + self + "/" + k), null).catch(() => {});
	} catch (e) {
		console.warn("Maintenance:", e.code || e.message);
	} finally {
		cleanupBusy = false;
	}
}
function currentCustom() {
	let collection = source === "community" ? customCommunity : source === "session" ? drafts : customMine;
	return list(collection).map(([id, q]) => ({ ...q, id }));
}
async function selectQuestions(id, s, p) {
	if (s.type === "kotoba") {
		const pool = kotobaPool(customKotoba, s.kotobaCategory || "all");
		const count = Math.min(s.requestedRounds || 5, pool.length);
		let picked = choosePool(pool, count, id).picked;
		if (p.length === 2) {
			const path = "questionUsage/" + [...p].sort().join("/") + "/kotoba";
			const tx = await runTransaction(
				R(path),
				old => {
					const choice = choosePool(pool, count, id, old || {});
					return { used: choice.used, last: choice.picked.map(q => q.key), reservation: id };
				},
				{ applyLocally: false }
			);
			if (!tx.committed) throw Error("Kotoba tidak berhasil dipesan.");
			picked = Object.values(tx.snapshot.val().last || {}).map(key => pool.find(q => q.key === key));
			if (!picked.length || picked.length > count || picked.some(q => !q))
				throw Error("Kotoba pilihan tidak tersedia.");
		}
		return kotobaFields(picked, pool, id, s.kotobaDirection || "meaning");
	}
	let pool = poolFor(s.type, s.mode || "mixed", Object.values(s.customCandidates || {}));
	// A story uses one opening prompt across all turns.
	let count = questionCountForSession(s.type, s.requestedRounds, pool.length);
	if (!count) throw Error("No questions in this category.");
	let pick = choosePool(pool, count, id).picked;
	if (p.length === 2 && s.mode !== "custom") {
		let path = "questionUsage/" + [...p].sort().join("/") + "/" + s.type,
			tx = await runTransaction(
				R(path),
				old => {
					let data = choosePool(pool, count, id, old || {});
					return { used: data.used, last: data.picked.map(q => q.key), reservation: id };
				},
				{ applyLocally: false }
			);
		if (!tx.committed) throw Error("Question reservation failed.");
		let keys = Object.values(tx.snapshot.val().last || {});
		pick = keys.map(k => pool.find(q => q.key === k)).filter(Boolean);
		if (!pick.length || pick.length > count || pick.length !== keys.length)
			throw Error("Question reservation could not be verified.");
	}
	return selectionFieldsForSession(s.type, pick, s.requestedRounds);
}
function applyFields(obj, fields) {
	for (let [k, v] of Object.entries(fields)) {
		if (k.startsWith("customQuestions/")) {
			obj.customQuestions ??= {};
			obj.customQuestions[k.split("/")[1]] = v;
		} else obj[k] = v;
	}
	return obj;
}
function questionSettings() {
	if (chosenGame === "kotoba")
		return card(
			`<h3>Kotoba Kissa</h3><p>${kotobaPool(customKotoba, kotobaCategory).length} kotoba tersedia · tanpa kanji.</p><label>Materi</label><div class="options kotoba-categories">${Object.entries(
				kotobaCategories
			)
				.map(([key, label]) => btn((kotobaCategory === key ? "✓ " : "") + label, "kotobaCategory", key))
				.join(
					""
				)}</div><label>Arah tebakan</label><div class="options">${btn((kotobaDirection === "meaning" ? "✓ " : "") + "Tebak arti Indonesia", "kotobaDirection", "meaning")}${btn((kotobaDirection === "japanese" ? "✓ " : "") + "Tebak kata Jepang", "kotobaDirection", "japanese")}</div><p>Ronde: ${roundCount}</p><div class="options">${[5, 10, 15, 20].map(n => btn(String(n), "roundCount", n, roundCount === n ? "" : "secondary")).join("")}</div><p class="muted">Jika sisa kata belum cukup, sesi dipersingkat agar belum ada pengulangan.</p>${btn("Lihat / tambah kotoba", "nav", "kotobaBank", "secondary full")}`
		);
	let ms = modesFor(chosenGame);
	if (!ms.length) return "";
	let n =
		mode === "custom" ? currentCustom().filter(q => q.type === chosenGame).length : poolFor(chosenGame, mode).length;
	return card(
		`<h3>Question setup</h3><div class="options">${ms.map(m => btn((mode === m ? "✓ " : "") + modeLabels[m], "questionMode", m)).join("")}</div>${mode === "custom" ? `<p>Collection</p>${["personal", "community", "session"].map(v => btn((source === v ? "✓ " : "") + v, "questionSource", v)).join("")}${btn("Question Lab", "nav", "questions", "full")}` : ""}<p>${n} questions available${mode === "flirty" ? " · Explicit consent required. Mixed excludes this mode." : ""}</p><p>${chosenGame === "quest" ? "Missions" : "Rounds"}: ${roundCount}</p>${[5, 10, 15, 20].map(n => btn(String(n), "roundCount", n, roundCount === n ? "" : "secondary")).join("")}<p class="muted">Sesi dapat lebih singkat ketika sisa soal belum cukup, agar prompt yang sama tidak terulang.</p>`
	);
}
function questionLab() {
	let options = ["guess", "choice", "vote", "trivia"];
	return (
		heading("Question lab", "Ask something unnecessary.") +
		btn("Return to game setup", "nav", "invite", "secondary full") +
		`<form id="question-form"><label>Game</label><select name="type" id="question-type">${options.map(k => `<option value="${k}" ${k === questionType ? "selected" : ""}>${esc(games[k].name)}</option>`).join("")}</select><label>Visibility</label><select name="visibility"><option value="session">This session only</option><option value="personal">Personal collection</option><option value="community">Community pool (visible to all members)</option></select><div id="question-fields">${questionFields(questionType)}</div><button class="full">Add question</button></form>` +
		["session", "personal", "community"]
			.map(
				v =>
					`<h2>${v}</h2>` +
					list(v === "session" ? drafts : v === "personal" ? customMine : customCommunity)
						.map(([id, q]) =>
							card(
								`<b>${esc(games[q.type]?.name)}</b><p>${esc(customLabel(q))}</p>${v !== "community" || q.owner === uid ? btn("Delete", "deleteQuestion", v + ":" + id) : ""}`
							)
						)
						.join("")
			)
			.join("")
	);
}
function questionFields(type) {
	return (
		(type !== "choice"
			? '<label>Question / mission</label><textarea name="question" maxlength="180" required></textarea>'
			: "") +
		(["guess", "choice", "trivia"].includes(type)
			? Array.from(
					{ length: type === "choice" ? 2 : 4 },
					(_, i) => `<label>Option ${i + 1}</label><input name="o${i}" maxlength="100" required>`
				).join("")
			: "") +
		(type === "trivia"
			? '<label>Correct answer</label><select name="correct">' +
				[0, 1, 2, 3].map(i => `<option value="${i}">${i + 1}</option>`).join("") +
				"</select>"
			: "")
	);
}
const CHAT_TTL = 8 * 60 * 60 * 1000;
const CHAT_IMAGE_MAX = 200000;
let chatPeer = "",
	chatMessages = {},
	chatLoaded = false,
	chatPin = "",
	chatPinOff = null,
	chatDraft = "",
	stickerPanelOpen = false,
	stickerPack = "Kucing",
	chatStickerBusy = false,
	reactionExpanded = false,
	chatReplyKey = "",
	chatReactionKey = "",
	chatReactionBusy = false,
	chatPhotoOverlay = null,
	chatPhotoMessageKey = "",
	chatPhotoTrigger = null,
	chatPhotoUnderlay = null,
	chatPhotoUnderlayWasInert = false,
	chatImageDraft = "",
	chatImageBusy = false,
	chatImageError = "",
	chatImageRequest = 0,
	chatOff = null,
	typingOff = null,
	typingRef = null,
	typingReady = false,
	peerTyping = {},
	typingIdleTimer = null,
	typingDisplayTimer = null,
	lastTypingWrite = 0,
	roomChatEl = null,
	chatError = "",
	chatTimer = null,
	serverOffset = 0,
	clockReady = false,
	cleaning = false,
	chatClearing = false;
const serverNow = () => Date.now() + serverOffset;
const timeIcons = {
	morning: { symbol: "☀", label: "Pagi", color: "#fff8ed" },
	day: { symbol: "✺", label: "Siang", color: "#f8f7ef" },
	night: { symbol: "☾", label: "Malam", color: "#1c2333" }
};
function applyTimeTheme() {
	const theme = themeFor(serverNow());
	document.documentElement.dataset.timeTheme = theme;
	const color = document.querySelector('meta[name="theme-color"]');
	if (color) color.content = timeIcons[theme].color;
	const icon = document.querySelector(".time-brand-icon");
	if (icon) icon.textContent = timeIcons[theme].symbol;
	return theme;
}
function homeSky(theme) {
	const scenes = {
		morning:
			'<circle cx="86" cy="51" r="22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M86 12v12m0 54v12M47 51h12m54 0h12M58 23l9 9m38 38 9 9m0-56-9 9M67 70l-9 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M11 92h109" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
		day: '<circle cx="86" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="4"/><path d="M86 8v10m0 64v10M44 50h10m64 0h10M56 20l8 8m44 44 8 8m0-60-8 8M64 72l-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
		night:
			'<path d="M94 12a37 37 0 1 0 29 58A43 43 0 0 1 94 12Z" fill="currentColor"/><path d="M24 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9ZM45 57l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6ZM11 69l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5 1.5-5Z" fill="currentColor"/>'
	};
	return `<svg class="home-sky" viewBox="0 0 132 110" aria-hidden="true" focusable="false">${scenes[theme]}</svg>`;
}
const chatPath = (a, b) => "chats/" + [a, b].sort().join("/");
const chatPinPath = (a, b) => "chatPins/" + [a, b].sort().join("/");
const chatDraftKey = (a, b) => `off-duty-draft:${a}:${b}`;
function localDraft(key, value) {
	try {
		if (value === undefined) return localStorage.getItem(key) || "";
		if (value) localStorage.setItem(key, value);
		else localStorage.removeItem(key);
	} catch (_) {
		return "";
	}
}
function clearAccountDrafts(account) {
	try {
		const prefix = `off-duty-draft:${account}:`;
		for (let i = localStorage.length - 1; i >= 0; i--) {
			const key = localStorage.key(i);
			if (key?.startsWith(prefix)) localStorage.removeItem(key);
		}
	} catch (_) {
		/* Storage may be disabled. */
	}
}
const typingPath = (a, b) => "typing/" + [a, b].sort().join("/");
function drawTyping() {
	const indicator = (roomChatEl || el).querySelector("#chat-typing");
	if (!indicator) return;
	const active =
		connected &&
		clockReady &&
		Object.values(peerTyping).some(
			at => Number.isFinite(Number(at)) && Number(at) > serverNow() - 7000 && Number(at) <= serverNow() + 3000
		);
	indicator.hidden = !active;
	if (active) indicator.setAttribute("aria-label", `${name(chatPeer)} sedang mengetik`);
	else indicator.removeAttribute("aria-label");
}
function clearTyping() {
	clearTimeout(typingIdleTimer);
	typingIdleTimer = null;
	lastTypingWrite = 0;
	const activeRef = typingRef;
	return activeRef && connected ? set(activeRef, null).catch(() => {}) : Promise.resolve();
}
function publishTyping() {
	if (!typingReady || !typingRef || !chatPeer || !connected || document.hidden) return;
	const now = Date.now();
	if (now - lastTypingWrite < 2000) return;
	lastTypingWrite = now;
	set(typingRef, serverTimestamp()).catch(() => {
		lastTypingWrite = 0;
	});
}
function onChatTypingInput(field) {
	if (field?.id !== "chat-input") return;
	if (!field.value.trim()) {
		clearTyping();
		return;
	}
	publishTyping();
	clearTimeout(typingIdleTimer);
	typingIdleTimer = setTimeout(clearTyping, 3000);
}
function armTyping() {
	if (!typingRef || !connected) return;
	const activeRef = typingRef;
	typingReady = false;
	onDisconnect(activeRef)
		.remove()
		.then(() => {
			if (typingRef !== activeRef || !connected) return;
			typingReady = true;
			const draft = (roomChatEl || el).querySelector("#chat-input");
			if (draft?.value.trim()) onChatTypingInput(draft);
		})
		.catch(() => {
			if (typingRef === activeRef) typingReady = false;
		});
}
function subscribeTyping(peer) {
	peerTyping = {};
	typingOff = onValue(
		R(typingPath(uid, peer) + "/" + peer),
		snap => {
			peerTyping = snap.val() || {};
			if (connected && clockReady)
				for (const [key, at] of Object.entries(peerTyping))
					if (Number(at) < serverNow() - 30000)
						set(R(typingPath(uid, peer) + "/" + peer + "/" + key), null).catch(() => {});
			drawTyping();
		},
		() => {
			peerTyping = {};
			drawTyping();
		}
	);
	typingRef = push(R(typingPath(uid, peer) + "/" + uid));
	get(R(typingPath(uid, peer) + "/" + uid))
		.then(snap => {
			for (const [key, at] of Object.entries(snap.val() || {}))
				if (Number(at) < serverNow() - 30000)
					set(R(typingPath(uid, peer) + "/" + uid + "/" + key), null).catch(() => {});
		})
		.catch(() => {});
	clearInterval(typingDisplayTimer);
	typingDisplayTimer = setInterval(drawTyping, 1000);
	armTyping();
}
function positionRoomChat() {
	if (!roomChatEl || !window.visualViewport) return;
	roomChatEl.style.top = window.visualViewport.offsetTop + "px";
	roomChatEl.style.height = window.visualViewport.height + "px";
}
function closeChat() {
	closeChatPhoto();
	const oldTypingRef = typingRef;
	const removed = clearTyping();
	if (typingOff) typingOff();
	if (oldTypingRef)
		removed.finally(() =>
			onDisconnect(oldTypingRef)
				.cancel()
				.catch(() => {})
		);
	clearInterval(typingDisplayTimer);
	typingOff = null;
	typingRef = null;
	typingReady = false;
	peerTyping = {};
	typingDisplayTimer = null;
	if (chatOff) chatOff();
	if (chatPinOff) chatPinOff();
	window.visualViewport?.removeEventListener("resize", positionRoomChat);
	window.visualViewport?.removeEventListener("scroll", positionRoomChat);
	roomChatEl?.remove();
	roomChatEl = null;
	document.body.classList.remove("room-chat-open");
	el.inert = false;
	chatOff = null;
	chatPinOff = null;
	chatPeer = "";
	chatMessages = {};
	chatLoaded = false;
	chatPin = "";
	chatDraft = "";
	stickerPanelOpen = false;
	chatStickerBusy = false;
	reactionExpanded = false;
	chatReplyKey = "";
	chatReactionKey = "";
	chatReactionBusy = false;
	chatError = "";
	chatImageDraft = "";
	chatImageBusy = false;
	chatImageError = "";
	chatImageRequest++;
}
function stopChat() {
	closeChat();
	clearInterval(chatTimer);
	chatTimer = null;
	clockReady = false;
	serverOffset = 0;
}
function subscribeChat(peer) {
	closeChat();
	chatPeer = peer;
	chatDraft = localDraft(chatDraftKey(uid, peer));
	subscribeTyping(peer);
	chatPinOff = onValue(
		R(chatPinPath(uid, peer)),
		snap => {
			chatPin = snap.val() || "";
			if (chatLoaded) validateChatPin();
			drawChat();
		},
		() => {
			chatPin = "";
			drawChat();
		}
	);
	chatOff = onValue(
		R(chatPath(uid, peer)),
		snap => {
			const hadMessages = chatLoaded && Object.keys(chatMessages).length > 0;
			chatMessages = snap.val() || {};
			chatLoaded = true;
			if (hadMessages && !snap.exists()) {
				localDraft(chatDraftKey(uid, peer), "");
				chatDraft = "";
				const field = (roomChatEl || el).querySelector("#chat-input");
				if (field) field.value = "";
			}
			validateChatPin();
			drawChat();
		},
		() => {
			chatError = "Chat tidak dapat diakses. Periksa Firebase Rules.";
			drawChat();
		}
	);
}
function openChat(peer) {
	subscribeChat(peer);
	screen = "chat";
	markChatRead();
	render();
}
function chatComposer(room = false) {
	return `<div id="chat-typing" class="chat-typing" role="status" aria-live="polite" hidden><span class="typing-bubble" aria-hidden="true"><i></i><i></i><i></i></span></div><form id="chat-form" class="chat-form"><div id="chat-image-preview" class="chat-image-preview"></div><div id="sticker-panel" class="sticker-panel" hidden></div><div class="chat-compose-row"><input id="chat-file" class="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-label="Pilih foto"><label for="chat-file" class="chat-attach" title="Lampirkan foto" aria-label="Lampirkan foto">📷</label><button type="button" class="sticker-trigger chat-ui-control" data-chat-sticker-toggle aria-label="Pilih stiker" aria-expanded="false" title="Stiker"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="20" height="20" rx="5"/><path d="M9 12h.1m9.8 0h.1M9 17q5 4 10 0"/></svg></button><label class="sr-only" for="chat-input">Pesan</label><textarea id="chat-input" name="message" maxlength="500" rows="1" enterkeyhint="enter" placeholder="Tulis pesan…">${esc(chatDraft)}</textarea><button type="button" data-chat-send>Kirim</button></div></form>`;
}
function stickerPreview(message, size = "small") {
	const sticker = stickerById(message?.stickerId);
	return sticker
		? `<span class="sticker-preview ${size}" aria-label="Stiker ${esc(sticker.label)}">${stickerSvg(sticker)}</span>`
		: "";
}
function chatMessageSummary(message) {
	const sticker = stickerById(message?.stickerId);
	return sticker ? `Stiker: ${sticker.label}` : String(message?.text || "Pesan").slice(0, 90);
}
function validateChatPin() {
	if (!chatPin || !chatLoaded || !clockReady || !connected) return;
	const message = chatMessages[chatPin];
	if (message && Number(message.at) > serverNow() - CHAT_TTL) return;
	set(R(chatPinPath(uid, chatPeer)), null).catch(() => {});
}
function drawStickerPanel() {
	const root = roomChatEl || el,
		panel = root.querySelector("#sticker-panel");
	if (!panel) return;
	panel.hidden = !stickerPanelOpen;
	const trigger = root.querySelector("[data-chat-sticker-toggle]");
	if (trigger) trigger.setAttribute("aria-expanded", String(stickerPanelOpen));
	if (!stickerPanelOpen) return;
	panel.innerHTML = `<div class="sticker-panel-head"><b>Stiker kecil.</b><button type="button" class="chat-ui-control" data-chat-sticker-close aria-label="Tutup stiker">✕</button></div><div class="sticker-tabs">${["Kucing", "Panda", "Marmut"].map(pack => `<button type="button" class="chat-ui-control" data-sticker-tab="${pack}" aria-pressed="${stickerPack === pack}">${pack}</button>`).join("")}</div><div class="sticker-grid">${stickers
		.filter(s => s.pack === stickerPack)
		.map(
			s =>
				`<button type="button" class="chat-ui-control" data-sticker-id="${s.id}" aria-label="Kirim stiker ${esc(s.label)}">${stickerSvg(s)}<small>${esc(s.label)}</small></button>`
		)
		.join("")}</div>`;
}
function handleStickerClick(target) {
	if (target.closest("[data-chat-sticker-toggle]")) {
		stickerPanelOpen = !stickerPanelOpen;
		drawStickerPanel();
		return true;
	}
	if (target.closest("[data-chat-sticker-close]")) {
		stickerPanelOpen = false;
		drawStickerPanel();
		return true;
	}
	const tab = target.closest("[data-sticker-tab]");
	if (tab) {
		stickerPack = tab.dataset.stickerTab;
		drawStickerPanel();
		return true;
	}
	const choice = target.closest("[data-sticker-id]");
	if (choice) {
		sendSticker(choice.dataset.stickerId);
		return true;
	}
	return false;
}
async function sendSticker(id) {
	if (!stickerById(id) || !chatPeer || !connected || chatClearing || chatStickerBusy) return;
	const self = uid,
		peer = chatPeer,
		replyKey = chatReplyKey;
	if (replyKey && (!chatMessages[replyKey] || chatMessages[replyKey].at <= serverNow() - CHAT_TTL)) {
		chatReplyKey = "";
		chatError = "Pesan yang dibalas sudah tidak tersedia.";
		drawChat();
		return;
	}
	chatStickerBusy = true;
	try {
		const key = push(R(chatPath(self, peer))).key;
		const patch = {
			[`${chatPath(self, peer)}/${key}`]: {
				from: self,
				text: "🎨 Stiker",
				stickerId: id,
				at: serverTimestamp(),
				...(replyKey ? { replyTo: replyKey } : {})
			}
		};
		alertPatch(peer, "chat", key, patch);
		await update(R(), patch);
		if (chatPeer === peer) {
			chatReplyKey = "";
			stickerPanelOpen = false;
			chatError = "";
			drawChat();
			drawStickerPanel();
		}
	} catch (e) {
		if (chatPeer === peer) {
			chatError = "Stiker gagal dikirim. Coba lagi.";
			drawChat();
		}
	} finally {
		chatStickerBusy = false;
	}
}
function chatImageValid(value) {
	return (
		typeof value === "string" &&
		value.length <= CHAT_IMAGE_MAX &&
		/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
	);
}
function closeChatPhoto() {
	if (!chatPhotoOverlay) return;
	const key = chatPhotoMessageKey;
	chatPhotoOverlay.remove();
	chatPhotoOverlay = null;
	document.body.classList.remove("chat-photo-open");
	if (chatPhotoUnderlay) chatPhotoUnderlay.inert = chatPhotoUnderlayWasInert;
	const focusTarget = chatPhotoTrigger?.isConnected
		? chatPhotoTrigger
		: [...(roomChatEl || el).querySelectorAll("[data-chat-photo]")].find(button => button.dataset.chatPhoto === key);
	chatPhotoUnderlay = null;
	chatPhotoUnderlayWasInert = false;
	chatPhotoMessageKey = "";
	focusTarget?.focus({ preventScroll: true });
	chatPhotoTrigger = null;
}
function openChatPhoto(button) {
	const key = button?.dataset.chatPhoto;
	const message = chatMessages[key];
	if (!key || !message || !clockReady || message.at <= serverNow() - CHAT_TTL || !chatImageValid(message.image)) return;
	closeChatPhoto();
	chatPhotoMessageKey = key;
	chatPhotoTrigger = button;
	chatPhotoUnderlay = roomChatEl || el;
	chatPhotoUnderlayWasInert = chatPhotoUnderlay.inert;
	chatPhotoUnderlay.inert = true;
	const overlay = document.createElement("div");
	overlay.className = "chat-photo-overlay";
	overlay.innerHTML = `<div class="chat-photo-backdrop" data-photo-close></div><section class="chat-photo-dialog" role="dialog" aria-modal="true" aria-label="Pratinjau foto dari ${esc(name(message.from))}"><button type="button" class="chat-photo-close" data-photo-close aria-label="Tutup pratinjau foto">✕</button><img src="${esc(message.image)}" alt="Foto dari ${esc(name(message.from))}"></section>`;
	overlay.addEventListener("click", e => {
		if (e.target.closest("[data-photo-close]")) closeChatPhoto();
	});
	overlay.addEventListener("keydown", e => {
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			closeChatPhoto();
		}
		if (e.key === "Tab") {
			e.preventDefault();
			overlay.querySelector(".chat-photo-close")?.focus();
		}
	});
	chatPhotoOverlay = overlay;
	document.body.append(overlay);
	document.body.classList.add("chat-photo-open");
	overlay.querySelector(".chat-photo-close")?.focus();
}
function refreshChatImagePreview() {
	const root = roomChatEl || el;
	const preview = root.querySelector("#chat-image-preview");
	if (!preview) return;
	preview.innerHTML = chatImageBusy
		? '<p class="muted">Memproses foto…</p>'
		: chatImageError
			? `<p class="error">${esc(chatImageError)}</p>`
			: chatImageDraft
				? `<div class="chat-image-draft"><img src="${esc(chatImageDraft)}" alt="Foto siap dikirim"><button type="button" data-chat-remove aria-label="Hapus lampiran foto">✕</button></div>`
				: "";
	const send = root.querySelector("[data-chat-send]");
	if (send) send.disabled = chatImageBusy;
}
function resizeChatInput(field) {
	if (!field || field.id !== "chat-input") return;
	field.style.height = "auto";
	field.style.height = Math.min(field.scrollHeight, 132) + "px";
}
async function compressChatImage(file) {
	if (
		!file ||
		!(
			/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) ||
			(!file.type && /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name))
		) ||
		file.size > 12 * 1024 * 1024
	)
		throw new Error("Pilih foto JPEG, PNG, WebP, atau HEIC maksimal 12 MB.");
	const url = URL.createObjectURL(file);
	const img = new Image();
	try {
		await new Promise((resolve, reject) => {
			img.onload = resolve;
			img.onerror = () => reject(new Error("Foto tidak bisa dibuka di browser ini."));
			img.src = url;
		});
		if (!img.naturalWidth || !img.naturalHeight) throw new Error("Foto tidak valid.");
		let scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
		const canvas = document.createElement("canvas"),
			context = canvas.getContext("2d");
		if (!context) throw new Error("Browser tidak dapat memproses foto.");
		for (let attempt = 0; attempt < 9; attempt++) {
			canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
			canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
			context.fillStyle = "#fff";
			context.fillRect(0, 0, canvas.width, canvas.height);
			context.drawImage(img, 0, 0, canvas.width, canvas.height);
			const quality = [0.78, 0.65, 0.52][attempt % 3];
			const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
			if (blob && blob.size <= 140000) {
				const result = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(reader.result);
					reader.onerror = () => reject(new Error("Foto tidak dapat dibaca."));
					reader.readAsDataURL(blob);
				});
				if (chatImageValid(result)) return result;
			}
			if (attempt % 3 === 2) scale *= 0.72;
		}
		throw new Error("Foto terlalu besar untuk chat. Coba gambar lain.");
	} finally {
		URL.revokeObjectURL(url);
	}
}
async function attachChatImage(file) {
	if (chatImageBusy || !file) return;
	const request = ++chatImageRequest,
		peer = chatPeer;
	chatImageBusy = true;
	chatImageDraft = "";
	chatImageError = "";
	refreshChatImagePreview();
	try {
		const image = await compressChatImage(file);
		if (request === chatImageRequest && peer === chatPeer) chatImageDraft = image;
	} catch (e) {
		if (request === chatImageRequest) chatImageError = e.message || "Foto gagal diproses.";
	} finally {
		if (request === chatImageRequest) {
			chatImageBusy = false;
			refreshChatImagePreview();
		}
	}
}
function openRoomChat(peer) {
	const s = sessions[gameId];
	if (
		screen !== "play" ||
		!s ||
		expired(s) ||
		accepted(s).length !== 2 ||
		!accepted(s).includes(uid) ||
		!accepted(s).includes(peer)
	)
		return;
	subscribeChat(peer);
	roomChatEl = document.createElement("div");
	roomChatEl.className = "room-chat-overlay";
	roomChatEl.innerHTML = `<div class="room-chat-backdrop" data-room-action="close" aria-hidden="true"></div><section class="room-chat-sheet" role="dialog" aria-modal="true" aria-label="Chat dengan ${esc(name(peer))}"><div class="room-chat-head"><span class="chat-head-avatar" aria-hidden="true">${esc(face(peer))}</span><div class="chat-head-copy"><b>${esc(name(peer))} <span class="chat-peer-presence">${presenceIndicator(peer)}</span></b><small>Pesan berlaku 8 jam · percakapan privat kalian</small></div><button type="button" class="secondary" data-room-action="close" aria-label="Tutup chat">✕</button></div><div id="chat-pin-bar"></div><div id="chat-log" class="chat-log" role="log" aria-live="polite"></div><div id="chat-reply-bar"></div>${chatComposer(true)}<button type="button" class="room-chat-full" data-room-action="full">Buka chat penuh</button></section>`;
	document.body.append(roomChatEl);
	document.body.classList.add("room-chat-open");
	el.inert = true;
	roomChatEl.addEventListener("click", e => {
		if (handleStickerClick(e.target)) return;
		if (e.target.closest("[data-chat-send]")) {
			sendChat(roomChatEl.querySelector("#chat-form"));
			return;
		}
		if (e.target.closest("[data-chat-remove]")) {
			chatImageRequest++;
			chatImageDraft = "";
			chatImageError = "";
			chatImageBusy = false;
			refreshChatImagePreview();
			return;
		}
		const photo = e.target.closest("[data-chat-photo]");
		if (photo) {
			openChatPhoto(photo);
			return;
		}
		const local = e.target.closest("[data-room-action]");
		if (local?.dataset.roomAction === "close") {
			closeChat();
			render();
			return;
		}
		if (local?.dataset.roomAction === "full") {
			const to = chatPeer;
			openChat(to);
			return;
		}
		const action = e.target.closest("[data-action]");
		if (action) handleChatAction(action.dataset.action, action.dataset.arg);
	});
	roomChatEl.addEventListener("submit", e => {
		if (e.target.id !== "chat-form") return;
		e.preventDefault();
	});
	roomChatEl.addEventListener("change", e => {
		if (e.target.id !== "chat-file") return;
		const file = e.target.files?.[0];
		e.target.value = "";
		attachChatImage(file);
	});
	roomChatEl.addEventListener("input", e => {
		resizeChatInput(e.target);
		onChatTypingInput(e.target);
		saveChatDraft(e.target);
	});
	roomChatEl.addEventListener("keydown", e => {
		if (e.key === "Escape") {
			closeChat();
			render();
		}
	});
	window.visualViewport?.addEventListener("resize", positionRoomChat);
	window.visualViewport?.addEventListener("scroll", positionRoomChat);
	positionRoomChat();
	roomChatEl.querySelector('button[data-room-action="close"]')?.focus();
	markChatRead();
	drawChat();
	drawTyping();
	refreshChatImagePreview();
	const pane = roomChatEl.querySelector("#chat-log");
	if (pane) pane.scrollTop = pane.scrollHeight;
}
function drawChat() {
	const root = roomChatEl || el;
	let pane = root.querySelector("#chat-log");
	if (!pane || (!roomChatEl && screen !== "chat")) return;
	let nearBottom = pane.scrollHeight - pane.scrollTop - pane.clientHeight < 70;
	let rows = Object.entries(chatMessages)
		.filter(([k, m]) => clockReady && m.at > serverNow() - CHAT_TTL)
		.sort((a, b) => a[1].at - b[1].at || a[0].localeCompare(b[0]));
	let visible = Object.fromEntries(rows);
	if (chatPhotoOverlay && !visible[chatPhotoMessageKey]) closeChatPhoto();
	if (chatReplyKey && !visible[chatReplyKey]) chatReplyKey = "";
	if (chatReactionKey && !visible[chatReactionKey]) chatReactionKey = "";
	const pinBar = root.querySelector("#chat-pin-bar"),
		pinned = visible[chatPin];
	if (pinBar)
		pinBar.innerHTML = pinned
			? `<div class="chat-pin-bar"><button type="button" class="chat-pin-jump chat-ui-control" data-action="jumpReply" data-arg="${esc(chatPin)}" aria-label="Buka pesan yang disematkan">${chatPinIcon} ${stickerPreview(pinned)}<span><b>${esc(name(pinned.from))} · ${new Date(pinned.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</b><small>${esc(chatMessageSummary(pinned))}</small></span></button><button type="button" class="chat-unpin-button chat-ui-control" data-action="pinChat" data-arg="${esc(chatPin)}" aria-label="Lepas sematan">✕</button></div>`
			: "";
	let replyBar = root.querySelector("#chat-reply-bar");
	if (replyBar)
		replyBar.innerHTML = chatReplyKey
			? `<div class="chat-reply-selection">${stickerPreview(visible[chatReplyKey])}<div><b>Balas ${esc(name(visible[chatReplyKey].from))}</b><small>${esc(chatMessageSummary(visible[chatReplyKey]))}</small></div>${btn("✕", "cancelReply", "", "secondary")}</div>`
			: "";
	pane.innerHTML =
		(chatError ? `<p class="error">${esc(chatError)}</p>` : "") +
		(rows.length
			? rows
					.map(([k, m]) => {
						let original = m.replyTo ? visible[m.replyTo] : null;
						const sticker = stickerById(m.stickerId);
						const photo = chatImageValid(m.image)
							? `<button type="button" class="chat-photo-trigger" data-chat-photo="${esc(k)}" aria-label="Lihat foto dari ${esc(name(m.from))}"><img class="chat-photo" src="${esc(m.image)}" alt="" loading="lazy"></button>`
							: "";
						const messageText = sticker
							? `<div class="chat-sticker" aria-label="Stiker ${esc(sticker.label)}">${stickerSvg(sticker)}</div>`
							: m.image && m.text === "📷 Foto"
								? ""
								: `<div class="chat-message-text">${esc(m.text)}</div>`;
						const reactions = Object.entries(m.reactions || {}).filter(
							([u, emoji]) => (u === uid || u === chatPeer) && reactionOptions.includes(emoji)
						);
						const badges = reactions.length
							? `<div class="chat-reactions">${reactions.map(([u, emoji]) => `<span class="chat-reaction ${u === uid ? "own" : ""}" title="${esc(name(u))}: ${emoji}" aria-label="${esc(name(u))} bereaksi ${emoji}">${emoji}</span>`).join("")}</div>`
							: "";
						const picker =
							chatReactionKey === k
								? `<div class="chat-reaction-picker" role="group" aria-label="Pilih reaksi untuk pesan">${quickReactions.map((emoji, i) => `<button type="button" class="chat-reaction-choice" data-action="chatReact" data-arg="${esc(k)}:${i}" aria-label="${m.reactions?.[uid] === emoji ? "Hapus" : "Pilih"} reaksi ${emoji}" aria-pressed="${m.reactions?.[uid] === emoji}" ${chatReactionBusy ? "disabled" : ""}>${emoji}</button>`).join("")}<button type="button" class="chat-reaction-more chat-ui-control" data-action="moreReactions" aria-expanded="${reactionExpanded}">＋</button>${
										reactionExpanded
											? `<div class="chat-emoji-bank">${reactionOptions
													.slice(quickReactions.length)
													.map(
														(emoji, i) =>
															`<button type="button" class="chat-reaction-choice" data-action="chatReact" data-arg="${esc(k)}:${i + quickReactions.length}" aria-label="${m.reactions?.[uid] === emoji ? "Hapus" : "Pilih"} reaksi ${emoji}" aria-pressed="${m.reactions?.[uid] === emoji}" ${chatReactionBusy ? "disabled" : ""}>${emoji}</button>`
													)
													.join("")}</div>`
											: ""
									}</div>`
								: "";
						return `<div class="chat-bubble ${m.from === uid ? "mine" : "theirs"}" id="chat-msg-${esc(k)}">${m.replyTo ? `<button type="button" class="chat-quote" ${original ? `data-action="jumpReply" data-arg="${esc(m.replyTo)}"` : "disabled"}>${original ? stickerPreview(original) : ""}<b>${original ? esc(name(original.from)) : "Pesan sebelumnya"}</b><span>${original ? esc(chatMessageSummary(original)) : "Pesan sebelumnya sudah tidak tersedia"}</span></button>` : ""}${photo}${messageText}${badges}<div class="chat-meta"><small>${new Date(m.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>${btn("☺", "reactMenu", k, "chat-react-button")}${btn("Balas", "replyChat", k, "chat-reply-button")}<button type="button" class="chat-pin-button chat-ui-control" data-action="pinChat" data-arg="${esc(k)}" aria-label="${chatPin === k ? "Lepas sematan" : "Sematkan pesan"}" aria-pressed="${chatPin === k}">${chatPinIcon}</button></div>${picker}</div>`;
					})
					.join("")
			: '<p class="muted center">No recent messages. Say something unnecessary.</p>');
	if (nearBottom) pane.scrollTop = pane.scrollHeight;
	drawStickerPanel();
}
function handleChatAction(action, key) {
	if (action === "pinChat") {
		const message = chatMessages[key];
		if (
			!connected ||
			!chatPeer ||
			!clockReady ||
			(chatPin !== key && (!message || message.at <= serverNow() - CHAT_TTL))
		)
			return true;
		set(R(chatPinPath(uid, chatPeer)), chatPin === key ? null : key).catch(() => {
			chatError = "Sematan gagal disimpan.";
			drawChat();
		});
		return true;
	}
	if (action === "moreReactions") {
		reactionExpanded = !reactionExpanded;
		drawChat();
		return true;
	}
	if (action === "reactMenu") {
		if (!chatMessages[key] || chatMessages[key].at <= serverNow() - CHAT_TTL) return true;
		chatReactionKey = chatReactionKey === key ? "" : key;
		reactionExpanded = false;
		drawChat();
		return true;
	}
	if (action === "chatReact") {
		const [messageKey, indexText] = key.split(":");
		const index = Number(indexText);
		if (!messageKey || !Number.isInteger(index) || index < 0 || index >= reactionOptions.length) return true;
		setChatReaction(messageKey, reactionOptions[index]);
		return true;
	}
	if (action === "replyChat") {
		if (!chatMessages[key] || chatMessages[key].at <= serverNow() - CHAT_TTL) {
			chatError = "Pesan sudah tidak tersedia.";
			drawChat();
			return true;
		}
		chatReplyKey = key;
		chatError = "";
		drawChat();
		(roomChatEl || el).querySelector("#chat-input")?.focus();
		return true;
	}
	if (action === "cancelReply") {
		chatReplyKey = "";
		drawChat();
		return true;
	}
	if (action === "jumpReply") {
		let target = (roomChatEl || el).querySelector(`#chat-msg-${CSS.escape(key)}`);
		if (target) {
			target.scrollIntoView({ behavior: "smooth", block: "center" });
			target.classList.add("chat-target");
			setTimeout(() => target.classList.remove("chat-target"), 1300);
		}
		return true;
	}
	return false;
}
function saveChatDraft(field) {
	if (field?.id !== "chat-input" || !chatPeer || !uid) return;
	chatDraft = field.value;
	localDraft(chatDraftKey(uid, chatPeer), chatDraft);
}
async function setChatReaction(key, emoji) {
	const self = uid,
		peer = chatPeer,
		message = chatMessages[key];
	if (
		chatReactionBusy ||
		!self ||
		!peer ||
		!connected ||
		!clockReady ||
		!message ||
		message.at <= serverNow() - CHAT_TTL
	)
		return;
	chatReactionBusy = true;
	try {
		await set(R(`${chatPath(self, peer)}/${key}/reactions/${self}`), nextReaction(message.reactions?.[self], emoji));
		if (uid === self && chatPeer === peer) chatReactionKey = "";
		chatError = "";
	} catch (e) {
		if (uid === self && chatPeer === peer) chatError = "Reaksi gagal disimpan. Coba lagi.";
	} finally {
		chatReactionBusy = false;
		if (uid === self && chatPeer === peer) drawChat();
	}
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
			const pinRef = R(chatPinPath(self, peer)),
				pin = (await get(pinRef)).val();
			if (pin && uid === self) {
				const pinned = (await get(R(`${path}/${pin}`))).val();
				if (!pinned || pinned.at <= serverNow() - CHAT_TTL) await set(pinRef, null);
			}
		}
	} catch (e) {
		console.warn("Chat cleanup:", e.code || e.message);
	} finally {
		cleaning = false;
	}
}
async function sendChat(form) {
	if (chatClearing || chatImageBusy || !form) return;
	let peer = chatPeer,
		self = uid,
		field = form.elements.message,
		text = field.value.trim(),
		image = chatImageDraft,
		replyKey = chatReplyKey;
	if ((!text && !image) || text.length > 500 || (image && !chatImageValid(image)) || !peer || !connected) return;
	if (replyKey && (!chatMessages[replyKey] || chatMessages[replyKey].at <= serverNow() - CHAT_TTL)) {
		chatReplyKey = "";
		chatError = "Pesan yang dibalas sudah tidak tersedia. Pilih pesan lain.";
		drawChat();
		return;
	}
	let button = form.querySelector("[data-chat-send]");
	button.disabled = true;
	try {
		let key = push(R(chatPath(self, peer))).key,
			patch = {
				[chatPath(self, peer) + "/" + key]: {
					from: self,
					text: text || "📷 Foto",
					at: serverTimestamp(),
					...(image ? { image } : {}),
					...(replyKey ? { replyTo: replyKey } : {})
				}
			};
		alertPatch(peer, "chat", key, patch);
		await update(R(), patch);
		if (field.value.trim() === text) field.value = "";
		saveChatDraft(field);
		if (!field.value.trim()) clearTyping();
		resizeChatInput(field);
		if (chatPeer === peer && chatImageDraft === image) {
			chatImageDraft = "";
			chatImageError = "";
			refreshChatImagePreview();
		}
		if (chatPeer === peer && chatReplyKey === replyKey) chatReplyKey = "";
		chatError = "";
		drawChat();
	} catch (e) {
		chatError = "Pesan gagal dikirim. Coba lagi.";
		drawChat();
	} finally {
		button.disabled = false;
	}
}
async function clearChat() {
	const self = uid,
		peer = chatPeer;
	if (!self || !peer || self === peer || chatClearing) return;
	if (!connected) {
		chatError = "Reconnect before clearing this conversation.";
		drawChat();
		return;
	}
	if (!window.confirm(`Delete the entire conversation with ${name(peer)} for both players? This cannot be undone.`))
		return;
	chatClearing = true;
	const button = el.querySelector('[data-action="clearChat"]');
	if (button) button.disabled = true;
	try {
		const path = R(chatPath(self, peer));
		if ((await get(path)).exists())
			await update(R(), { [chatPath(self, peer)]: null, [chatPinPath(self, peer)]: null });
		else if (chatPin) await set(R(chatPinPath(self, peer)), null);
		localDraft(chatDraftKey(self, peer), "");
		if (uid === self && chatPeer === peer) {
			chatMessages = {};
			chatReplyKey = "";
			chatDraft = "";
			chatPin = "";
			chatReactionKey = "";
			chatImageDraft = "";
			refreshChatImagePreview();
			chatError = "";
			drawChat();
		}
	} catch (e) {
		// Another participant may have cleared the same path while this request was in flight.
		const gone = await get(R(chatPath(self, peer)))
			.then(s => !s.exists())
			.catch(() => false);
		if (uid === self && chatPeer === peer) {
			chatError = gone ? "" : "Could not clear chat. Check Firebase Rules and retry.";
			if (gone) chatMessages = {};
			if (gone) chatReplyKey = "";
			if (gone) chatReactionKey = "";
			drawChat();
		}
	} finally {
		chatClearing = false;
		if (button?.isConnected) button.disabled = false;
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
	if (presenceHeartbeat) clearInterval(presenceHeartbeat);
	presenceHeartbeat = null;
	closeSurprise(false);
	specialInvites = {};
	specialPeer = "";
	specialClaiming = false;
	if (wheelTimer) clearTimeout(wheelTimer);
	wheelTimer = null;
	wheelSpinning = false;
	wheelResult = "";
	wheelRotation = 0;
	homeGreeting = "";
	stats = {};
	statsReady = false;
	pendingStats = {};
	leaderboard = {};
	customMine = {};
	customCommunity = {};
	drafts = {};
	alerts = {};
	seenAlerts = new Set();
	alertsReady = false;
	finalizing.clear();
	prefs = { ...defaultPrefs };
	stopChat();
	unsubs.forEach(f => f());
	unsubs = [];
	Object.values(sessionUnsubs)
		.flat()
		.forEach(f => f());
	sessionUnsubs = {};
	sessions = {};
	answerCache = {};
	finishedAnswers = {};
	lastRevealShown.clear();
	index = {};
	people = {};
	presence = {};
	inbox = {};
	if (connectionRef) {
		set(connectionRef, null).catch(() => {});
		connectionRef = null;
	}
	presenceReady = false;
};
function writePresence() {
	if (!uid || !connected || !presenceReady || !connectionRef) return Promise.resolve();
	return set(connectionRef, { state: document.hidden ? "background" : "active", updatedAt: serverTimestamp() }).catch(
		e => console.warn("Presence update:", e.code || e.message)
	);
}
function refreshPresenceIndicators() {
	for (const indicator of document.querySelectorAll(".presence-dot[data-presence-user]"))
		indicator.outerHTML = presenceIndicator(indicator.dataset.presenceUser);
}
async function removeOwnPresence() {
	const ownRef = connectionRef;
	if (!ownRef) return;
	connectionRef = null;
	presenceReady = false;
	try {
		await set(ownRef, null);
	} catch (e) {
		console.warn("Presence cleanup:", e.code || e.message);
	}
}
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
async function tryOpenSurprise() {
	if (!uid || !me || !connected || !clockReady || specialClaiming || surpriseIsOpen()) return;
	const pending = Object.entries(specialInvites)
		.filter(([, invite]) => invite && !invite.openedAt && safeCallLink(invite.callLink))
		.sort((a, b) => (a[1].sentAt || 0) - (b[1].sentAt || 0));
	if (!pending.length) return;
	specialClaiming = true;
	const self = uid,
		[key] = pending[0],
		path = R("specialInvites/" + self + "/" + key);
	try {
		const claim = await runTransaction(
			path,
			old => {
				if (!old || old.openedAt) return;
				return { ...old, openedAt: serverNow() };
			},
			{ applyLocally: false }
		);
		if (claim.committed && uid === self && me) {
			const invite = claim.snapshot.val();
			showSurprise(invite.callLink, name(invite.from), tryOpenSurprise);
			set(path, null).catch(e => console.warn("Note cleanup:", e.code || e.message));
		}
	} catch (e) {
		console.warn("Note delivery:", e.code || e.message);
	} finally {
		specialClaiming = false;
	}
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
	watch("playerStats/" + uid, v => {
		let old = stats,
			wasReady = statsReady;
		stats = v || {};
		statsReady = true;
		if (wasReady)
			for (let k of Object.keys(stats.achievements || {}))
				if (!old.achievements?.[k])
					set(R("notifications/" + uid + "/achievement_" + k), {
						from: uid,
						type: "achievement",
						refId: k,
						at: serverTimestamp()
					}).catch(e => console.warn("Achievement notification:", e.code || e.message));
		render();
	});
	watch("pendingStats/" + uid, v => {
		pendingStats = v || {};
		aggregate();
	});
	watch("leaderboard", v => {
		leaderboard = v || {};
		render();
	});
	watch("customQuestions/personal/" + uid, v => {
		customMine = v || {};
		render();
	});
	watch("customQuestions/community", v => {
		customCommunity = v || {};
		render();
	});
	watch("kotobaWords", v => {
		customKotoba = v || {};
		render();
	});
	watch("notifications/" + uid, alertUpdate);
	watch("specialInvites/" + uid, v => {
		specialInvites = v || {};
		tryOpenSurprise();
	});
	watch("notificationPreferences/" + uid, v => {
		prefs = { ...defaultPrefs, ...v };
		render();
	});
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
		applyTimeTheme();
		clockReady = true;
		refreshPresenceIndicators();
		drawTyping();
		tryOpenSurprise();
		if (["home", "inbox", "notifications"].includes(screen)) render();
		drawChat();
		cleanChats();
		maintenance();
	});
	chatTimer = setInterval(() => {
		refreshPresenceIndicators();
		applyTimeTheme();
		if (screen === "home" && homeGreeting !== greetingFor(serverNow())) render();
		if (screen === "inbox" || screen === "notifications") updateRelativeTimes();
		drawTyping();
		drawChat();
		cleanChats();
		maintenance();
	}, 30000);
	presenceHeartbeat = setInterval(writePresence, 60000);
	watch("presence", v => {
		presence = v || {};
		refreshPresenceIndicators();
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
			if (typingRef) armTyping();
			tryOpenSurprise();
			cleanChats();
			maintenance();
			const refForConnection = push(R("presence/" + uid));
			connectionRef = refForConnection;
			presenceReady = false;
			onDisconnect(refForConnection)
				.remove()
				.then(() => {
					if (!connected || connectionRef !== refForConnection) return;
					presenceReady = true;
					return writePresence();
				})
				.catch(console.warn);
		} else {
			typingReady = false;
			peerTyping = {};
			drawTyping();
			presenceReady = false;
			connectionRef = null;
		}
		render();
	});
	render();
}
function presenceIndicator(userId) {
	const state = presenceState(presence[userId], serverNow());
	const label = state === "active" ? "Aktif di aplikasi" : state === "background" ? "Terhubung di latar" : "Offline";
	return `<span class="presence-dot ${state}" data-presence-user="${esc(userId)}" role="img" aria-label="${label}" title="${label}">${state === "offline" ? "○" : "●"}</span>`;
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
						if (s.val()?.status === "finished" && roundGames.includes(s.val().type) && !finishedAnswers[id]) {
							finishedAnswers[id] = { loading: true };
							get(R(`answers/${id}/${s.val().total - 1}`))
								.then(snapshot => {
									finishedAnswers[id] = { all: snapshot.val() || {} };
									render();
								})
								.catch(() => {
									delete finishedAnswers[id];
								});
						}
						if (s.val()?.status === "finished" && !s.val().statsQueued) finalize(id, s.val(), true);
						if (s.val() && gameId === id && screen === "play") loadAnswers(id, s.val());
						maybeFinish(id, s.val());
						render();
					},
					() => {}
				)
			];
		}
}
function loadAnswers(id, s) {
	if (!s || expired(s) || s.status !== "active" || s.members?.[uid] !== "accepted" || !roundGames.includes(s.type))
		return;
	let key = id + ":" + (s.round || 0);
	if (s.type === "story")
		for (let i = 0; i < (s.round || 0); i++) {
			let previous = id + ":" + i;
			if (!answerCache[previous]?.all && !answerCache[previous]?.loading) {
				answerCache[previous] = { loading: true };
				get(R("answers/" + id + "/" + i))
					.then(x => {
						answerCache[previous] = { all: x.val() };
						render();
					})
					.catch(() => {
						delete answerCache[previous];
					});
			}
		}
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
							maybeFinish(id, sessions[id]);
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
	if (!s || expired(s)) return "";
	let state = s.members?.[uid];
	if (state === "declined") return "";
	return card(
		`<div class="row"><div class="avatar">${games[s.type]?.icon || "🎮"}</div><div class="grow"><b>${esc(games[s.type]?.name)}</b><div class="muted">${
			ids(s)
				.filter(x => x !== uid)
				.map(name)
				.map(esc)
				.join(", ") || "Solo"
		} · ${esc(s.status)}${s.mode ? ` · ${esc(modeLabels[s.mode] || s.mode)}` : ""}</div></div></div>${state === "invited" ? (s.mode === "flirty" ? '<p class="muted">Tema teasing: terima hanya jika nyaman. Kamu bisa menolak undangan.</p>' : "") + btn("Accept", "accept", id, "full") + btn("Decline", "decline", id, "secondary full") : btn("Open session", "open", id, "secondary full")}`
	);
}
function homeSessionCard(id, s) {
	if (!s || expired(s) || !["pending", "active"].includes(s.status) || s.members?.[uid] === "declined") return "";
	const invited = s.members?.[uid] === "invited";
	const peers =
		ids(s)
			.filter(u => u !== uid)
			.map(name)
			.map(esc)
			.join(", ") || "Solo";
	return `<article class="home-session"><div class="home-session-top"><span class="session-label">${invited ? "Undangan untukmu" : s.status === "active" ? "Sesi berlangsung" : "Menunggu teman"}</span><span class="session-icon" aria-hidden="true">${esc(games[s.type]?.icon || "🎮")}</span></div><h3>${esc(games[s.type]?.name || "Game")}</h3><p>${peers}${s.mode ? ` · ${esc(modeLabels[s.mode] || s.mode)}` : ""}</p>${invited && s.mode === "flirty" ? '<p class="muted">Tema teasing: terima hanya jika nyaman.</p>' : ""}<div class="home-session-actions">${invited ? btn("Terima", "accept", id, "home-cta") + btn("Tolak", "decline", id, "secondary") : btn("Lanjutkan", "open", id, "home-cta")}</div></article>`;
}
function gameWheelView() {
	const options = wheelCandidates(games, playableGames);
	const step = 360 / options.length;
	const colors = ["#eed7c3", "#dce6d4", "#e6ddeb", "#f1dcd4"];
	const gradient = options.map((_, i) => `${colors[i % colors.length]} ${i * step}deg ${(i + 1) * step}deg`).join(",");
	const icons = options
		.map((type, i) => {
			const angle = ((i + 0.5) * step * Math.PI) / 180;
			return `<span class="wheel-icon" style="transform:translate(-50%,-50%) translate(${Math.sin(angle) * 82}px,${-Math.cos(angle) * 82}px)" title="${esc(games[type].name)}">${games[type].icon}</span>`;
		})
		.join("");
	return card(
		`<div class="eyebrow">Pilihan cepat · dua pemain</div><h2>Putar game acak.</h2><p class="muted">Semua ${options.length} game aktif ikut putaran. Putaran tidak membuat sesi; undangan baru dibuat setelah kamu meninjau pilihannya.</p><div class="wheel-wrap"><div class="wheel-pointer">▼</div><div class="game-wheel" id="game-wheel" style="background:conic-gradient(${gradient});transform:rotate(${wheelRotation}deg)">${icons}<span class="wheel-hub">🎲</span></div></div>${wheelSpinning ? '<p class="muted center" role="status">Memilih game…</p>' : wheelResult ? `<div class="wheel-result" role="status"><b>${esc(games[wheelResult].icon)} ${esc(games[wheelResult].name)}</b><small>${esc(games[wheelResult].desc)}</small></div>${btn("Lanjut ke undangan", "wheelInvite", "", "full")}` : ""}${btn(wheelResult ? "Putar lagi" : "Putar sekarang", "spinWheel", "", "secondary full")}`
	);
}
function kotobaBankView() {
	const pool = kotobaPool(customKotoba, kotobaListCategory);
	const queryText = kotobaSearch.trim().toLocaleLowerCase();
	const filtered = pool.filter(
		q => !queryText || q.data.slice(0, 3).some(v => String(v).toLocaleLowerCase().includes(queryText))
	);
	return (
		heading("Kotoba Kissa", "Bank kotoba.", "Empat materi · soal tanpa kanji") +
		btn("← Kembali ke undangan", "nav", "invite", "secondary full") +
		card(
			`<h3>Tambah kotoba</h3><form id="kotoba-form"><label>Hiragana / katakana</label><input name="jp" maxlength="40" required placeholder="うれしい"><label>Romaji</label><input name="romaji" maxlength="60" required placeholder="ureshii"><label>Arti Indonesia</label><input name="meaning" maxlength="80" required placeholder="senang"><label>Catatan (opsional)</label><input name="note" maxlength="120" placeholder="Misalnya: untuk perasaan"><button class="full">Simpan kotoba</button></form>`
		) +
		card(
			`<form id="kotoba-filter"><label>Materi</label><select name="category">${Object.entries(kotobaCategories)
				.map(
					([id, label]) => `<option value="${id}" ${id === kotobaListCategory ? "selected" : ""}>${esc(label)}</option>`
				)
				.join(
					""
				)}</select><label>Cari kata, romaji, atau arti</label><input name="search" value="${esc(kotobaSearch)}" placeholder="Cari kotoba"><button class="full">Tampilkan</button></form>`
		) +
		`<p class="muted">${filtered.length} soal · menampilkan ${Math.min(filtered.length, kotobaVisible)}. Kotoba tambahan masuk ke sesi baru.</p>` +
		filtered
			.slice(0, kotobaVisible)
			.map(({ key, data }) =>
				card(
					`<b>${esc(data[0])}</b> · ${esc(data[1])}<p>${esc(data[2])}</p>${key.startsWith("c_") && customKotoba[key.slice(2)]?.owner === uid ? btn("Hapus", "deleteKotoba", key.slice(2)) : ""}`
				)
			)
			.join("") +
		(filtered.length > kotobaVisible ? btn("Tampilkan lebih banyak", "kotobaMore", "", "secondary full") : "")
	);
}
function render() {
	const timeTheme = applyTimeTheme();
	if (!me || !uid) {
		portalView();
		return;
	}
	if (roomChatEl) {
		const current = sessions[gameId];
		if (
			screen !== "play" ||
			!current ||
			expired(current) ||
			accepted(current).length !== 2 ||
			!accepted(current).includes(chatPeer)
		)
			closeChat();
		else {
			const indicator = roomChatEl.querySelector(".chat-peer-presence");
			if (indicator) indicator.innerHTML = presenceIndicator(chatPeer);
		}
	}
	document.body.classList.remove("locked");
	let html = `<header><div class="time-brand"><span class="time-brand-icon" aria-hidden="true">${timeIcons[timeTheme].symbol}</span><div><strong>on duty, off topic.</strong><div class="muted">${connected ? "Connected" : "Reconnecting…"}</div></div></div>${btn("🔔 " + unread(), "nav", "notifications")}${btn(face(uid) + " Profile", "nav", "profile")}</header>`;
	if (notice) html += `<div class="notice">${esc(notice)}</div>`;
	if (error) html += `<p class="error">${esc(error)}</p>`;
	if (screen === "home") {
		homeGreeting = greetingFor(serverNow());
		const peers = list(people).filter(([u]) => u !== uid);
		const ongoing = list(sessions)
			.filter(([, s]) => s && ["pending", "active"].includes(s.status))
			.sort((a, b) => (b[1].lastActivity || b[1].createdAt || 0) - (a[1].lastActivity || a[1].createdAt || 0))
			.map(([id, s]) => homeSessionCard(id, s))
			.filter(Boolean);
		html += `<div class="hero home-hero">${homeSky(timeTheme)}${heading("Questionable productivity club", `${homeGreeting}, ${name(uid)}!`)}<p class="home-intro">Ada waktu sebentar? Pilih sesuatu yang seru untuk dimainkan bersama.</p></div><div class="home-section-head"><h2>The usual suspects.</h2>${btn("Lihat semua", "nav", "people", "section-link")}</div><div class="home-people">${peers.length ? peers.map(([u, p]) => `<article class="home-person"><div class="avatar">${esc(p.avatar)}</div><div class="grow"><b>${esc(p.name)}</b><div class="muted">${presenceIndicator(u)} ${esc(p.status || statuses[0])}</div></div><button class="home-chat" type="button" data-action="chat" data-arg="${esc(u)}" aria-label="Kirim pesan ke ${esc(p.name)}">✉</button></article>`).join("") : '<p class="muted">Belum ada teman yang terhubung.</p>'}</div><div class="home-section-head"><h2>Masih ada giliran.</h2><small>${ongoing.length} sesi aktif</small></div>${ongoing.length ? ongoing.join("") : '<p class="muted">Belum ada permainan yang menunggu.</p>'}<div class="home-section-head"><h2>Pilih suasananya.</h2>${btn("Semua game", "nav", "games", "section-link")}</div><div class="home-game-grid">${[
			"snake",
			"kotoba",
			"sync",
			"reply"
		]
			.filter(k => playableGames.includes(k) && games[k])
			.map(k => [k, games[k]])
			.map(
				([k, g]) =>
					`<button class="home-game-tile" data-action="choose" data-arg="${esc(k)}"><span aria-hidden="true">${esc(g.icon)}</span><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></button>`
			)
			.join("")}</div>`;
	}
	if (screen === "games") {
		html += heading("Choose your distraction", "Pick a game.");
		html += gameWheelView();
		html += `<div class="game-list">${list(games)
			.filter(([k]) => playableGames.includes(k))
			.map(
				([k, g]) =>
					`<button class="tile game-list-row" data-action="choose" data-arg="${esc(k)}"><span class="game-list-icon">${esc(g.icon)}</span><span class="game-list-copy"><b>${esc(g.name)}</b><small>${esc(g.desc)} · ${g.min}–${g.max} pemain</small></span><span class="game-list-arrow" aria-hidden="true">›</span></button>`
			)
			.join("")}</div><h2 style="margin-top:24px">My sessions</h2>${list(sessions)
			.map(([id, s]) => sessionCard(id, s))
			.join("")}`;
	}
	if (screen === "invite") {
		let g = games[chosenGame];
		html +=
			heading(g.name, "Choose your accomplices.", `${selected.length + 1}/${g.max} players`) +
			card(`<p>${esc(instructions[chosenGame])}</p>`) +
			questionSettings() +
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
	if (screen === "questions") html += questionLab();
	if (screen === "kotobaBank") html += kotobaBankView();
	if (screen === "play") {
		let s = sessions[gameId];
		html += btn("← Games", "nav", "games");
		html += s && !expired(s) ? playView(gameId, s) : "<p>Session unavailable or expired.</p>";
		if (s && !expired(s) && accepted(s).length === 2 && accepted(s).includes(uid)) {
			const peer = accepted(s).find(u => u !== uid),
				count = unreadPeer(peer);
			html += `<button type="button" class="room-chat-fab" data-action="roomChat" data-arg="${esc(peer)}" aria-label="Chat dengan ${esc(name(peer))}${count ? ", " + count + " pesan baru" : ""}">💬 <span>Chat${count ? ` <b class="room-chat-count">${count}</b>` : ""}</span></button>`;
		}
	}
	if (screen === "chat") {
		html +=
			`<div class="chat-page-title">${btn("← People", "nav", "people", "secondary")}<div class="eyebrow">Private conversation</div><h1>Chat.</h1></div>` +
			`<section class="chat-card" aria-label="Chat dengan ${esc(name(chatPeer))}"><div class="chat-head"><span class="chat-head-avatar" aria-hidden="true">${esc(face(chatPeer))}</span><div class="chat-head-copy"><b>${esc(name(chatPeer))} <span class="chat-peer-presence">${presenceIndicator(chatPeer)}</span></b><small>Pesan berlaku 8 jam</small></div></div><div id="chat-pin-bar"></div><div id="chat-log" class="chat-log" role="log" aria-live="polite"></div><div id="chat-reply-bar"></div>${chatComposer()}</section><div class="chat-maintenance">${btn("Hapus chat untuk keduanya", "clearChat", "", "secondary full")}<p class="muted">Chat yang dihapus hilang untuk kedua pemain. Pesan yang berumur lebih dari 8 jam dibersihkan saat salah satu pemain terhubung.</p></div>`;
	}
	if (screen === "people") {
		html += heading("The usual suspects", "People.");
		html += list(people)
			.filter(([u]) => u !== uid)
			.map(([u, p]) =>
				card(
					`<div class="row"><div class="avatar">${esc(p.avatar)}</div><div class="grow"><b>${esc(p.name)}</b><div class="muted">${esc(p.status)}</div></div></div><div class="people-actions">${btn("Chat" + (unreadPeer(u) ? " (" + unreadPeer(u) + ")" : ""), "chat", u)}${btn("Nudge", "nudge", u)}${btn("VS", "versus", u)}${btn("✳ Kirim catatan", "surpriseInvite", u)}</div>`
				)
			)
			.join("");
	}
	if (screen === "surpriseSend") {
		html +=
			btn("← People", "nav", "people") +
			heading("A little detour", "Kirim catatan.", `Untuk ${name(specialPeer)} · hanya dia yang akan melihatnya.`) +
			card(
				`<p>Siapkan tautan panggilan suara dari WhatsApp → Panggilan → Buat tautan panggilan. Catatan muncul sekali pada akun penerima.</p><form id="surprise-form"><label for="surprise-link">Tautan panggilan suara</label><input id="surprise-link" type="url" name="callLink" required maxlength="160" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://call.whatsapp.com/voice/..."><button class="full" ${busy ? "disabled" : ""}>Kirim catatan</button></form><small>Tautan hanya dibaca oleh penerima dan dihapus setelah catatan dibuka.</small>`
			);
	}
	if (screen === "nudge") {
		html += heading("No particular reason", "Send a distraction.", name(gameId));
		html +=
			nudges.map((n, i) => btn(n, "sendNudge", i, "secondary full")).join("") +
			`<form id="note"><label>Private note</label><textarea name="message" maxlength="240" required></textarea><button class="full">Send note</button></form>`;
	}
	if (screen === "inbox") {
		const notes = list(inbox)
			.filter(
				([, m]) =>
					m && (!m.type || ["nudge", "note"].includes(m.type)) && (!clockReady || m.at > serverNow() - CHAT_TTL)
			)
			.sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
		html += heading("Little interruptions", "Inbox.", "Nudge dan catatan pribadi dari teman.");
		html += notes.length
			? `<div class="inbox-feed">${notes.map(([id, m]) => `<article class="inbox-card"><div class="inbox-card-head"><b>${m.type === "note" ? "Catatan pribadi" : "Nudge"} · ${esc(name(m.from))}</b><time data-relative-at="${Number(m.at) || 0}">${esc(relativeTime(m.at))}</time></div><p>${esc(m.text)}</p>${btn("Hapus", "dismiss", id, "secondary")}</article>`).join("")}</div>`
			: '<p class="muted">Belum ada nudge atau catatan pribadi.</p>';
	}
	if (screen === "ranks") {
		let t = stats.totals || counters();
		html +=
			heading("Permanent statistics", "Gabut report.") +
			`<section class="report-summary"><small>TOTAL POINTS</small><strong>${t.points}</strong><p>${t.losses} losses · ${t.draws} draws · best streak ${t.longest}</p>${Object.keys(pendingStats).length ? "<small>New results are being synchronized.</small>" : ""}</section><div class="report-metrics"><div><b>${t.games}</b><small>games</small></div><div><b>${t.wins}</b><small>wins</small></div><div><b>${t.streak}</b><small>streak</small></div></div>` +
			`<h2>Daily leaderboard · WIB</h2>` +
			rankView(true) +
			`<h2>Lifetime leaderboard</h2>` +
			rankView(false) +
			`<h2>Achievements</h2><div class="grid">${list(achievementLabels)
				.map(([k, v]) => card(`<b>${stats.achievements?.[k] ? "🏅" : "🔒"} ${esc(v)}</b>`))
				.join("")}</div><h2>By game</h2>` +
			list(games)
				.map(([k, g]) => {
					let a = stats.games?.[k] || counters();
					return card(
						`<b>${esc(g.name)}</b><p>${a.games} games · ${a.points} pts</p><small>${a.wins} W / ${a.losses} L / ${a.draws} D${a.attempted ? " · " + Math.round((a.correct / a.attempted) * 100) + "% correct" : ""}</small>`
					);
				})
				.join("");
	}
	if (screen === "versus")
		html +=
			heading("Private rivalry", "VS statistics") +
			versus(peerForStats) +
			list(games)
				.map(([k, g]) => `<h3>${esc(g.name)}</h3>` + versus(peerForStats, k))
				.join("");
	if (screen === "notifications") {
		let items = liveAlerts().sort((a, b) => b[1].at - a[1].at || b[0].localeCompare(a[0]));

		html +=
			heading("Unnecessary interruptions", "Notifications.") +
			(items.length
				? btn("Clear all notifications", "clearAlerts", "", "secondary full") +
					`<div class="inbox-feed">${items.map(([k, a]) => notificationCard(k, a)).join("")}</div>`
				: '<p class="muted">No notifications.</p>');
	}

	if (screen === "profile") {
		html += heading("Your unofficial identity", "Profile.");
		const currentStatus = people[uid]?.status || statuses[0];
		const customStatus = !statuses.includes(currentStatus);
		html += `<form id="profile"><label>Display name</label><input name="name" maxlength="30" required value="${esc(people[uid]?.name || me.name)}"><label>Avatar</label><select name="avatar">${avatars.map(a => `<option ${face(uid) === a ? "selected" : ""}>${a}</option>`).join("")}</select><label for="profile-status-mode">Status</label><select id="profile-status-mode" name="statusMode">${statuses.map(s => `<option value="${esc(s)}" ${currentStatus === s ? "selected" : ""}>${esc(s)}</option>`).join("")}<option value="__custom" ${customStatus ? "selected" : ""}>Tulis status sendiri…</option></select><div id="custom-status-fields" ${customStatus ? "" : "hidden"}><label for="profile-custom-status">Status buatan sendiri</label><input id="profile-custom-status" name="customStatus" maxlength="40" ${customStatus ? "required" : ""} value="${esc(customStatus ? currentStatus : "")}" placeholder="Contoh: lagi pengin ngobrol"></div><button class="full">Save profile</button></form><h2>Notifications</h2>${list(
			defaultPrefs
		)
			.map(([k, v]) => btn(k + ": " + (prefs[k] ? "On" : "Off"), "togglePref", k, "secondary full"))
			.join(
				""
			)}${btn("Question Lab", "nav", "questions", "secondary full")}${btn("Logout", "logout", "", "secondary full")}`;
	}
	html += `<nav class="bottom-nav" aria-label="Navigasi utama">${[
		["home", "⌂", "Home"],
		["games", "♟", "Games"],
		["people", "♧", "People"],
		["inbox", "✉", "Inbox"],
		["ranks", "★", "Report"]
	]
		.map(([k, i, n]) => {
			const count = k === "people" ? unreadChats() : k === "inbox" ? unreadInbox() : 0;
			return `<button type="button" class="${navSection(screen) === k ? "active" : ""}" ${navSection(screen) === k ? 'aria-current="page"' : ""} aria-label="${n}${count ? `, ${count} ${k === "people" ? "pesan baru" : "nudge atau catatan baru"}` : ""}" data-action="nav" data-arg="${k}"><span class="nav-icon">${i}${count ? `<b class="nav-badge" aria-hidden="true">${count > 9 ? "9+" : count}</b>` : ""}</span>${n}</button>`;
		})
		.join("")}</nav><p class="footer">Professionally responsible. Occasionally unserious.</p>`;
	if (screen === "chat" && el.querySelector("#chat-form")) {
		refreshBell();
		drawChat();
		drawTyping();
		return;
	}
	const showingLastAnswer =
		screen === "play" &&
		sessions[gameId]?.status === "active" &&
		roundGames.includes(sessions[gameId]?.type) &&
		(sessions[gameId].round || 0) + 1 === sessions[gameId].total &&
		!!answerCache[gameId + ":" + (sessions[gameId].round || 0)]?.all;
	if (
		document.activeElement?.matches("input,textarea,select") &&
		el.contains(document.activeElement) &&
		!el.querySelector("#access") &&
		!showingLastAnswer
	)
		return;
	if (showingLastAnswer) document.activeElement?.blur();
	el.innerHTML = html;
	if (showingLastAnswer && !lastRevealShown.has(gameId)) {
		lastRevealShown.add(gameId);
		requestAnimationFrame(() => el.querySelector(".final-round-reveal")?.scrollIntoView({ block: "start" }));
	}
	if (screen === "chat") {
		drawChat();
		drawTyping();
		refreshChatImagePreview();
		resizeChatInput(el.querySelector("#chat-input"));
		let pane = el.querySelector("#chat-log");
		if (pane) pane.scrollTop = pane.scrollHeight;
	}
}
function snakeView(s) {
	const b = s.board || initialBoard(),
		p = accepted(s),
		player = b.turn % 2,
		myTurn = p[player] === uid;
	// Use the shared profile avatar for each roster member on both screens.
	const faceFor = i => esc(face(p[i]));
	const cells = squares()
		.map(n => {
			const jump = ladders[n] || snakes[n];
			const prompt = b.version === 2 ? promptSquares.includes(n) : legacyPrompts[n] !== undefined;
			const kind = ladders[n] ? "ladder" : snakes[n] ? "snake" : prompt ? "prompt" : n === 30 ? "finish" : "";
			const icon = ladders[n] ? "🪜" : snakes[n] ? "🐍" : prompt ? "💬" : n === 30 ? "🏁" : "";
			const pieces = [
				b.p0 === n ? `<span class="snake-piece first">${faceFor(0)}</span>` : "",
				b.p1 === n ? `<span class="snake-piece second">${faceFor(1)}</span>` : ""
			].join("");
			return `<div class="snake-cell ${kind}" aria-label="Petak ${n}${jump ? " menuju " + jump : ""}"><b>${n}</b><span class="snake-icon">${icon}</span>${jump ? `<small>${ladders[n] ? "↗" : "↘"} ${jump}</small>` : ""}<div class="snake-pieces">${pieces}</div></div>`;
		})
		.join("");
	let info = `<div class="snake-players">${p.map((u, i) => `<div class="snake-player ${player === i && b.phase !== "done" ? "active" : ""}"><span>${faceFor(i)}</span><div><b>${esc(name(u))}</b><small>Petak ${b[i ? "p1" : "p0"]}/30</small></div></div>`).join("")}</div>`;
	info += `<div class="snake-board" role="img" aria-label="Papan ular tangga 30 petak">${cells}</div><p class="muted snake-paths">🪜 3→11 · 8→16 · 19→27<br>🐍 14→5 · 21→10 · 26→17</p>`;
	if (b.last)
		info += card(
			`<small>Langkah terakhir · ${esc(name(p[b.last.player]))}</small><p>🎲 ${b.last.roll} · ${b.last.from || "Mulai"} → ${b.last.land}${b.last.to !== b.last.land ? " → " + b.last.to : ""}</p>${b.last.note ? `<div class="snake-last-answer"><b>💬 ${esc(promptForBoard(b) || "Pertanyaan petak " + b.last.land)}</b><p>${esc(b.last.note)}</p></div>` : ""}`
		);
	if (b.phase === "done")
		return info + card(`<h2>🏁 ${esc(name(p[b.last.player]))} sampai di petak 30!</h2><p>Menyiapkan hasil akhir…</p>`);
	if (b.phase === "prompt") {
		info += card(
			`<div class="eyebrow">Petak obrolan · ${b.last.land}</div><h2>${esc(promptForBoard(b) || "Pilih satu hal seru untuk diceritakan.")}</h2><p class="muted">${esc(name(p[player]))} menjawab atau melewati. Pertanyaan ini terlihat di kedua layar.</p>${myTurn ? `<form id="snake-note"><label>Jawaban singkat (opsional)</label><input name="note" maxlength="180" placeholder="Tulis jawaban…"><button class="full">Kirim & lanjut</button></form>${btn("Lewati & lanjut", "snakeSkip", "", "secondary full")}` : '<p class="muted">Menunggu jawaban temanmu…</p>'}`
		);
		return info;
	}
	info += card(
		`<div class="eyebrow">Giliran ${esc(name(p[player]))}</div><h2>${b.phase === "move" ? "Dadu menunjukkan " + b.roll : "Siap jalan?"}</h2><p>${b.phase === "move" ? "Lihat hasil dadu, lalu tekan Jalan untuk menggerakkan pion." : myTurn ? "Lempar dadu untuk memulai giliranmu." : "Menunggu temanmu melempar dadu."}</p>${myTurn ? btn(b.phase === "move" ? "👣 Jalan " + b.roll + " langkah" : "🎲 Lempar dadu", b.phase === "move" ? "snakeMove" : "snakeRoll", "", "full") : ""}`
	);
	return info;
}
async function snakeAction(action) {
	const id = gameId,
		s = sessions[id];
	if (!s || s.type !== "snake" || s.status !== "active") throw Error("Sesi tidak tersedia.");
	const roll = action === "roll" ? 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 6) : 0;
	const tx = await runTransaction(
		R(`sessions/${id}/board`),
		old => {
			if (!old || accepted(s)[old.turn % 2] !== uid || old.phase !== action) return;
			return action === "roll" ? rolledBoard(old, roll) : movedBoard(old);
		},
		{ applyLocally: false }
	);
	if (!tx.committed) throw Error("Giliran berubah. Muat ulang sesi lalu coba lagi.");
	const next = tx.snapshot.val();
	if (next.phase !== "done") {
		const patch = { [`sessions/${id}/lastActivity`]: serverTimestamp() };
		if (action === "move" && next.phase === "roll")
			alertPatch(accepted(s)[next.turn % 2], "turn", id, patch, `snake_${id}_${next.turn}`);
		await update(R(), patch).catch(() => {});
	}
	if (next.phase === "done") maybeFinish(id, { ...s, board: next });
}
async function submitSnakeNote(note) {
	const id = gameId,
		s = sessions[id];
	if (!s || s.type !== "snake" || s.status !== "active") throw Error("Sesi tidak tersedia.");
	const tx = await runTransaction(
		R(`sessions/${id}/board`),
		old => {
			if (!old || old.phase !== "prompt" || accepted(s)[old.turn % 2] !== uid) return;
			return answeredBoard(old, note);
		},
		{ applyLocally: false }
	);
	if (!tx.committed) throw Error("Pertanyaan sudah ditutup atau giliran berubah.");
	const next = tx.snapshot.val(),
		patch = { [`sessions/${id}/lastActivity`]: serverTimestamp() };
	alertPatch(accepted(s)[next.turn % 2], "turn", id, patch, `snake_${id}_${next.turn}`);
	await update(R(), patch).catch(() => {});
}
function lastRoundReveal(id, s) {
	if (!roundGames.includes(s.type)) return "";
	const r = s.total - 1,
		data = finishedAnswers[id]?.all || answerCache[id + ":" + r]?.all;
	if (!data) return card('<p class="muted">Memuat jawaban soal terakhir…</p>');
	const question = questionAt(s, s.type === "story" ? 0 : r);
	const prompt = Array.isArray(question) ? question[0] : question;
	const headingText =
		s.type === "choice"
			? "This or that?"
			: s.type === "rps"
				? "Choose your weapon (of comedy)."
				: String(prompt || "Soal terakhir");
	let answerRows = accepted(s)
		.map(u => `<p><b>${esc(name(u))}</b>: ${esc(roundLabel(s, r, data[u]?.value) ?? "—")}</p>`)
		.join("");
	let correct = "";
	if (["trivia", "kotoba"].includes(s.type) && Array.isArray(question))
		correct = `<p><b>Jawaban benar:</b> ${esc(question[1]?.[question[2]] ?? "—")}</p>`;
	return card(`<div class="eyebrow">Jawaban terakhir</div><h3>${esc(headingText)}</h3>${answerRows}${correct}`);
}
function playView(id, s) {
	let g = games[s.type],
		p = accepted(s),
		r = s.round || 0,
		host = s.host === uid;
	let h = `<div class="hero">${heading("Private session", g.name, ids(s).map(name).join(" · "))}</div><details class="card"><summary>How to play</summary><p>${esc(instructions[s.type])}</p></details>`;
	if (s.members[uid] !== "accepted") return h + sessionCard(id, s);
	if (s.status === "pending") {
		h += ids(s)
			.map(u => card(`${esc(name(u))} · ${esc(s.members[u])}`))
			.join("");
		if (host && p.length >= g.min && (g.max !== 2 || p.length === 2))
			h += btn("Start with accepted players", "start", id, "full");
		return h + '<p class="muted">Waiting for invitations.</p>';
	}
	if (s.status === "finished") return h + lastRoundReveal(id, s) + resultView(id, s);
	if (roundGames.includes(s.type) && r + 1 === s.total && answerCache[id + ":" + r]?.all)
		return (
			h +
			`<section class="final-round-reveal" role="status">${lastRoundReveal(id, s)}${btn("Lihat hasil akhir", "next", id, "full")}</section>`
		);
	if (s.type === "snake") return h + snakeView(s);
	if (s.type === "ttt" || s.type === "connect") {
		let w = s.type === "ttt" ? 3 : 7,
			hh = s.type === "ttt" ? 3 : 6,
			b = boardState(s.moves, p, w, hh, w === 3 ? 3 : 4);
		h += `<p>${b.done ? (b.winner ? esc(name(b.winner)) + " wins!" : "A draw.") : esc(name(p[b.turn % 2])) + "'s turn"}</p><div class="board ${w === 7 ? "connect" : ""}" style="grid-template-columns:repeat(${w},1fr)">${b.b.map((v, i) => `<button data-action="move" data-arg="${w === 7 ? i % 7 : i}" ${b.done || p[b.turn % 2] !== uid || (w === 3 && v) || (w === 7 && b.b[i % 7]) ? "disabled" : ""}>${v ? (v === p[0] ? "✕" : "◯") : "·"}</button>`).join("")}</div>`;
		if (b.done && (host || s.version)) h += btn("Finish game", "finish", id, "full");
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
			taskList(s)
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
	if (gentleGames.includes(s.type)) {
		let prompt = questionAt(s, s.type === "story" ? 0 : r),
			turn = p[r % 2],
			textual = ["story", "sync", "fill"].includes(s.type);
		q = Array.isArray(prompt) ? prompt[0] : prompt;
		h += `<div class="eyebrow">Bagian ${r + 1} / ${s.total}</div><h2>${esc(q)}</h2>`;
		if (s.type === "story") {
			let previous = Array.from({ length: r }, (_, i) => answerCache[id + ":" + i]?.all?.[p[i % 2]]?.value).filter(
				x => typeof x === "string" && x.trim()
			);
			if (previous.length) h += card(`<h3>Cerita sejauh ini</h3>${previous.map(x => `<p>${esc(x)}</p>`).join("")}`);
			h += `<p class="muted">Giliran ${esc(name(turn))} menulis. Teman lain menunggu hasilnya.</p>`;
		}
		if (a.all) {
			h += (s.type === "story" ? [turn] : p)
				.map(u => card(`<b>${esc(name(u))}</b><p>${esc(roundLabel(s, r, a.all[u]?.value) ?? "—")}</p>`))
				.join("");
			if (s.type === "sync" || s.type === "plan" || s.type === "reply")
				h += card(a.all[p[0]]?.value === a.all[p[1]]?.value ? "Satu frekuensi!" : "Dua pilihan, satu cerita.");
			if (s.type === "radar") h += card(`Jarak jawaban: ${Math.abs(a.all[p[0]]?.value - a.all[p[1]]?.value)} poin`);
			if (host || (s.version && r + 1 >= s.total))
				h += btn(r + 1 >= s.total ? "Lihat hasil akhir" : "Bagian berikutnya", "next", id, "full");
			else h += '<p class="muted">Menunggu pembuat sesi.</p>';
		} else if (a.mine !== null && a.mine !== undefined) {
			h += card("<h3>Jawaban tersimpan.</h3><p>Menunggu temanmu.</p>");
		} else if (s.type === "story" && uid !== turn) {
			h += btn("Siap lanjut", "answer", "-1", "full");
		} else if (textual) {
			h += `<form id="game-answer"><label>${s.type === "sync" ? "Satu kata" : s.type === "story" ? "Satu kalimat" : "Isi titik-titik"}</label><input name="value" maxlength="${s.type === "sync" ? 40 : 180}" autocomplete="off" required><button class="full">Kirim jawaban</button></form>`;
		} else if (s.type === "radar") {
			h += `<div class="options">${Array.from({ length: 11 }, (_, i) => btn(String(i), "answer", i)).join("")}</div>`;
		} else {
			h += `<div class="options">${prompt
				.slice(1)
				.map((o, i) => btn(o, "answer", i))
				.join("")}</div>`;
		}
		h += `<p class="muted">${Object.keys(a.ready || {}).length}/2 siap · tanpa timer.</p>`;
		return h;
	}
	if (s.type === "kotoba") {
		let x = questionAt(s, r);
		if (!Array.isArray(x) || !Array.isArray(x[1])) return h + card("Kotoba sesi belum siap. Coba buka kembali sesi.");
		q = x[0];
		opts = x[1];
		const reverse = x[6] === "japanese";
		h += `<div class="kotoba-prompt"><span class="eyebrow">${reverse ? "Arti ini dalam bahasa Jepang?" : "ことば · Apa artinya?"}</span><div class="kotoba-jp ${reverse ? "kotoba-meaning" : ""}">${esc(q)}</div>${reverse ? "" : `<div class="muted">${kotobaHint === id + ":" + r || a.all ? esc(x[3]) : btn("Lihat romaji", "kotobaHint", "", "secondary")}</div>`}</div>`;
	} else if (s.type === "guess") {
		let x = questionAt(s, r);
		q = x[0];
		opts = x.slice(1);
		h += `<p class="muted">${uid === p[r % 2] ? "Answer for yourself" : "Guess " + esc(name(p[r % 2])) + "’s answer"}</p>`;
	} else if (s.type === "choice") {
		q = "This or that?";
		opts = questionAt(s, r);
	} else if (s.type === "rps") {
		q = "Choose your weapon (of comedy).";
		opts = ["✊ Rock", "✋ Paper", "✌️ Scissors"];
	} else if (s.type === "vote") {
		q = questionAt(s, r);
		opts = p.map(name);
	} else {
		let x = questionAt(s, r);
		q = x[0];
		opts = x[1];
	}
	h += `<div class="eyebrow">Round ${r + 1} / ${s.total}</div>${s.type === "kotoba" ? "" : `<h2>${esc(q)}</h2>`}`;
	if (a.all) {
		h += p.map(u => card(`<b>${esc(name(u))}</b><p>${esc(opts[a.all[u]?.value] ?? "Skipped")}</p>`)).join("");
		if (s.type === "trivia" || s.type === "kotoba")
			h += card(
				`${s.type === "kotoba" ? (questionAt(s, r)[6] === "japanese" ? "Bahasa Jepang: " : "Arti: ") : "Correct: "}${esc(opts[questionAt(s, r)[2]])}${s.type === "kotoba" && questionAt(s, r)[6] === "japanese" ? ` · ${esc(questionAt(s, r)[3])}` : ""}${s.type === "kotoba" && questionAt(s, r)[4] ? `<p>${esc(questionAt(s, r)[4])}</p>` : ""}`
			);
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
		if (host || (s.version && r + 1 >= s.total))
			h += btn(r + 1 >= s.total ? "View final results" : "Next round", "next", id, "full");
		else h += '<p class="muted">Waiting for host.</p>';
	} else if (a.mine !== null && a.mine !== undefined) {
		h += card("<h2>Answer locked.</h2><p>Waiting for the other humans.</p>");
	} else {
		h += `<div class="options ${s.type === "kotoba" ? "kotoba-options" : ""}">${opts.map((o, i) => btn(o, "answer", i)).join("")}${s.type === "rps" || s.type === "kotoba" ? "" : btn("Skip question", "answer", -1)}</div>`;
	}
	h += `<p class="muted">${Object.keys(a.ready || {}).length}/${p.length} answered. No timer.</p>`;
	return h;
}
function rankView(daily) {
	let day = wibDay(serverNow());
	return (
		list(leaderboard)
			.sort((a, b) => (daily ? (b[1].days?.[day] || 0) - (a[1].days?.[day] || 0) : b[1].points - a[1].points))
			.map(([u, v], i) =>
				card(
					`<div class="row between"><span>${i + 1}. ${esc(face(u))} ${esc(name(u))}</span><b>${daily ? v.days?.[day] || 0 : v.points} pts</b></div>`
				)
			)
			.join("") || '<p class="muted">No results yet.</p>'
	);
}
el.addEventListener("submit", e => {
	e.preventDefault();
	let f = Object.fromEntries(new FormData(e.target));
	if (e.target.id === "chat-form") {
		return;
	}
	if (e.target.id === "snake-note") {
		document.activeElement?.blur();
		act(() => submitSnakeNote(String(f.note || "").trim() || "(dilewati)"));
		return;
	}
	if (e.target.id === "game-answer") {
		e.target.querySelector("button").disabled = true;
		document.activeElement?.blur();
		act(async () => {
			let s = sessions[gameId],
				r = s?.round || 0,
				value = String(f.value || "").trim();
			if (!s || !["story", "sync", "fill"].includes(s.type) || !value || value.length > (s.type === "sync" ? 40 : 180))
				throw Error("Jawaban tidak valid.");
			if (s.type === "story" && accepted(s)[r % 2] !== uid) throw Error("Belum giliranmu.");
			let patch = {
				[`answers/${gameId}/${r}/${uid}`]: { value },
				[`ready/${gameId}/${r}/${uid}`]: true,
				[`sessions/${gameId}/lastActivity`]: serverTimestamp()
			};
			for (let u of accepted(s).filter(u => u !== uid))
				alertPatch(u, "answered", gameId, patch, "answer_" + gameId + "_" + r + "_" + uid);
			await update(R(), patch);
		});
		return;
	}
	if (e.target.id === "kotoba-form") {
		act(async () => {
			const jp = String(f.jp || "").trim(),
				romaji = String(f.romaji || "").trim(),
				meaning = String(f.meaning || "").trim(),
				note = String(f.note || "").trim();
			if (
				!kanaOnly(jp) ||
				jp.length > 40 ||
				!romaji ||
				romaji.length > 60 ||
				!meaning ||
				meaning.length > 80 ||
				note.length > 120
			)
				throw Error("Isi kotoba dengan hiragana/katakana, romaji, dan arti yang valid.");
			if (kotobaPool(customKotoba).some(q => q.data[0] === jp)) throw Error("Kotoba ini sudah ada di bank.");
			const id = push(R("kotobaWords")).key;
			await set(R("kotobaWords/" + id), { jp, romaji, meaning, note, owner: uid });
			notice = "Kotoba ditambahkan untuk sesi baru.";
			e.target.reset();
		});
		return;
	}
	if (e.target.id === "kotoba-filter") {
		kotobaListCategory = Object.hasOwn(kotobaCategories, f.category) ? f.category : "all";
		kotobaSearch = String(f.search || "")
			.trim()
			.slice(0, 80);
		kotobaVisible = 40;
		render();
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
	} else if (e.target.id === "surprise-form") {
		act(async () => {
			const link = safeCallLink(String(f.callLink || "").trim());
			const peer = specialPeer;
			if (!link || !peer || peer === uid || !people[peer] || !connected)
				throw Error("Tautan atau penerima tidak valid. Gunakan tautan panggilan suara WhatsApp.");
			const key = push(R("specialInvites/" + peer)).key;
			await set(R("specialInvites/" + peer + "/" + key), { from: uid, callLink: link, sentAt: serverTimestamp() });
			document.activeElement?.blur();
			specialPeer = "";
			screen = "people";
			notice = "Catatan terkirim. Hanya penerima yang akan melihatnya.";
		});
	} else if (e.target.id === "profile") {
		act(async () => {
			const status = f.statusMode === "__custom" ? String(f.customStatus || "").trim() : String(f.statusMode || "");
			if (!status || status.length > 40 || (f.statusMode !== "__custom" && !statuses.includes(status)))
				throw Error("Status harus diisi dan maksimal 40 karakter.");
			await update(R("profiles/" + uid), { name: String(f.name || "").trim(), avatar: f.avatar, status });
			notice = "Profile updated.";
		});
	} else if (e.target.id === "note") {
		act(() => send(f.message, "note"));
	} else if (e.target.id === "question-form") {
		act(async () => {
			let d = customData(f.type, f.question, [f.o0, f.o1, f.o2, f.o3].slice(0, f.type === "choice" ? 2 : 4), f.correct),
				q = { type: f.type, data: d, owner: uid };
			let id = push(R("customQuestions/community")).key;
			if (f.visibility === "session") drafts[id] = q;
			else
				await set(
					R(
						f.visibility === "personal"
							? "customQuestions/personal/" + uid + "/" + id
							: "customQuestions/community/" + id
					),
					q
				);
			notice = "Question added.";
			e.target.reset();
			if (f.visibility !== "session")
				runTransaction(R("playerStats/" + uid), old => awardAuthor(old, serverNow()), { applyLocally: false })
					.then(() => aggregate())
					.catch(e => console.warn("Author achievement:", e.code || e.message));
		});
	}
});
el.addEventListener("change", e => {
	if (e.target.id === "question-type") {
		questionType = e.target.value;
		el.querySelector("#question-fields").innerHTML = questionFields(questionType);
	}
});
async function send(text, type = "nudge") {
	let key = push(R("inbox/" + gameId)).key,
		patch = {
			["inbox/" + gameId + "/" + key]: { from: uid, text: text.trim().slice(0, 240), at: serverTimestamp(), type }
		};
	if (type === "nudge") patch["nudgeCooldown/" + uid + "/" + gameId] = serverTimestamp();
	alertPatch(gameId, type, key, patch);
	await update(R(), patch);
	notice = "Message sent.";
	screen = "people";
}
el.addEventListener("change", e => {
	if (e.target.id === "profile-status-mode") {
		const custom = e.target.value === "__custom";
		const fields = el.querySelector("#custom-status-fields");
		const input = el.querySelector("#profile-custom-status");
		if (fields) fields.hidden = !custom;
		if (input) {
			input.required = custom;
			if (custom) input.focus();
		}
		return;
	}
	if (e.target.id !== "chat-file") return;
	const file = e.target.files?.[0];
	e.target.value = "";
	attachChatImage(file);
});
el.addEventListener("input", e => {
	resizeChatInput(e.target);
	onChatTypingInput(e.target);
	saveChatDraft(e.target);
});
el.addEventListener("click", e => {
	if (handleStickerClick(e.target)) return;
	if (e.target.closest("[data-chat-send]")) {
		sendChat(el.querySelector("#chat-form"));
		return;
	}
	if (e.target.closest("[data-chat-remove]")) {
		chatImageRequest++;
		chatImageDraft = "";
		chatImageError = "";
		chatImageBusy = false;
		refreshChatImagePreview();
		return;
	}
	const photo = e.target.closest("[data-chat-photo]");
	if (photo) {
		openChatPhoto(photo);
		return;
	}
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
	if (handleChatAction(a, x)) return;
	if (a === "surpriseInvite") {
		if (!x || x === uid || !people[x]) return;
		specialPeer = x;
		screen = "surpriseSend";
		render();
		return;
	}
	if (a === "spinWheel") {
		if (wheelSpinning) return;
		const options = wheelCandidates(games, playableGames);
		const previous = wheelResult;
		const random = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
		const result = chooseWheel(options, previous, random);
		const oldAngle = wheelRotation;
		const newAngle = wheelAngle(oldAngle, options.indexOf(result), options.length);
		wheelResult = "";
		wheelSpinning = true;
		document.activeElement?.blur();
		render();
		const disk = el.querySelector("#game-wheel");
		requestAnimationFrame(() => {
			if (disk?.isConnected) disk.style.transform = `rotate(${newAngle}deg)`;
		});
		wheelRotation = newAngle;
		wheelTimer = setTimeout(
			() => {
				wheelSpinning = false;
				wheelTimer = null;
				wheelResult = result;
				if (screen === "games" && me) render();
			},
			matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1900
		);
		return;
	}
	if (a === "wheelInvite") {
		if (!wheelResult || !wheelCandidates(games, playableGames).includes(wheelResult)) {
			error = "Pilihan tidak tersedia. Putar lagi.";
			render();
			return;
		}
		chosenGame = wheelResult;
		const peers = list(people).filter(([u]) => u !== uid);
		selected = peers.length === 1 ? [peers[0][0]] : [];
		mode = chosenGame === "reply" ? "flirty" : "mixed";
		roundCount = x === "kotoba" ? 5 : 10;
		if (x === "kotoba") {
			kotobaCategory = "all";
			kotobaDirection = "meaning";
		}
		rematchOf = "";
		screen = "invite";
		render();
		return;
	}
	if (a === "clearChat") {
		clearChat();
		return;
	}
	if (a === "chat") {
		openChat(x);
		return;
	}
	if (a === "versus") {
		peerForStats = x;
		screen = "versus";
		render();
		return;
	}
	if (a === "rematch") {
		let old = sessions[x];
		if (!old || !playableGames.includes(old.type)) {
			error = "Game ini sudah tidak menerima sesi baru. Hasil lama tetap tersedia.";
			render();
			return;
		}
		chosenGame = old.type;
		selected = accepted(old).filter(u => u !== uid);
		mode = old.mode === "custom" ? "mixed" : old.mode || "mixed";
		roundCount = old.total || 10;
		rematchOf = x;
		screen = "invite";
		render();
		return;
	}
	if (a === "nav") {
		if (screen === "chat" || roomChatEl) {
			closeChat();
			el.innerHTML = "";
		}
		screen = x;
		render();
		if (x === "inbox") markInboxRead();
		return;
	}
	if (a === "choose") {
		if (!playableGames.includes(x)) return;
		chosenGame = x;
		selected = [];
		mode = x === "reply" ? "flirty" : "mixed";
		roundCount = 10;
		rematchOf = "";
		screen = "invite";
		render();
		return;
	}
	if (a === "questionMode") {
		mode = x;
		render();
		return;
	}
	if (a === "kotobaCategory") {
		if (Object.hasOwn(kotobaCategories, x)) kotobaCategory = x;
		render();
		return;
	}
	if (a === "kotobaDirection") {
		if (x === "meaning" || x === "japanese") kotobaDirection = x;
		render();
		return;
	}
	if (a === "kotobaMore") {
		kotobaVisible += 40;
		render();
		return;
	}
	if (a === "questionSource") {
		source = x;
		render();
		return;
	}
	if (a === "roundCount") {
		roundCount = Number(x);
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
		if (roomChatEl) closeChat();
		gameId = x;
		screen = "play";
		loadAnswers(x, sessions[x]);
		render();
		return;
	}
	if (a === "roomChat") {
		openRoomChat(x);
		return;
	}
	if (a === "kotobaHint") {
		kotobaHint = gameId + ":" + (sessions[gameId]?.round || 0);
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
		if (a === "deleteKotoba") {
			if (customKotoba[x]?.owner !== uid) throw Error("Hanya pembuat kata yang dapat menghapusnya.");
			await set(R("kotobaWords/" + x), null);
			return;
		}
		if (a === "deleteQuestion") {
			let [v, id] = x.split(":");
			if (v === "session") delete drafts[id];
			else
				await set(
					R(v === "personal" ? "customQuestions/personal/" + uid + "/" + id : "customQuestions/community/" + id),
					null
				);
			return;
		}
		if (a === "readAlert") {
			await readAlert(x);
			return;
		}
		if (a === "clearAlerts") {
			let self = uid;
			let snap = await get(R("notifications/" + self));

			if (self !== uid || !snap.exists()) return;

			let patch = {};
			snap.forEach(child => {
				patch[child.key] = null;
			});

			if (Object.keys(patch).length) {
				await update(R("notifications/" + self), patch);
			}
			return;
		}
		if (a === "togglePref") {
			await set(R("notificationPreferences/" + uid), { ...prefs, [x]: !prefs[x] });
			return;
		}
		if (a === "logout") {
			if (uid) clearAccountDrafts(uid);
			await removeOwnPresence();
			await signOut(auth);
			return;
		}
		if (a === "create") {
			if (!playableGames.includes(chosenGame)) throw Error("Game ini sudah tidak tersedia untuk sesi baru.");
			let g = games[chosenGame];
			if (selected.length + 1 < g.min) throw Error("Pilih lebih banyak pemain.");
			let id = push(R("sessions")).key,
				members = { [uid]: "accepted" };
			selected.forEach(u => (members[u] = "invited"));
			let obj = {
				version: 2,
				host: uid,
				type: chosenGame,
				status: selected.length ? "pending" : "active",
				members,
				round: 0,
				playerCount: 1,
				roster: { 0: uid },
				total: chosenGame === "rps" ? 5 : roundCount,
				createdAt: serverTimestamp(),
				lastActivity: serverTimestamp()
			};
			if (banks[chosenGame]) {
				obj.mode = mode;
				obj.requestedRounds = roundCount;
				if (mode === "custom") {
					obj.customCandidates = currentCustom()
						.filter(q => q.type === chosenGame)
						.slice(0, 100);
					if (!obj.customCandidates.length) throw Error("Add at least one custom question first.");
				}
				if (!poolFor(chosenGame, mode, obj.customCandidates || []).length)
					throw Error("No questions in this category.");
				if (!selected.length) applyFields(obj, await selectQuestions(id, obj, [uid]));
			}
			if (chosenGame === "kotoba") {
				const entries = kotobaPool(customKotoba, kotobaCategory);
				if (entries.length < 4 || new Set(entries.map(q => q.data[2])).size < 4)
					throw Error(
						"Kategori ini memerlukan minimal empat kotoba dengan arti berbeda. Tambahkan kata di bank atau pilih materi lain."
					);
				obj.requestedRounds = roundCount;
				obj.kotobaCategory = kotobaCategory;
				obj.kotobaDirection = kotobaDirection;
			}
			if (rematchOf) obj.rematchOf = rematchOf;
			let patch = { ["sessions/" + id]: obj };
			Object.keys(members).forEach(u => {
				patch[`userSessions/${u}/${id}`] = true;
				if (u !== uid) alertPatch(u, rematchOf ? "rematch" : "invite", id, patch);
			});
			await update(R(), patch);
			if (source === "session") drafts = {};
			gameId = id;
			screen = "play";
			return;
		}
		if (a === "accept" || a === "decline") {
			let z = sessions[x];
			if (!z) throw Error("Invitation unavailable.");
			let patch = {
				[`sessions/${x}/members/${uid}`]: a === "accept" ? "accepted" : "declined",
				[`sessions/${x}/lastActivity`]: serverTimestamp()
			};
			if (a === "accept") alertPatch(z.host, "accept", x, patch, "accept_" + x + "_" + uid);
			if (a === "decline") patch[`userSessions/${uid}/${x}`] = null;
			await update(R(), patch);
			return;
		}
		if (a === "start") {
			let z = sessions[x],
				p = accepted(z);
			if (playableGames.includes(z.type) && (p.length < games[z.type].min || p.length > games[z.type].max))
				throw Error("Permainan ini memerlukan tepat dua pemain.");
			let fields = {
				status: "active",
				playerCount: p.length,
				roster: Object.fromEntries(p.map((u, i) => [i, u])),
				lastActivity: serverTimestamp()
			};
			if (z.version && (banks[z.type] || z.type === "kotoba")) Object.assign(fields, await selectQuestions(x, z, p));
			if (z.type === "snake") fields.board = initialBoard();
			let patch = Object.fromEntries(Object.entries(fields).map(([k, v]) => [`sessions/${x}/${k}`, v]));
			for (let u of ids(z))
				if (z.members[u] === "invited") {
					patch[`sessions/${x}/members/${u}`] = "declined";
					patch[`userSessions/${u}/${x}`] = null;
				}
			for (let u of p) if (u !== uid) alertPatch(u, "turn", x, patch, "start_" + x);
			await update(R(), patch);
			return;
		}
		if (a === "finish") {
			await finishGame(x, sessions[x]);
			return;
		}
		if (a === "snakeRoll" || a === "snakeMove" || a === "snakeSkip") {
			if (a === "snakeSkip") await submitSnakeNote("(dilewati)");
			else await snakeAction(a === "snakeRoll" ? "roll" : "move");
			return;
		}
		if (a === "next") {
			if (s.round + 1 >= s.total) await finishGame(x, s);
			else {
				let patch = { [`sessions/${x}/round`]: s.round + 1, [`sessions/${x}/lastActivity`]: serverTimestamp() };
				for (let u of accepted(s)) if (u !== uid) alertPatch(u, "turn", x, patch, "round_" + x + "_" + (s.round + 1));
				await update(R(), patch);
			}
			return;
		}
		if (a === "move") {
			let w = s.type === "ttt" ? 3 : 7,
				p = accepted(s),
				b = boardState(s.moves, p, w, w === 3 ? 3 : 6, w === 3 ? 3 : 4);
			if (b.done || p[b.turn % 2] !== uid) throw Error("Not your turn.");
			let pos = Number(x);
			if (!Number.isInteger(pos) || pos < 0 || (w === 3 ? pos > 8 || b.b[pos] : pos > 6 || b.b[pos]))
				throw Error("Invalid move.");
			let patch = {
				[`sessions/${gameId}/moves/${b.turn}`]: { uid, pos },
				[`sessions/${gameId}/lastActivity`]: serverTimestamp()
			};
			let next = boardState({ ...s.moves, [b.turn]: { uid, pos } }, p, w, w === 3 ? 3 : 6, w === 3 ? 3 : 4);
			if (!next.done) alertPatch(p[(b.turn + 1) % 2], "turn", gameId, patch, "move_" + gameId + "_" + b.turn);
			await update(R(), patch);
			if (next.done) maybeFinish(gameId, sessions[gameId]);
			return;
		}
		if (a === "mark" || a === "task") {
			let path = `sessions/${gameId}/${a === "mark" ? "marks" : "tasks"}/${uid}/${x}`;
			await update(R(), {
				[path]: a === "task" ? true : !s.marks?.[uid]?.[x],
				[`sessions/${gameId}/lastActivity`]: serverTimestamp()
			});
			return;
		}
		if (a === "answer") {
			if (s.type === "kotoba" && (!Number.isInteger(Number(x)) || Number(x) < 0 || Number(x) > 3))
				throw Error("Pilih salah satu arti kotoba.");
			if (gentleGames.includes(s.type) && ["story", "sync", "fill"].includes(s.type) && Number(x) !== -1)
				throw Error("Gunakan formulir jawaban.");
			if (s.type === "story" && accepted(s)[(s.round || 0) % 2] === uid) throw Error("Giliranmu menulis kalimat.");
			let r = s.round || 0,
				p = accepted(s),
				patch = {
					[`answers/${gameId}/${r}/${uid}`]: { value: Number(x) },
					[`ready/${gameId}/${r}/${uid}`]: true,
					[`sessions/${gameId}/lastActivity`]: serverTimestamp()
				};
			let targets = p.length === 2 ? p.filter(u => u !== uid) : s.host !== uid ? [s.host] : [];
			for (let u of targets) alertPatch(u, "answered", gameId, patch, "answer_" + gameId + "_" + r + "_" + uid);
			await update(R(), patch);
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
	applyTimeTheme();
	if (document.hidden) clearTyping();
	else drawTyping();
	if (!document.hidden && screen === "home" && homeGreeting !== greetingFor(serverNow())) render();
	if (connected && presenceReady && connectionRef) writePresence();
	if (!document.hidden) {
		drawChat();
		cleanChats();
		maintenance();
		markChatRead();
		markInboxRead();
	}
});
