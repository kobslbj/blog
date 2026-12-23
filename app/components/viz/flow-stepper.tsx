"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
	FLOWS,
	type FlowId,
	type FlowScenario,
	type FlowStep,
	type StepKind,
} from "./flow-data";

const KIND_TEXT: Record<StepKind, string> = {
	attacker: "text-red-600 dark:text-red-400",
	breach: "text-red-600 dark:text-red-400",
	ok: "text-emerald-600 dark:text-emerald-400",
	flow: "text-blue-600 dark:text-blue-400",
};

const KIND_BADGE: Record<StepKind, { label: string; className: string }> = {
	attacker: {
		label: "攻擊者控制",
		className: "bg-red-600/10 text-red-700 dark:text-red-300",
	},
	breach: {
		label: "信任邊界被跨過",
		className: "bg-red-600 text-white",
	},
	ok: {
		label: "檢查生效",
		className: "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
	},
	flow: {
		label: "資料流",
		className: "bg-blue-600/10 text-blue-700 dark:text-blue-300",
	},
};

const W = 880;
const BOX_W = 150;
const BOX_H = 66;
const BOX_Y = 92;
const MARGIN = 36;

function nodeXs(count: number) {
	const gap = (W - 2 * MARGIN - count * BOX_W) / (count - 1);
	return Array.from({ length: count }, (_, k) => MARGIN + k * (BOX_W + gap));
}

function Arrow({
	step,
	xs,
	current,
}: {
	step: FlowStep;
	xs: number[];
	current: boolean;
}) {
	if (step.from === step.to) return null;
	const forward = step.to > step.from;
	const skip = Math.abs(step.to - step.from) > 1;
	const head = 9;
	let path: string;
	let tip: string;
	let labelX: number;
	let labelY: number;

	if (skip) {
		// An arrow that passes over a middle node runs in a lane above or below the boxes.
		const laneY = forward ? BOX_Y - 22 : BOX_Y + BOX_H + 22;
		const startX = xs[step.from] + BOX_W / 2;
		const endX = xs[step.to] + BOX_W / 2;
		const startY = forward ? BOX_Y : BOX_Y + BOX_H;
		const endY = forward ? BOX_Y - 2 : BOX_Y + BOX_H + 2;
		const dir = forward ? 1 : -1;
		path = `M${startX} ${startY}V${laneY}H${endX}V${endY - dir * head}`;
		tip = `${endX},${endY} ${endX - 5},${endY - dir * head} ${endX + 5},${endY - dir * head}`;
		labelX = (startX + endX) / 2;
		labelY = forward ? laneY - 8 : laneY + 18;
	} else {
		const y = forward ? BOX_Y + 20 : BOX_Y + BOX_H - 20;
		const x1 = forward ? xs[step.from] + BOX_W : xs[step.from];
		const x2 = forward ? xs[step.to] - 2 : xs[step.to] + BOX_W + 2;
		const dir = forward ? 1 : -1;
		path = `M${x1} ${y}H${x2 - dir * head}`;
		tip = `${x2},${y} ${x2 - dir * head},${y - 5} ${x2 - dir * head},${y + 5}`;
		labelX = (x1 + x2) / 2;
		labelY = forward ? BOX_Y - 12 : BOX_Y + BOX_H + 24;
	}

	return (
		<g className={KIND_TEXT[step.kind]} opacity={current ? 1 : 0.28}>
			<path
				d={path}
				fill="none"
				stroke="currentColor"
				strokeWidth={current ? 3 : 1.5}
			/>
			<polygon points={tip} fill="currentColor" />
			{current ? (
				<text
					x={labelX}
					y={labelY}
					textAnchor="middle"
					fontSize={13}
					fontWeight={700}
					fill="currentColor"
				>
					{step.label}
				</text>
			) : null}
		</g>
	);
}

function Diagram({
	scenario,
	stepIndex,
}: {
	scenario: FlowScenario;
	stepIndex: number;
}) {
	const xs = nodeXs(scenario.nodes.length);
	const step = scenario.steps[stepIndex];
	const boundaryX = xs[0] + BOX_W + (xs[1] - xs[0] - BOX_W) / 2;
	const isSelf = step.from === step.to;

	return (
		<div className="overflow-x-auto">
			<svg
				viewBox={`0 0 ${W} 250`}
				role="img"
				aria-label={`${scenario.tab}：${step.title}`}
				className="block h-auto w-full min-w-[620px]"
			>
				<line
					x1={boundaryX}
					y1={14}
					x2={boundaryX}
					y2={236}
					strokeWidth={1.5}
					strokeDasharray="6 5"
					className="stroke-muted-foreground"
				/>
				<text
					x={boundaryX - 8}
					y={24}
					textAnchor="end"
					fontSize={12}
					className="fill-muted-foreground"
				>
					網際網路
				</text>
				<text
					x={boundaryX + 8}
					y={24}
					fontSize={12}
					className="fill-muted-foreground"
				>
					內部
				</text>

				{scenario.steps.slice(0, stepIndex).map((past, index) => (
					<Arrow key={index} step={past} xs={xs} current={false} />
				))}
				<Arrow step={step} xs={xs} current />

				{scenario.nodes.map((node, index) => {
					const active = step.from === index || step.to === index;
					const self = isSelf && step.from === index;
					return (
						<g key={node.label} className={self ? KIND_TEXT[step.kind] : ""}>
							<rect
								x={xs[index]}
								y={BOX_Y}
								width={BOX_W}
								height={BOX_H}
								rx={8}
								strokeWidth={self ? 3.5 : active ? 2 : 1.5}
								stroke={self ? "currentColor" : undefined}
								className={cn(
									"fill-card",
									!self && (active ? "stroke-foreground" : "stroke-border"),
								)}
							/>
							<text
								x={xs[index] + BOX_W / 2}
								y={BOX_Y + 29}
								textAnchor="middle"
								fontSize={15}
								fontWeight={700}
								className="fill-foreground"
							>
								{node.label}
							</text>
							<text
								x={xs[index] + BOX_W / 2}
								y={BOX_Y + 49}
								textAnchor="middle"
								fontSize={12}
								className="fill-muted-foreground"
							>
								{node.sub}
							</text>
							{self ? (
								<text
									x={xs[index] + BOX_W / 2}
									y={BOX_Y + BOX_H + 26}
									textAnchor="middle"
									fontSize={13}
									fontWeight={700}
									fill="currentColor"
								>
									{step.label}
								</text>
							) : null}
						</g>
					);
				})}
			</svg>
		</div>
	);
}

/** Renders `sent`, highlighting the [[attacker-controlled]] parts. */
function Sent({ text }: { text: string }) {
	const parts = text.split(/\[\[|\]\]/);
	return (
		<div className="overflow-x-auto rounded-md border bg-muted/50 px-3 py-2 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">
			{parts.map((part, index) =>
				index % 2 === 1 ? (
					<span
						key={index}
						className="rounded-sm bg-red-600/10 px-0.5 text-red-700 dark:text-red-300"
					>
						{part}
					</span>
				) : (
					<span key={index}>{part}</span>
				),
			)}
		</div>
	);
}

function Scenario({
	scenario,
	trustLabel,
}: {
	scenario: FlowScenario;
	trustLabel: string;
}) {
	const [stepIndex, setStepIndex] = useState(0);
	const step = scenario.steps[stepIndex];
	const total = scenario.steps.length;
	const badge = KIND_BADGE[step.kind];

	return (
		<div className="flex flex-col gap-4">
			<div className="text-sm text-muted-foreground">{scenario.note}</div>
			<Diagram scenario={scenario} stepIndex={stepIndex} />

			<div className="flex flex-wrap items-center gap-3">
				<Button
					variant="outline"
					onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
					disabled={stepIndex === 0}
				>
					上一步
				</Button>
				<Button
					onClick={() => setStepIndex((i) => Math.min(total - 1, i + 1))}
					disabled={stepIndex === total - 1}
				>
					下一步
				</Button>
				<span className="text-sm text-muted-foreground tabular-nums">
					第 {stepIndex + 1} 步，共 {total} 步
				</span>
			</div>

			<div className="flex flex-col gap-3" aria-live="polite">
				<div className="flex flex-wrap items-center gap-2">
					<Badge className={badge.className}>{badge.label}</Badge>
					<span className="text-base font-semibold text-foreground">
						{step.title}
					</span>
				</div>
				<div className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
					<div className="font-medium text-muted-foreground">送了什麼</div>
					<Sent text={step.sent} />
					<div className="font-medium text-muted-foreground">內容由誰決定</div>
					<div>{step.control}</div>
					<div className="font-medium text-muted-foreground">{trustLabel}</div>
					<div>{step.trust}</div>
				</div>
			</div>

			<div className="border-l-2 border-foreground pl-3 text-sm">
				{scenario.takeaway}
			</div>
		</div>
	);
}

export function FlowStepper({ id }: { id: FlowId }) {
	const flow = FLOWS[id];
	if (!flow) return null;

	return (
		<Card className="viz my-8 font-sans text-[15px] leading-relaxed tracking-normal">
			<CardHeader>
				<CardTitle>{flow.title}</CardTitle>
				<CardDescription>{flow.description}</CardDescription>
			</CardHeader>
			<CardContent>
				<Tabs defaultValue={flow.scenarios[0].id}>
					<TabsList className="h-auto flex-wrap justify-start group-data-horizontal/tabs:h-auto">
						{flow.scenarios.map((scenario) => (
							<TabsTrigger
								key={scenario.id}
								value={scenario.id}
								className="px-3 py-1"
							>
								{scenario.tab}
							</TabsTrigger>
						))}
					</TabsList>
					{flow.scenarios.map((scenario) => (
						<TabsContent key={scenario.id} value={scenario.id} className="pt-2">
							<Scenario scenario={scenario} trustLabel={flow.trustLabel} />
						</TabsContent>
					))}
				</Tabs>
			</CardContent>
		</Card>
	);
}
