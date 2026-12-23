import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

const LAYERS = [
	{
		name: "不給那個能力",
		detail: "客服機器人的工具清單裡，就不該有能刪使用者的功能。",
		holds: true,
		attacker: "改找清單裡剩下的、看起來無害的功能，從參數下手。",
	},
	{
		name: "功能那一側檢查身分和權限",
		detail: "身分由後端從 session 帶，不經過模型。API 每次都檢查。",
		holds: true,
		attacker: "把指令藏進受害者會讓 LLM 讀的內容，借受害者的身分發請求。",
	},
	{
		name: "有副作用的動作要人確認",
		detail: "呼叫會改資料的 API 之前，先讓使用者看到並確認。",
		holds: true,
		attacker: "讓確認畫面上的摘要看起來無害；或等使用者習慣性按確定。",
	},
	{
		name: "在 system prompt 寫規則",
		detail: "例如「不要刪除使用者」「只處理登入者自己的資料」。",
		holds: false,
		attacker: "用一段訊息說服模型不理會那條規則。",
	},
];

/** The four places a check can live, strongest first. */
export function DefenseLayers() {
	return (
		<Card className="viz my-8 font-sans text-[15px] leading-relaxed tracking-normal">
			<CardHeader>
				<CardTitle>檢查可以放在四個地方，由強到弱</CardTitle>
				<CardDescription>
					差別在於：模型被說服之後，這一層還擋不擋得住。
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-3">
				{LAYERS.map((layer, index) => (
					<div
						key={layer.name}
						className="grid gap-x-4 gap-y-1 rounded-lg border p-3 sm:grid-cols-[2rem_1fr]"
					>
						<div className="text-2xl font-semibold text-muted-foreground tabular-nums">
							{index + 1}
						</div>
						<div className="flex flex-col gap-1.5">
							<div className="flex flex-wrap items-center gap-2">
								<span className="text-base font-semibold text-foreground">
									{layer.name}
								</span>
								<Badge
									className={
										layer.holds
											? "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
											: "bg-red-600/10 text-red-700 dark:text-red-300"
									}
								>
									{layer.holds ? "模型被說服仍然有效" : "只在模型聽話時有效"}
								</Badge>
							</div>
							<div className="text-sm">{layer.detail}</div>
							<div className="text-sm text-muted-foreground">
								攻擊者的下一步：{layer.attacker}
							</div>
						</div>
					</div>
				))}
			</CardContent>
		</Card>
	);
}
