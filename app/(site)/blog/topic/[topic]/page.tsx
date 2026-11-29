import { BlogPosts, TopicNav } from "app/components/posts";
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

	return (
		<section>
			<h1 className="font-semibold text-2xl mb-5 tracking-tighter">My Blog</h1>
			<TopicNav current={topic} />
			<p className="mb-5 text-[15px] text-neutral-600 dark:text-neutral-400">
				{topic.description}
			</p>
			<BlogPosts topic={topic} />
		</section>
	);
}
