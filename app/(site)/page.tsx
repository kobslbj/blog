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
	description: siteConfig.bio,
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

			<div className="my-8">
				<BlogPosts />
			</div>
		</section>
	);
}
