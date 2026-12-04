// Pure string helpers shared by server and client code (no Node APIs here).

export function slugify(input: string): string {
	return input
		.normalize("NFKC")
		.toLowerCase()
		.trim()
		.replace(/&/g, "-and-")
		.replace(/[^\p{L}\p{N}]+/gu, "-")
		.replace(/^-+|-+$/g, "");
}

export function formatDate(date: string): string {
	if (!date) return "";
	const normalized = date.includes("T") ? date : `${date}T00:00:00`;
	return new Date(normalized).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
	});
}

const CJK =
	/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;

/** Counts CJK characters individually and everything else by whitespace-separated token. */
export function countWords(text: string): number {
	const stripped = text
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/[#>*_`~[\]()!-]/g, " ");
	const cjk = stripped.match(CJK)?.length ?? 0;
	const latin = stripped.replace(CJK, " ").split(/\s+/).filter(Boolean).length;
	return cjk + latin;
}

export function readingTime(words: number): string {
	return `${Math.max(1, Math.round(words / 220))} min read`;
}

/** Plain-text opening of a Markdown/MDX body, for meta descriptions. Skips headings, quotes, lists, tables and code. */
export function excerpt(markdown: string, maxLength = 155): string {
	const paragraphs = markdown
		.replace(/```[\s\S]*?```/g, "")
		.split(/\n{2,}/)
		.map((block) => block.trim())
		.filter(
			(block) =>
				block && !/^(#|>|<|\||!\[|[-*+] |\d+\. |\*\*[^*]+\*\*$)/.test(block),
		);
	const text = paragraphs
		.join(" ")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, "")
		.replace(/[*_`~]/g, "")
		.replace(/\s+/g, " ")
		.trim();
	// Search results cut by display width, and a CJK character is about twice as wide as a Latin one.
	let width = 0;
	let end = 0;
	for (const char of text) {
		width += /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(char) ? 2 : 1;
		if (width > maxLength) break;
		end += char.length;
	}
	if (end >= text.length) return text;
	return `${text.slice(0, end).trimEnd()}…`;
}
