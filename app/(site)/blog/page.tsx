import { BlogPosts, TopicNav } from "app/components/posts";

export const metadata = {
	title: "Blog",
	description: "Read my blog.",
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
