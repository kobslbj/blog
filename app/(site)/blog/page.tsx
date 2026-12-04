import { BlogPosts, TopicNav } from "app/components/posts";
import { siteConfig } from "lib/site";

export const metadata = {
	title: "Blog",
	description:
		"Notes on AI agents (Stanford CS 329Z), operating systems, frontend and building startups. 學習筆記與創業紀錄。",
	alternates: { canonical: `${siteConfig.url}/blog` },
};

export default function Page() {
	return (
		<section>
			<h1 className="font-semibold text-2xl mb-5 tracking-tighter">My Blog</h1>
			<TopicNav />
			<BlogPosts />
		</section>
	);
}
