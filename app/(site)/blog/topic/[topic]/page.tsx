import { CustomMDX } from "app/components/mdx";
import { BlogPosts, TopicNav } from "app/components/posts";
import { getTopicGuide } from "lib/content";
import { siteConfig } from "lib/site";
import { getTopic, topics } from "lib/topics";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ topic: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return topics.map((topic) => ({ topic: topic.slug }));
}

export async function generateMetadata({
	params,
}: Props): Promise<Metadata | undefined> {
	const topic = getTopic((await params).topic);
	if (!topic) {
		return;
	}
	return {
		title: topic.label,
		description: topic.description,
		alternates: { canonical: `${siteConfig.url}/blog/topic/${topic.slug}` },
	};
}

export default async function TopicPage({ params }: Props) {
	const topic = getTopic((await params).topic);
	if (!topic) {
		notFound();
	}
	const guide = getTopicGuide(topic.slug);

	return (
		<section>
			<h1 className="font-semibold text-2xl mb-5 tracking-tighter">My Blog</h1>
			<TopicNav current={topic} />
			<p className="mb-5 text-[15px] text-neutral-600 dark:text-neutral-400">
				{topic.description}
			</p>
			{guide ? (
				<details className="group mb-8 rounded-lg border border-neutral-200 dark:border-neutral-800">
					<summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
						<span>
							<span className="block font-mono text-[11px] uppercase tracking-widest text-neutral-500">
								導讀 · 約 6 分鐘
							</span>
							<span className="mt-1 block font-medium text-[17px] leading-snug tracking-tight text-neutral-900 dark:text-neutral-100">
								一個只會寫字的模型，怎麼變成能做事的系統？
							</span>
							<span className="mt-1 block text-[14px] text-neutral-600 dark:text-neutral-400">
								先用一個故事把五堂課串起來，再進各講的筆記。
							</span>
						</span>
						<span
							aria-hidden="true"
							className="mt-1 shrink-0 text-neutral-400 transition-transform group-open:rotate-90"
						>
							›
						</span>
					</summary>
					<div className="prose border-neutral-200 border-t px-5 pt-1 pb-5 dark:border-neutral-800">
						<CustomMDX source={guide} />
					</div>
				</details>
			) : null}
			<BlogPosts topic={topic} />
		</section>
	);
}
