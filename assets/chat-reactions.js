export const quickReactions = Object.freeze(["❤️", "😂", "🤭", "👀"]);
export const reactionOptions = Object.freeze([
	...quickReactions,
	"👍", "👎", "😍", "🥰", "😘", "😊", "😏", "😳", "🙈", "😉", "😎", "🥹",
	"😭", "😮", "😅", "😴", "🤔", "🤯", "😤", "🙃", "😌", "🤗", "🔥", "✨",
	"🎉", "💯", "💕", "💔", "👏", "🙏", "🐱", "🐼"
]);

export function nextReaction(current, chosen) {
	if (!reactionOptions.includes(chosen)) throw Error("Reaksi tidak tersedia.");
	return current === chosen ? null : chosen;
}
