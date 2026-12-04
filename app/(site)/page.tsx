import { IntroTerminal } from "app/components/intro-terminal";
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
			<h1 className="sr-only">Justin Li 李秉峻</h1>
			<IntroTerminal />

			<div className="my-8">
				<BlogPosts />
			</div>
		</section>
	);
}
