import { BlogPosts } from "app/components/posts";
import { siteConfig } from "lib/site";

export const metadata = {
	alternates: { canonical: "/" },
};

// Tells search engines that "Justin Li" and "李秉峻" are the same person, and that this is their site.
const personLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	"@id": `${siteConfig.url}/#person`,
	name: siteConfig.author,
	alternateName: [siteConfig.nameZh, "Justin Li 李秉峻"],
	url: siteConfig.url,
	image: `${siteConfig.url}${siteConfig.avatar}`,
	sameAs: siteConfig.sameAs,
};

const websiteLd = {
	"@context": "https://schema.org",
	"@type": "WebSite",
	name: `${siteConfig.name} ${siteConfig.nameZh}｜Blog`,
	alternateName: [`${siteConfig.nameZh}的 blog`, `${siteConfig.name}'s blog`],
	url: siteConfig.url,
	inLanguage: ["zh-Hant", "en"],
	author: { "@id": `${siteConfig.url}/#person` },
};

export default function Page() {
	return (
		<section>
			<script
				type="application/ld+json"
				suppressHydrationWarning
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO, data is safely serialized
				dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
			/>
			<script
				type="application/ld+json"
				suppressHydrationWarning
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO, data is safely serialized
				dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
			/>
			<h1 className="mb-8 text-2xl font-semibold tracking-tighter">
				Who am I?
			</h1>
			<p className="mb-4">{`I'm Justin Li (李秉峻), an AI product builder and full-stack engineer from Taiwan 🇹🇼.`}</p>
			<p className="mb-4">{`This blog is where I share what I'm learning.`}</p>
			<p className="mb-4">{`Outside of work, I love lifting, bouldering, and running.`}</p>
			<p className="mb-4">
				{`Always happy to connect. Reach out anytime for a coffee chat.`}
			</p>
			<p className="mb-4">
				<a
					href="mailto:kobs666666@gmail.com"
					className="underline hover:opacity-70"
				>
					kobs666666@gmail.com
				</a>
			</p>

			<h2 className="mt-12 mb-8 text-2xl font-semibold tracking-tighter">
				Learning with AI
			</h2>
			<p className="mb-4">
				{`Recently I've been trying to use AI to learn. I read textbooks and lectures with it, then write down what I understand.`}
			</p>
			<p className="mb-4">
				{`I'm inspired by `}
				<a
					href="https://wiki.heptabase.com/how-Heptabases-founder-use-Heptabase-for-learning?lang=zh-Hant"
					target="_blank"
					rel="noopener noreferrer"
					className="underline hover:opacity-70"
				>
					how Alan Chan (詹雨安), the founder of Heptabase, learns
				</a>
				{`. He writes:`}
			</p>
			<blockquote className="mb-4 border-l-2 border-neutral-300 pl-4 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
				Taking notes is not the goal in itself. It is a process for reaching
				your real goal.
			</blockquote>
			<p className="mb-4">
				{`So the notes here are a way for me to really understand something.`}
			</p>

			<h2 className="mt-12 mb-8 text-2xl font-semibold tracking-tighter">
				Why I write
			</h2>
			<p className="mb-4">{`I believe words quietly shape people.`}</p>
			<p className="mb-4">{`In the AI era, writing keeps things human.`}</p>
			<p className="mb-4">{`It helps me sort out my own thinking.`}</p>
			<p className="mb-4">
				{`And sometimes it reaches someone and starts a connection.`}
			</p>
			<p className="mb-4">
				{`It's also where I keep a record of what I learn alongside AI.`}
			</p>

			<div className="my-8">
				<BlogPosts />
			</div>
		</section>
	);
}
