// WIB (UTC+7) does not observe daylight saving time.
export function greetingFor(timestamp) {
	const hour = new Date(Number(timestamp) + 7 * 3600000).getUTCHours();
	if (hour >= 22 || hour < 5) return "Oyasumi";
	if (hour < 11) return "Ohayou";
	if (hour < 18) return "Konnichiwa";
	return "Konbanwa";
}

export function themeFor(timestamp) {
	const greeting = greetingFor(timestamp);
	return greeting === "Ohayou" ? "morning" : greeting === "Konnichiwa" ? "day" : "night";
}
