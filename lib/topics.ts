// Blog topics, in the order they appear on /blog. Pure data (no Node APIs) so the editor can import it too.

export type Topic = {
	slug: string;
	label: string;
	description: string;
	// Set for course notes: posts are read in order, oldest first, and link to each other.
	series?: string;
};

export const topics: Topic[] = [
	{
		slug: "startup",
		label: "Startup",
		description: "創業路上的紀錄與反思。",
	},
	{
		slug: "ai-agents",
		label: "AI Agents",
		description:
			"Stanford CS 329Z: Engineering AI Agents 的學習筆記，照課程順序排列。",
		series: "CS 329Z: Engineering AI Agents",
	},
	{
		slug: "transformers",
		label: "Transformers & LLMs",
		description:
			"Stanford CME 295: Transformers & Large Language Models 的學習筆記，照課程順序排列。",
		series: "CME 295: Transformers & LLMs",
	},
	{
		slug: "os",
		label: "作業系統",
		description:
			"讀 OSTEP（Operating Systems: Three Easy Pieces）的筆記，照章節順序排列。",
		series: "OSTEP 筆記",
	},
	{
		slug: "quant",
		label: "量化交易",
		description:
			"讀 Ernest Chan《Quantitative Trading》的筆記，照章節順序排列。",
		series: "Quantitative Trading 筆記",
	},
	{
		slug: "web-security",
		label: "Web Security",
		description:
			"PortSwigger Web Security Academy 的學習筆記，照學習順序排列。",
		series: "Web Security 筆記",
	},
	{
		slug: "frontend",
		label: "Frontend",
		description: "前端基礎觀念的整理。",
	},
];

export function getTopic(slug: string | undefined): Topic | undefined {
	return topics.find((topic) => topic.slug === slug);
}
