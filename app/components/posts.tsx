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

type CardPost = ReturnType<typeof getBlogPosts>[number];

/**
 * A post as a cover card: the image fades into a light panel that carries the
 * label, title and description. Light in both themes, so the text always sits
 * on the same ground whatever the cover looks like.
 */
function PostCard({
	post,
	eyebrow,
	badge,
	wide,
}: {
	post: CardPost;
	eyebrow: string;
	badge?: string;
	wide?: boolean;
}) {
	const blurb = post.metadata.summary ?? post.metadata.description;

	return (
		<Link
			href={`/blog/${post.slug}`}
			className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-900/10 dark:bg-neutral-100 transition-shadow duration-300 hover:shadow-xl hover:shadow-neutral-900/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:ring-white/10 dark:hover:ring-white/25 dark:focus-visible:outline-neutral-100 ${
				wide ? "sm:col-span-2" : ""
			}`}
		>
			{post.metadata.image ? (
				<div
					className={`relative overflow-hidden ${wide ? "aspect-[16/9] sm:aspect-[5/2]" : "aspect-[16/9]"}`}
				>
					{/* biome-ignore lint/performance/noImgElement: external image URLs */}
					<img
						src={post.metadata.image}
						alt=""
						loading="lazy"
						className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
					/>
					<div
						aria-hidden="true"
						className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-white from-35% via-white/50 via-65% to-transparent dark:from-neutral-100 dark:via-neutral-100/50"
					/>
				</div>
			) : (
				<div aria-hidden="true" className="h-10" />
			)}
			<div
				className={`relative flex flex-1 flex-col px-5 pb-5 ${post.metadata.image ? "-mt-9" : ""}`}
			>
				<p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
					{badge && (
						<span className="rounded-full bg-neutral-900 px-2 py-0.5 tracking-wider text-white">
							{badge}
						</span>
					)}
					<span className="truncate">{eyebrow}</span>
				</p>
				<h3
					className={`mt-2 font-bold leading-snug tracking-tight text-neutral-900 ${wide ? "text-xl sm:text-2xl" : "text-lg"}`}
				>
					{post.metadata.title}
				</h3>
				{blurb && (
					<p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600">
						{blurb}
					</p>
				)}
			</div>
		</Link>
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
		<div className="grid gap-5 sm:grid-cols-2">
			{pinned.map((post) => (
				<PostCard
					key={post.slug}
					post={post}
					wide
					badge="導讀"
					eyebrow={`先讀這篇 · ${readingTime(countWords(post.content))}`}
				/>
			))}
			{posts.map((post, index) => {
				const lead = numbered
					? String(index + 1).padStart(2, "0")
					: topic
						? undefined
						: getTopic(post.metadata.topic)?.label;
				const eyebrow = [
					lead,
					formatDate(post.metadata.publishedAt),
					readingTime(countWords(post.content)),
				]
					.filter(Boolean)
					.join(" · ");
				return <PostCard key={post.slug} post={post} eyebrow={eyebrow} />;
			})}
		</div>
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
