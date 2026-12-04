import {
	countWords,
	formatDate,
	getBlogPosts,
	getBooks,
	getPinnedPosts,
	getPostsByTopic,
} from "lib/content";
import { readingTime } from "lib/text";
import { getTopic, type Topic, topics } from "lib/topics";
import Link from "next/link";

export function TopicNav({ current }: { current?: Topic }) {
	const posts = getBlogPosts();
	const items = [
		{ href: "/blog", label: "All", count: posts.length, active: !current },
		...topics.map((topic) => ({
			href: `/blog/topic/${topic.slug}`,
			label: topic.label,
			count: posts.filter((post) => post.metadata.topic === topic.slug).length,
			active: topic.slug === current?.slug,
		})),
	];

	return (
		<nav
			aria-label="Topics"
			className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px]"
		>
			{items.map((item) => (
				<Link
					key={item.href}
					href={item.href}
					aria-current={item.active ? "page" : undefined}
					className={
						item.active
							? "font-medium text-neutral-900 dark:text-neutral-100"
							: "text-neutral-500 transition-colors hover:text-neutral-900 dark:hover:text-neutral-100"
					}
				>
					<span
						className={
							item.active
								? "underline decoration-1 underline-offset-[6px]"
								: undefined
						}
					>
						{item.label}
					</span>
					<sup className="ml-0.5 font-mono text-[10px] font-normal text-neutral-400 dark:text-neutral-600">
						{item.count}
					</sup>
				</Link>
			))}
		</nav>
	);
}

/** All posts, or one topic's posts. Series topics are numbered in reading order. */
export function BlogPosts({ topic }: { topic?: Topic }) {
	const posts = topic ? getPostsByTopic(topic.slug) : getBlogPosts();
	const pinned = topic ? getPinnedPosts(topic.slug) : [];
	const numbered = Boolean(topic?.series);

	if (posts.length === 0 && pinned.length === 0) {
		return (
			<p className="text-neutral-600 dark:text-neutral-400">No posts yet.</p>
		);
	}

	return (
		<>
			{pinned.map((post) => (
				<Link
					key={post.slug}
					href={`/blog/${post.slug}`}
					className="group mb-8 block rounded-xl border border-neutral-200 bg-neutral-50 p-5 transition-colors hover:border-neutral-400 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-600"
				>
					<p className="flex items-center gap-2 text-xs tracking-wider text-neutral-500">
						<span className="rounded-full bg-neutral-900 px-2 py-0.5 font-medium text-white dark:bg-neutral-100 dark:text-neutral-900">
							導讀
						</span>
						<span>先讀這篇 · {readingTime(countWords(post.content))}</span>
					</p>
					<h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-neutral-900 dark:text-neutral-100">
						{post.metadata.title}
					</h3>
					{post.metadata.summary && (
						<p className="mt-2 text-neutral-600 dark:text-neutral-400">
							{post.metadata.summary}
						</p>
					)}
					<p className="mt-4 text-sm font-medium text-neutral-900 dark:text-neutral-100">
						開始閱讀{" "}
						<span
							aria-hidden="true"
							className="inline-block transition-transform group-hover:translate-x-1"
						>
							→
						</span>
					</p>
				</Link>
			))}
			<div className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
				{posts.map((post, index) => {
					const label = topic
						? undefined
						: getTopic(post.metadata.topic)?.label;
					return (
						<Link
							key={post.slug}
							className="group flex items-start gap-5 py-6"
							href={`/blog/${post.slug}`}
						>
							{numbered && (
								<span className="w-5 shrink-0 pt-1 font-mono text-sm tabular-nums text-neutral-400 dark:text-neutral-600">
									{String(index + 1).padStart(2, "0")}
								</span>
							)}
							<div className="min-w-0 flex-1">
								<h3 className="text-lg font-bold leading-snug tracking-tight text-neutral-900 group-hover:underline group-hover:decoration-neutral-400 group-hover:underline-offset-4 dark:text-neutral-100">
									{post.metadata.title}
								</h3>
								{post.metadata.summary && (
									<p className="mt-1 line-clamp-2 text-neutral-600 dark:text-neutral-400">
										{post.metadata.summary}
									</p>
								)}
								<p className="mt-2 text-xs uppercase tracking-wider text-neutral-500">
									{label && `${label} · `}
									{formatDate(post.metadata.publishedAt)} ·{" "}
									{readingTime(countWords(post.content))}
								</p>
							</div>
							{post.metadata.image && (
								<div className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md bg-neutral-100 sm:w-32 dark:bg-neutral-900">
									{/* biome-ignore lint/performance/noImgElement: external image URLs */}
									<img
										src={post.metadata.image}
										alt=""
										loading="lazy"
										className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
									/>
								</div>
							)}
						</Link>
					);
				})}
			</div>
		</>
	);
}

export function ReadPosts() {
	const books = getBooks();

	return (
		<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
			{books.map((book) => (
				<div key={book.slug} className="group flex flex-col">
					<div className="relative aspect-[2/3] mb-3 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
						{book.metadata.image ? (
							// biome-ignore lint/performance/noImgElement: external image URLs
							<img
								src={book.metadata.image}
								alt={book.metadata.title}
								loading="lazy"
								className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						) : (
							<div className="flex h-full w-full items-center justify-center text-neutral-400">
								<span className="text-sm">No cover</span>
							</div>
						)}
					</div>
					<h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 line-clamp-2">
						{book.metadata.title}
					</h3>
				</div>
			))}
		</div>
	);
}
