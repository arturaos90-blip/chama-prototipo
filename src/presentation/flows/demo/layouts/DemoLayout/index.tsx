import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Switch } from "#/components/ui/switch";
import ChamaLogo from "#/presentation/flows/shared/components/ChamaLogo";
import {
	useDefinirErroSimulado,
	useListarEntregadores,
	useReiniciarDemonstracao,
} from "#/presentation/hooks/services/chama";
import { EntregadorSelecionadoContext } from "./context";
import { DemoLayoutStyles } from "./styles";
import type { PerfilDemo } from "./types";

const PerfisDemo: PerfilDemo[] = [
	{ label: "Solicitante", to: "/solicitante" },
	{ label: "Entregador", to: "/entregador" },
	{ label: "Admin", to: "/admin" },
];

function DemoLayout() {
	const [entregadorSelecionadoId, setEntregadorSelecionadoId] = useState("");
	const [erroSimuladoAtivado, setErroSimuladoAtivado] = useState(false);
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const mostrarCabecalhoPerfil =
		pathname === "/solicitante" || pathname === "/admin";
	const perfilCabecalho = pathname === "/admin" ? "admin" : "solicitante";
	const saudacaoPerfil =
		pathname === "/admin" ? "Olá, Adm!" : "Olá, Loja Aurora";
	const entregadores = useListarEntregadores();
	const definirErroSimulado = useDefinirErroSimulado();
	const reiniciarDemonstracao = useReiniciarDemonstracao();
	const entregadorSelecionadoContextValue = useMemo(
		() => ({
			entregadorSelecionadoId,
			setEntregadorSelecionadoId,
		}),
		[entregadorSelecionadoId],
	);

	function alterarErroSimulado(ativado: boolean) {
		definirErroSimulado.mutate(ativado, {
			onSuccess: () => setErroSimuladoAtivado(ativado),
		});
	}

	function reiniciar() {
		reiniciarDemonstracao.mutate(undefined, {
			onSuccess: () => setErroSimuladoAtivado(false),
		});
	}

	return (
		<div className={DemoLayoutStyles.outer}>
			<header className={DemoLayoutStyles.banner}>
				<div className={DemoLayoutStyles.shell}>
					<div className={DemoLayoutStyles.masthead}>
						<p className={DemoLayoutStyles.eyebrow}>
							Ambiente de demonstração · fora do produto
						</p>
						<p className={DemoLayoutStyles.title}>Laboratório Chama</p>
					</div>

					<div className={DemoLayoutStyles.layout}>
						<nav
							aria-label="Trocar perfil de demonstração"
							className={DemoLayoutStyles.navigation}
						>
							{PerfisDemo.map((perfil) => {
								const perfilAtivo = pathname === perfil.to;

								return (
									<Link
										aria-current={perfilAtivo ? "page" : undefined}
										className={`${DemoLayoutStyles.navigationItem} ${perfilAtivo ? DemoLayoutStyles.navigationItemActive : DemoLayoutStyles.navigationItemInactive}`}
										key={perfil.to}
										to={perfil.to}
									>
										{perfil.label}
									</Link>
								);
							})}
						</nav>

						<div className={DemoLayoutStyles.controls}>
							<div className={DemoLayoutStyles.control}>
								<label
									className={DemoLayoutStyles.label}
									htmlFor="demo-entregador"
								>
									Entregador ativo
								</label>
								<Select
									disabled={entregadores.isLoading || !entregadores.data}
									onValueChange={setEntregadorSelecionadoId}
									value={entregadorSelecionadoId}
								>
									<SelectTrigger
										className={DemoLayoutStyles.selectTrigger}
										id="demo-entregador"
									>
										<SelectValue placeholder="Selecione o entregador" />
									</SelectTrigger>
									<SelectContent>
										{entregadores.data?.map((entregador) => (
											<SelectItem key={entregador.id} value={entregador.id}>
												{entregador.nome}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{entregadores.isError ? (
									<output className={DemoLayoutStyles.help}>
										Entregadores indisponíveis no momento.
									</output>
								) : null}
							</div>

							<div className={DemoLayoutStyles.control}>
								<span className={DemoLayoutStyles.label}>Serviço</span>
								<div className={DemoLayoutStyles.switchRow}>
									<Switch
										aria-label="Ativar erro simulado do serviço"
										checked={erroSimuladoAtivado}
										className={DemoLayoutStyles.switch}
										disabled={definirErroSimulado.isPending}
										onCheckedChange={alterarErroSimulado}
									/>
									<span className={DemoLayoutStyles.label}>Erro simulado</span>
								</div>
							</div>

							<Button
								className={DemoLayoutStyles.resetButton}
								disabled={reiniciarDemonstracao.isPending}
								onClick={reiniciar}
								variant="outline"
							>
								{reiniciarDemonstracao.isPending
									? "Reiniciando…"
									: "Reiniciar demonstração"}
							</Button>
						</div>
					</div>
				</div>
			</header>

			{mostrarCabecalhoPerfil ? (
				<div className={DemoLayoutStyles.logoStrip}>
					<ChamaLogo perfil={perfilCabecalho} />
					<div className={DemoLayoutStyles.profileBadge}>
						<span>{saudacaoPerfil}</span>
						<UserRound
							aria-hidden="true"
							className={DemoLayoutStyles.profileIcon}
						/>
					</div>
				</div>
			) : null}

			<EntregadorSelecionadoContext.Provider
				value={entregadorSelecionadoContextValue}
			>
				<div className={DemoLayoutStyles.content}>
					<Outlet />
				</div>
			</EntregadorSelecionadoContext.Provider>
		</div>
	);
}

export default DemoLayout;
