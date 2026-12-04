"use client";

import { siteConfig } from "lib/site";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

// The home page intro as a small terminal: the visitor runs /introduce and a "Justin agent" answers.
// Nothing here calls a model. Each command maps to fixed lines.

type Line = React.ReactNode;

const linkClass = "underline underline-offset-2 hover:text-white";

const introLines: Line[] = [
	"I'm Justin Li (李秉峻), an AI product builder and full-stack engineer from Taiwan 🇹🇼.",
	"This blog is where I share what I'm learning.",
	"Outside of work, I love lifting, bouldering, and running.",
	<>
		Always happy to connect. Reach out anytime for a coffee chat:{" "}
		<a href={`mailto:${siteConfig.email}`} className={linkClass}>
			{siteConfig.email}
		</a>
	</>,
];

const commands = [
	{ name: "/introduce", hint: "Who is Justin?" },
	{ name: "/blog", hint: "Open the blog" },
	{ name: "/about", hint: "Open the about page" },
	{ name: "/contact", hint: "Email and socials" },
	{ name: "/help", hint: "List commands" },
	{ name: "/clear", hint: "Clear the screen" },
] as const;

const contactLines: Line[] = [
	<>
		Email:{" "}
		<a href={`mailto:${siteConfig.email}`} className={linkClass}>
			{siteConfig.email}
		</a>
	</>,
	<>
		Elsewhere:{" "}
		{siteConfig.sameAs.map((url, index) => (
			<span key={url}>
				{index > 0 && " · "}
				<a
					href={url}
					target="_blank"
					rel="noopener noreferrer"
					className={linkClass}
				>
					{new URL(url).hostname.replace(/^www\./, "")}
				</a>
			</span>
		))}
	</>,
];

type EntryBody =
	| { kind: "command"; text: string }
	| { kind: "output"; line: Line }
	| { kind: "error"; line: Line };
type Entry = EntryBody & { id: number };

const LINE_DELAY = 420;

export function IntroTerminal() {
	const router = useRouter();
	const menuId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const nextId = useRef(0);

	const [entries, setEntries] = useState<Entry[]>([]);
	const [value, setValue] = useState("");
	const [busy, setBusy] = useState(false);
	const [focused, setFocused] = useState(false);
	const [selected, setSelected] = useState(0);

	useEffect(() => {
		const pending = timers.current;
		return () => {
			for (const timer of pending) clearTimeout(timer);
		};
	}, []);

	const query = value.trim().toLowerCase();
	const matches = query.startsWith("/")
		? commands.filter((command) => command.name.startsWith(query))
		: [];
	const menuOpen =
		focused && !busy && matches.length > 0 && matches[0].name !== query;
	const active = Math.min(selected, Math.max(matches.length - 1, 0));

	const push = (entry: EntryBody) => {
		nextId.current += 1;
		const id = nextId.current;
		setEntries((current) => [...current, { ...entry, id }]);
	};

	const stream = (lines: Line[], after?: () => void) => {
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const delay = reduced ? 0 : LINE_DELAY;
		setBusy(true);
		lines.forEach((line, index) => {
			timers.current.push(
				setTimeout(() => push({ kind: "output", line }), delay * (index + 1)),
			);
		});
		timers.current.push(
			setTimeout(
				() => {
					setBusy(false);
					after?.();
				},
				delay * (lines.length + 1),
			),
		);
	};

	const run = (raw: string) => {
		const text = raw.trim();
		if (!text || busy) return;
		setValue("");
		setSelected(0);
		const name = text.toLowerCase();

		if (name === "/clear") {
			setEntries([]);
			return;
		}
		push({ kind: "command", text });

		if (name === "/introduce") stream(introLines);
		else if (name === "/contact") stream(contactLines);
		else if (name === "/help")
			stream(
				commands.map((command) => (
					<>
						<span className="text-emerald-400">{command.name}</span>
						<span className="text-neutral-500"> — {command.hint}</span>
					</>
				)),
			);
		else if (name === "/blog")
			stream(["Opening the blog…"], () => router.push("/blog"));
		else if (name === "/about")
			stream(["Opening the about page…"], () => router.push("/about"));
		else
			push({
				kind: "error",
				line: (
					<>
						Unknown command: {text}. Try{" "}
						<span className="text-emerald-400">/introduce</span> or{" "}
						<span className="text-emerald-400">/help</span>.
					</>
				),
			});
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (menuOpen && event.key === "ArrowDown") {
			event.preventDefault();
			setSelected((active + 1) % matches.length);
		} else if (menuOpen && event.key === "ArrowUp") {
			event.preventDefault();
			setSelected((active - 1 + matches.length) % matches.length);
		} else if (menuOpen && event.key === "Tab") {
			event.preventDefault();
			setValue(matches[active].name);
		} else if (event.key === "Enter") {
			event.preventDefault();
			run(menuOpen ? matches[active].name : value);
		} else if (event.key === "Escape") {
			setValue("");
		}
	};

	return (
		<div className="overflow-hidden rounded-xl border border-neutral-800 bg-[#0c0e12] font-mono text-[13px] leading-relaxed text-neutral-300 shadow-xl shadow-black/20">
			<div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-3.5 py-2.5">
				<div className="flex gap-1.5" aria-hidden="true">
					<span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
					<span className="h-3 w-3 rounded-full bg-[#febc2e]" />
					<span className="h-3 w-3 rounded-full bg-[#28c840]" />
				</div>
				<div className="flex items-center gap-2 rounded-md bg-white/[0.07] px-2.5 py-1 text-xs text-neutral-200">
					<span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
					Justin agent
					<span className="text-neutral-500">~/justinli.blog</span>
				</div>
			</div>

			{/* biome-ignore lint/a11y/noStaticElementInteractions: clicking anywhere in the pane focuses the input, like a real terminal */}
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users reach the input directly with Tab */}
			<div
				className="cursor-text px-4 pt-4 pb-3"
				onClick={(event) => {
					if (!(event.target as HTMLElement).closest("a, button"))
						inputRef.current?.focus();
				}}
			>
				<p className="text-neutral-500">
					Type <span className="text-emerald-400">/introduce</span> and press
					Enter to meet Justin.
				</p>

				<div className="mt-3 space-y-1.5" aria-live="polite">
					{entries.map((entry) =>
						entry.kind === "command" ? (
							<p key={entry.id} className="pt-2 text-white">
								<span className="mr-2 text-neutral-500">›</span>
								{entry.text}
							</p>
						) : (
							<p key={entry.id} className="chat-msg flex gap-2">
								<span
									className={
										entry.kind === "error" ? "text-red-400" : "text-emerald-400"
									}
									aria-hidden="true"
								>
									●
								</span>
								<span className="min-w-0 break-words">{entry.line}</span>
							</p>
						),
					)}
					{busy && (
						<p className="flex gap-2 text-neutral-500">
							<span className="animate-pulse text-emerald-400">●</span>
							Working…
						</p>
					)}
				</div>

				<div className="mt-4">
					<div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 focus-within:border-white/25">
						<span className="text-neutral-500" aria-hidden="true">
							›
						</span>
						<input
							ref={inputRef}
							value={value}
							onChange={(event) => {
								setValue(event.target.value);
								setSelected(0);
							}}
							onKeyDown={onKeyDown}
							onFocus={() => setFocused(true)}
							onBlur={() => setFocused(false)}
							placeholder="/introduce"
							aria-label="Type a command, for example /introduce"
							aria-controls={menuOpen ? menuId : undefined}
							autoCapitalize="off"
							autoComplete="off"
							autoCorrect="off"
							spellCheck={false}
							enterKeyHint="send"
							// 16px on phones so iOS does not zoom the page when the input is focused.
							className="w-full bg-transparent text-base text-white caret-emerald-400 outline-none placeholder:text-neutral-600 sm:text-[13px]"
						/>
					</div>
					{menuOpen && (
						<ul
							id={menuId}
							className="mt-1.5 w-full max-w-xs overflow-hidden rounded-lg border border-white/10 bg-[#15181e] py-1 shadow-lg"
						>
							{matches.map((command, index) => (
								<li key={command.name}>
									<button
										type="button"
										// Keep focus in the input so the menu does not close before the click lands.
										onMouseDown={(event) => event.preventDefault()}
										onClick={() => run(command.name)}
										className={`flex w-full items-baseline justify-between gap-4 px-3 py-1.5 text-left ${
											index === active ? "bg-white/10 text-white" : ""
										}`}
									>
										<span>{command.name}</span>
										<span className="text-xs text-neutral-500">
											{command.hint}
										</span>
									</button>
								</li>
							))}
						</ul>
					)}
				</div>

				<div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-neutral-500">
					<span>or tap:</span>
					{commands.slice(0, 4).map((command) => (
						<button
							key={command.name}
							type="button"
							disabled={busy}
							onClick={() => run(command.name)}
							className="rounded px-1.5 py-0.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
						>
							{command.name}
						</button>
					))}
				</div>
			</div>

			<noscript>
				<div className="space-y-1.5 border-t border-white/10 px-4 py-3">
					{introLines.map((line, index) => (
						<p key={index}>{line}</p>
					))}
				</div>
			</noscript>
		</div>
	);
}
