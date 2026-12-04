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
			<h2 className="mt-2 mb-4 text-xl font-semibold tracking-tighter">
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

			<h2 className="mt-10 mb-4 text-xl font-semibold tracking-tighter">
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

			<h2 className="mt-12 mb-5 text-xl font-semibold tracking-tighter">
				Posts
			</h2>
			<TopicNav />
			<BlogPosts />
		</section>
	);
}
