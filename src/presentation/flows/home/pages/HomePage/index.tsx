import { CheckCircle2, FileCode2, Rocket, Sparkles } from "lucide-react";
import LogoXprints from "@/assets/LogoXprints";
import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

const nextSteps = [
	{
		icon: FileCode2,
		title: "Edite a página inicial",
		description: (
			<>
				Comece pelo arquivo{" "}
				<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
					src/routes/index.tsx
				</code>{" "}
				para criar sua primeira tela.
			</>
		),
	},
	{
		icon: Sparkles,
		title: "Use os componentes prontos",
		description: "Mais de 50 componentes já configurados em src/components/ui.",
	},
	{
		icon: Rocket,
		title: "Adicione novas rotas",
		description:
			"Crie arquivos em src/routes/ — o TanStack Router cuida do resto.",
	},
];

function HomePage() {
	return (
		<div className="relative min-h-screen overflow-hidden bg-background">
			<div className="-translate-x-1/2 pointer-events-none absolute top-0 left-1/2 h-150 w-225 rounded-full bg-primary/20 opacity-60 blur-3xl" />
			<div className="-z-10 absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] bg-size-[24px_24px] opacity-40" />

			<main className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-16">
				<div className="flex flex-col items-center gap-8 text-center">
					<LogoXprints className="h-12 w-auto" />

					<Badge
						variant="secondary"
						className="gap-1.5 rounded-full border border-border/60 px-3 py-1 font-medium text-xs"
					>
						<CheckCircle2 className="size-3.5 text-primary" />
						Template inicializado com sucesso
					</Badge>

					<div className="flex max-w-2xl flex-col gap-4">
						<h1 className="font-bold text-4xl tracking-tight sm:text-5xl">
							Tudo pronto para começar
						</h1>
						<p className="text-balance text-lg text-muted-foreground">
							Seu template{" "}
							<span className="font-medium text-foreground">
								Xprints React AI
							</span>{" "}
							foi criado e está pronto para ser modificado. Construa, itere e
							entregue mais rápido.
						</p>
					</div>
				</div>

				<div className="mt-16 grid w-full gap-4 sm:grid-cols-3">
					{nextSteps.map(({ icon: Icon, title, description }) => (
						<Card
							key={title}
							className="border-border/60 bg-card/60 backdrop-blur-sm transition-colors hover:border-border"
						>
							<CardHeader>
								<div className="mb-2 flex size-10 items-center justify-center rounded-md bg-primary/15 text-primary">
									<Icon className="size-5" />
								</div>
								<CardTitle className="text-base">{title}</CardTitle>
								<CardDescription className="text-sm leading-relaxed">
									{description}
								</CardDescription>
							</CardHeader>
							<CardContent />
						</Card>
					))}
				</div>

				<p className="mt-12 text-muted-foreground text-xs">
					Edite{" "}
					<code className="rounded bg-muted px-1.5 py-0.5 font-mono">
						src/routes/index.tsx
					</code>{" "}
					para personalizar esta tela.
				</p>
			</main>
		</div>
	);
}

export default HomePage;
