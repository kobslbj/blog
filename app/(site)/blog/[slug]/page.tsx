import { Comments } from "app/components/comments";
import { CustomMDX } from "app/components/mdx";
import { PostAnalytics } from "app/components/post-analytics";
import { ViewCounter } from "app/components/view-counter";
import {
	countWords,
	formatDate,
	getBlogPost,
	getBlogPosts,
	getPinnedPosts,
	getPostDescription,
	getPostLanguage,
	getPostsByTopic,
} from "lib/content";
import { siteConfig } from "lib/site";
import { readingTime } from "lib/text";
import { getTopic } from "lib/topics";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

// Drafts are viewable locally so they can be previewed on the real page.
const includeDrafts = process.env.NODE_ENV !== "production";

export async function generateStaticParams() {
	return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
	params,
}: Props): Promise<Metadata | undefined> {
	const { slug } = await params;
	const post = getBlogPost(decodeURIComponent(slug), { includeDrafts });
	if (!post) {
		return;
	}

	const { title, publishedAt, image } = post.metadata;
	const description = getPostDescription(post);
	const url = `${siteConfig.url}/blog/${post.slug}`;
	const ogImage = image
		? image
		: `${siteConfig.url}/og?title=${encodeURIComponent(title)}`;

	return {
		title,
		description,
		alternates: { canonical: url },
		authors: [{ name: siteConfig.author, url: `${siteConfig.url}/about` }],
		openGraph: {
			title,
			description,
			type: "article",
			publishedTime: publishedAt,
			authors: [siteConfig.author],
			locale: getPostLanguage(post) === "zh-Hant" ? "zh_TW" : "en_US",
			url,
			images: [{ url: ogImage }],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description,
			images: [ogImage],
		},
	};
}

export default async function BlogPost({ params }: Props) {
	const { slug } = await params;
	const post = getBlogPost(decodeURIComponent(slug), { includeDrafts });

	if (!post) {
		notFound();
	}

	const words = countWords(post.content);
	const topic = getTopic(post.metadata.topic);
	// Course notes link to the other parts of the series, in reading order.
	const parts = topic?.series
		? getPostsByTopic(topic.slug, { includeDrafts })
		: [];
	const guide = topic?.series
		? getPinnedPosts(topic.slug, { includeDrafts })[0]
		: undefined;
	const partIndex = parts.findIndex((part) => part.slug === post.slug);
	const previous = parts[partIndex - 1];
	const next = parts[partIndex + 1];

	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.metadata.title,
		datePublished: post.metadata.publishedAt,
		dateModified: post.metadata.publishedAt,
		description: getPostDescription(post),
		inLanguage: getPostLanguage(post),
		wordCount: words,
		mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
		...(topic && { articleSection: topic.label }),
		image: post.metadata.image
			? `${siteConfig.url}${post.metadata.image}`
			: `${siteConfig.url}/og?title=${encodeURIComponent(post.metadata.title)}`,
		url: `${siteConfig.url}/blog/${post.slug}`,
		author: {
			"@type": "Person",
			name: siteConfig.author,
			alternateName: siteConfig.nameZh,
			url: `${siteConfig.url}/about`,
			sameAs: siteConfig.sameAs,
		},
		publisher: {
			"@type": "Person",
			name: siteConfig.author,
			alternateName: siteConfig.nameZh,
			url: siteConfig.url,
		},
	};

	const breadcrumbLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{ name: "Blog", item: `${siteConfig.url}/blog` },
			...(topic
				? [
						{
							name: topic.label,
							item: `${siteConfig.url}/blog/topic/${topic.slug}`,
						},
					]
				: []),
			{
				name: post.metadata.title,
				item: `${siteConfig.url}/blog/${post.slug}`,
			},
		].map((entry, index) => ({
			"@type": "ListItem",
			position: index + 1,
			...entry,
		})),
	};

	return (
		<section>
			<script
				type="application/ld+json"
				suppressHydrationWarning
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO, data is safely serialized
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
			/>
			<script
				type="application/ld+json"
				suppressHydrationWarning
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO, data is safely serialized
				dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
			/>
			<article lang={getPostLanguage(post)}>
				<header>
					{topic && (
						<p className="mb-3 text-xs uppercase tracking-wider text-neutral-500">
							<Link
								href={`/blog/topic/${topic.slug}`}
								className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-900 dark:decoration-neutral-700 dark:hover:text-neutral-100"
							>
								{topic.label}
							</Link>
							{post.metadata.pinned
								? " · 導讀"
								: parts.length > 1 &&
									` · 第 ${partIndex + 1} 篇，共 ${parts.length} 篇`}
						</p>
					)}
					<h1 className="title text-[2rem] font-bold leading-[1.2] tracking-tight text-neutral-900 sm:text-[2.5rem] dark:text-neutral-50">
						{post.metadata.title}
					</h1>
					{post.metadata.summary && (
						<p className="mt-3 text-xl leading-snug text-neutral-500 dark:text-neutral-400">
							{post.metadata.summary}
						</p>
					)}
					<div className="mt-8 flex items-center gap-3 border-b border-neutral-200 pb-6 dark:border-neutral-800">
						<Image
							src={siteConfig.avatar}
							alt={siteConfig.author}
							width={44}
							height={44}
							className="h-11 w-11 rounded-full object-cover"
						/>
						<div className="min-w-0 text-sm leading-relaxed">
							<Link
								href="/about"
								className="font-medium text-neutral-900 hover:underline dark:text-neutral-100"
							>
								{siteConfig.author}
							</Link>
							<p className="flex flex-wrap items-center gap-x-2 text-neutral-500 dark:text-neutral-400">
								<span>
									{formatDate(post.metadata.publishedAt)} · {readingTime(words)}
								</span>
								{post.metadata.draft ? (
									<span className="rounded-full border border-amber-400 px-2 text-xs text-amber-600 dark:text-amber-400">
										Draft
									</span>
								) : (
									<ViewCounter slug={post.slug} prefix="· " />
								)}
							</p>
						</div>
					</div>
				</header>

				{post.metadata.image && (
					<figure className="mt-8">
						{/* biome-ignore lint/performance/noImgElement: cover images can be external URLs of unknown size */}
						<img
							src={post.metadata.image}
							alt=""
							className="h-auto w-full rounded-md bg-neutral-100 dark:bg-neutral-900"
						/>
					</figure>
				)}

				<div id="post-body" className="prose post mt-10">
					<CustomMDX source={post.content} />
				</div>
			</article>
			<PostAnalytics
				slug={post.slug}
				title={post.metadata.title}
				words={words}
				language={/\p{Script=Han}/u.test(post.content) ? "zh" : "en"}
				bodyId="post-body"
			/>

			{topic?.series && parts.length > 1 && (
				<nav
					aria-label={topic.series}
					className="mt-16 border-t border-neutral-200 pt-8 dark:border-neutral-800"
				>
					<p className="text-xs uppercase tracking-widest text-neutral-500">
						本系列
					</p>
					<p className="mt-1 font-semibold text-neutral-900 dark:text-neutral-100">
						{topic.series}
					</p>
					{guide && guide.slug !== post.slug && (
						<p className="mt-4 flex gap-3.5">
							<span className="pt-0.5 text-sm text-neutral-400 dark:text-neutral-600">
								導讀
							</span>
							<Link
								href={`/blog/${guide.slug}`}
								className="text-neutral-500 transition-colors hover:text-neutral-900 hover:underline hover:underline-offset-4 dark:hover:text-neutral-100"
							>
								{guide.metadata.title}
							</Link>
						</p>
					)}
					<ol className="mt-4 space-y-2">
						{parts.map((part, index) => (
							<li key={part.slug} className="flex gap-3.5">
								<span className="pt-0.5 font-mono text-sm tabular-nums text-neutral-400 dark:text-neutral-600">
									{String(index + 1).padStart(2, "0")}
								</span>
								{part.slug === post.slug ? (
									<span
										aria-current="page"
										className="font-medium text-neutral-900 dark:text-neutral-100"
									>
										{part.metadata.title}
										<span className="ml-2 text-sm font-normal text-neutral-500">
											目前這篇
										</span>
									</span>
								) : (
									<Link
										href={`/blog/${part.slug}`}
										className="text-neutral-500 transition-colors hover:text-neutral-900 hover:underline hover:underline-offset-4 dark:hover:text-neutral-100"
									>
										{part.metadata.title}
									</Link>
								)}
							</li>
						))}
					</ol>
					<div className="mt-7 flex flex-wrap justify-between gap-4 border-t border-neutral-200 pt-6 text-[15px] dark:border-neutral-800">
						{previous && (
							<Link href={`/blog/${previous.slug}`} className="group">
								<span className="block text-xs uppercase tracking-widest text-neutral-500">
									← 上一篇
								</span>
								<span className="font-semibold group-hover:underline group-hover:underline-offset-4">
									{previous.metadata.title}
								</span>
							</Link>
						)}
						{next && (
							<Link
								href={`/blog/${next.slug}`}
								className="group ml-auto text-right"
							>
								<span className="block text-xs uppercase tracking-widest text-neutral-500">
									下一篇 →
								</span>
								<span className="font-semibold group-hover:underline group-hover:underline-offset-4">
									{next.metadata.title}
								</span>
							</Link>
						)}
					</div>
				</nav>
			)}

			<aside className="mt-16 flex items-start gap-4 border-t border-neutral-200 pt-10 dark:border-neutral-800">
				<Image
					src={siteConfig.avatar}
					alt=""
					width={56}
					height={56}
					className="h-14 w-14 shrink-0 rounded-full object-cover"
				/>
				<div className="min-w-0">
					<p className="text-xs uppercase tracking-widest text-neutral-500">
						Written by
					</p>
					<Link
						href="/about"
						className="text-lg font-semibold text-neutral-900 hover:underline dark:text-neutral-100"
					>
						{siteConfig.author}
					</Link>
					<p className="mt-1 text-neutral-600 dark:text-neutral-400">
						{siteConfig.bio}
					</p>
					<div className="mt-4 flex flex-wrap gap-2 text-sm">
						<a
							href={siteConfig.x}
							target="_blank"
							rel="noopener noreferrer"
							className="rounded-full bg-black px-4 py-1.5 font-medium text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
						>
							Follow on X
						</a>
						<a
							href="/rss"
							className="rounded-full border border-neutral-200 px-4 py-1.5 font-medium transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
						>
							RSS
						</a>
					</div>
				</div>
			</aside>

			{!post.metadata.draft && <Comments />}
		</section>
	);
}
