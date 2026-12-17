export const reactionOptions = Object.freeze(["❤️", "😂", "🤭", "👀"]);

export function nextReaction(current, chosen) {
	if (!reactionOptions.includes(chosen)) throw Error("Reaksi tidak tersedia.");
	return current === chosen ? null : chosen;
}
