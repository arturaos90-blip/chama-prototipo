import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/components/ui/empty";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Sheet, SheetContent } from "#/components/ui/sheet";
import { Skeleton } from "#/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import type { Entregador, SolicitacaoDoAdmin } from "#/domain/models";
import { ResultadoCancelamento, StatusSolicitacao } from "#/domain/models";
import type { DecisaoCancelamento } from "#/domain/services/chama";
import { EntregadoresPanel } from "#/presentation/flows/admin/components/EntregadoresPanel";
import { SolicitacaoDetalhe } from "#/presentation/flows/admin/components/SolicitacaoDetalhe";
import type {
	EntregadorFiltroAdmin,
	FiltroStatusAdmin,
	SolicitanteFiltroAdmin,
} from "#/presentation/flows/admin/pages/AdminPage/types";
import ChamaLogo from "#/presentation/flows/shared/components/ChamaLogo";
import { StatusSolicitacaoBadge } from "#/presentation/flows/shared/components/StatusSolicitacaoBadge";
import {
	useDecidirCancelamento,
	useListarEntregadores,
	useListarParaAdmin,
} from "#/presentation/hooks/services/chama";
import { AdminPageStyles } from "./styles";

const StatusLabels: Record<StatusSolicitacao, string> = {
	[StatusSolicitacao.Enviada]: "Enviada",
	[StatusSolicitacao.EmAndamento]: "Em andamento",
	[StatusSolicitacao.Atendida]: "Atendida",
	[StatusSolicitacao.Cancelada]: "Cancelada",
};

const FiltrosIniciais: {
	status: FiltroStatusAdmin;
	entregadorId: string;
	solicitanteId: string;
	busca: string;
} = {
	status: "todas",
	entregadorId: "todos",
	solicitanteId: "todos",
	busca: "",
};

const MetricSkeletonKeys = [
	"total",
	"enviadas",
	"em-andamento",
	"atendidas",
	"canceladas",
];

function formatarDataHora(dataIso: string): string {
	return new Date(dataIso).toLocaleString("pt-BR", {
		dateStyle: "short",
		timeStyle: "short",
	});
}

function listarEntregadoresFiltro(
	entregadores: Entregador[],
): EntregadorFiltroAdmin[] {
	return entregadores.map((entregador) => ({
		id: entregador.id,
		nome: entregador.nome,
	}));
}

function listarSolicitantesFiltro(
	solicitacoes: SolicitacaoDoAdmin[],
): SolicitanteFiltroAdmin[] {
	const solicitantesPorId = new Map<string, SolicitanteFiltroAdmin>();

	for (const solicitacao of solicitacoes) {
		solicitantesPorId.set(solicitacao.solicitante.id, {
			id: solicitacao.solicitante.id,
			nome: solicitacao.solicitante.nome,
			loja: solicitacao.solicitante.loja,
		});
	}

	return Array.from(solicitantesPorId.values());
}

function AdminPage() {
	const solicitacoes = useListarParaAdmin();
	const entregadores = useListarEntregadores();
	const decidirCancelamento = useDecidirCancelamento();
	const [filtroStatus, setFiltroStatus] = useState<FiltroStatusAdmin>(
		FiltrosIniciais.status,
	);
	const [filtroEntregadorId, setFiltroEntregadorId] = useState(
		FiltrosIniciais.entregadorId,
	);
	const [filtroSolicitanteId, setFiltroSolicitanteId] = useState(
		FiltrosIniciais.solicitanteId,
	);
	const [busca, setBusca] = useState(FiltrosIniciais.busca);
	const [solicitacaoSelecionadaId, setSolicitacaoSelecionadaId] = useState<
		string | null
	>(null);
	const todasSolicitacoes = solicitacoes.data ?? [];
	const entregadoresFiltro = listarEntregadoresFiltro(entregadores.data ?? []);
	const solicitantesFiltro = listarSolicitantesFiltro(todasSolicitacoes);
	const termoBusca = busca.trim().toLocaleLowerCase("pt-BR");
	const solicitacoesVisiveis = todasSolicitacoes.filter((solicitacao) => {
		const correspondeStatus =
			filtroStatus === "todas" || solicitacao.status === filtroStatus;
		const correspondeEntregador =
			filtroEntregadorId === "todos" ||
			solicitacao.entregadorId === filtroEntregadorId;
		const correspondeSolicitante =
			filtroSolicitanteId === "todos" ||
			solicitacao.solicitanteId === filtroSolicitanteId;
		const camposPesquisaveis = [
			solicitacao.codigoPedido,
			solicitacao.solicitante.nome,
			solicitacao.solicitante.loja,
			solicitacao.entregador.nome,
		];
		const correspondeBusca =
			termoBusca.length === 0 ||
			camposPesquisaveis.some((campo) =>
				campo.toLocaleLowerCase("pt-BR").includes(termoBusca),
			);
		const filtrosCorrespondem =
			correspondeStatus &&
			correspondeEntregador &&
			correspondeSolicitante &&
			correspondeBusca;

		return filtrosCorrespondem;
	});
	const solicitacaoSelecionada = todasSolicitacoes.find(
		(solicitacao) => solicitacao.id === solicitacaoSelecionadaId,
	);
	const pendenciasCancelamento = todasSolicitacoes.filter(
		(solicitacao) =>
			solicitacao.pedidoCancelamento?.resultado ===
			ResultadoCancelamento.Pendente,
	).length;
	const solicitacoesEnviadas = todasSolicitacoes.filter(
		(solicitacao) => solicitacao.status === StatusSolicitacao.Enviada,
	).length;
	const solicitacoesEmAndamento = todasSolicitacoes.filter(
		(solicitacao) => solicitacao.status === StatusSolicitacao.EmAndamento,
	).length;
	const solicitacoesAtendidas = todasSolicitacoes.filter(
		(solicitacao) => solicitacao.status === StatusSolicitacao.Atendida,
	).length;
	const solicitacoesCanceladas = todasSolicitacoes.filter(
		(solicitacao) => solicitacao.status === StatusSolicitacao.Cancelada,
	).length;
	const MetricasAdmin = [
		{ titulo: "Total", valor: todasSolicitacoes.length },
		{ titulo: "Enviadas", valor: solicitacoesEnviadas },
		{ titulo: "Em andamento", valor: solicitacoesEmAndamento },
		{ titulo: "Atendidas", valor: solicitacoesAtendidas },
		{ titulo: "Canceladas", valor: solicitacoesCanceladas },
	];
	const filtrosAtivos =
		filtroStatus !== FiltrosIniciais.status ||
		filtroEntregadorId !== FiltrosIniciais.entregadorId ||
		filtroSolicitanteId !== FiltrosIniciais.solicitanteId ||
		busca.length > 0;
	const carregandoSolicitacoes =
		solicitacoes.isLoading ||
		(solicitacoes.isFetching && solicitacoes.data === undefined);

	function limparFiltros() {
		setFiltroStatus(FiltrosIniciais.status);
		setFiltroEntregadorId(FiltrosIniciais.entregadorId);
		setFiltroSolicitanteId(FiltrosIniciais.solicitanteId);
		setBusca(FiltrosIniciais.busca);
	}

	function alterarFiltroStatus(valor: string) {
		if (valor === "todas") {
			setFiltroStatus("todas");
			return;
		}

		const status = Object.values(StatusSolicitacao).find(
			(item) => item === valor,
		);

		if (status === undefined) {
			return;
		}

		setFiltroStatus(status);
	}

	function decidirCancelamentoDaSolicitacao(decisao: DecisaoCancelamento) {
		if (solicitacaoSelecionada === undefined) {
			return;
		}

		decidirCancelamento.mutate({
			solicitacaoId: solicitacaoSelecionada.id,
			decisao,
		});
	}

	function renderResumo() {
		if (carregandoSolicitacoes) {
			return (
				<div className={AdminPageStyles.skeletonMetrics}>
					{MetricSkeletonKeys.map((key) => (
						<Skeleton className={AdminPageStyles.skeletonMetric} key={key} />
					))}
				</div>
			);
		}

		if (solicitacoes.data === undefined) {
			return null;
		}

		return (
			<div className={AdminPageStyles.metricsGrid}>
				{MetricasAdmin.map((metrica) => (
					<Card className={AdminPageStyles.metricCard} key={metrica.titulo}>
						<CardHeader>
							<CardDescription className={AdminPageStyles.metricLabel}>
								{metrica.titulo}
							</CardDescription>
							<CardTitle className={AdminPageStyles.metricValue}>
								{metrica.valor}
							</CardTitle>
						</CardHeader>
					</Card>
				))}
			</div>
		);
	}

	function renderSolicitacoes() {
		if (carregandoSolicitacoes) {
			return <Skeleton className={AdminPageStyles.skeletonTable} />;
		}

		if (solicitacoes.data === undefined) {
			return (
				<Empty className={AdminPageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Solicitações indisponíveis</EmptyTitle>
						<EmptyDescription>
							Use “Tentar de novo” para carregar os contatos.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			);
		}

		if (todasSolicitacoes.length === 0) {
			return (
				<Empty className={AdminPageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Nenhuma solicitação ainda</EmptyTitle>
						<EmptyDescription>
							Quando uma loja pedir contato, ela aparecerá nesta lista.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			);
		}

		if (solicitacoesVisiveis.length === 0) {
			return (
				<Empty className={AdminPageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Nenhum resultado</EmptyTitle>
						<EmptyDescription>
							Altere os filtros ou limpe a busca para ver outras solicitações.
						</EmptyDescription>
					</EmptyHeader>
					<Button onClick={limparFiltros} type="button" variant="outline">
						Limpar filtros
					</Button>
				</Empty>
			);
		}

		return (
			<Table className={AdminPageStyles.table}>
				<TableHeader>
					<TableRow>
						<TableHead>Código</TableHead>
						<TableHead>Solicitante</TableHead>
						<TableHead>Entregador</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Hora</TableHead>
						<TableHead className={AdminPageStyles.tableActions}>
							Detalhes
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{solicitacoesVisiveis.map((solicitacao) => {
						const cancelamentoPendente =
							solicitacao.pedidoCancelamento?.resultado ===
							ResultadoCancelamento.Pendente;
						const rotuloStatus = cancelamentoPendente
							? "Cancelamento pedido"
							: StatusLabels[solicitacao.status];

						return (
							<TableRow
								data-state={
									solicitacao.id === solicitacaoSelecionadaId
										? "selected"
										: undefined
								}
								key={solicitacao.id}
							>
								<TableCell className={AdminPageStyles.tableCode}>
									{solicitacao.codigoPedido}
								</TableCell>
								<TableCell>
									<div className={AdminPageStyles.tableRequester}>
										<span>{solicitacao.solicitante.nome}</span>
										<span className={AdminPageStyles.tableSubtext}>
											{solicitacao.solicitante.loja}
										</span>
									</div>
								</TableCell>
								<TableCell>{solicitacao.entregador.nome}</TableCell>
								<TableCell>
									<StatusSolicitacaoBadge
										cancelamentoPendente={cancelamentoPendente}
										rotulo={rotuloStatus}
										status={solicitacao.status}
									/>
								</TableCell>
								<TableCell>
									<time dateTime={solicitacao.criadaEm}>
										{formatarDataHora(solicitacao.criadaEm)}
									</time>
								</TableCell>
								<TableCell className={AdminPageStyles.tableActions}>
									<Button
										aria-label={`Ver detalhes de ${solicitacao.codigoPedido}`}
										onClick={() => setSolicitacaoSelecionadaId(solicitacao.id)}
										type="button"
										variant="ghost"
									>
										Abrir
									</Button>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		);
	}

	return (
		<main className={AdminPageStyles.container}>
			<header className={AdminPageStyles.header}>
				<ChamaLogo perfil="admin" />
				<h1 className={AdminPageStyles.title}>Contatos solicitados</h1>
				<p className={AdminPageStyles.description}>
					Acompanhe tudo o que foi disparado e o status de cada atendimento.
				</p>
			</header>

			<div className={AdminPageStyles.content}>
				{renderResumo()}

				{pendenciasCancelamento > 0 ? (
					<Alert>
						<AlertTitle>
							{pendenciasCancelamento}{" "}
							{pendenciasCancelamento === 1
								? "pedido de cancelamento aguardando avaliação"
								: "pedidos de cancelamento aguardando avaliação"}
						</AlertTitle>
					</Alert>
				) : null}

				{solicitacoes.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível carregar as solicitações</AlertTitle>
						<AlertDescription className={AdminPageStyles.errorContent}>
							<span>
								{solicitacoes.data
									? "Os dados exibidos podem estar desatualizados."
									: "Tente novamente em instantes."}
							</span>
							<Button
								disabled={solicitacoes.isFetching}
								onClick={() => {
									void solicitacoes.refetch();
								}}
								type="button"
								variant="outline"
							>
								Tentar de novo
							</Button>
						</AlertDescription>
					</Alert>
				) : null}

				<Tabs className={AdminPageStyles.tabs} defaultValue="solicitacoes">
					<TabsList className={AdminPageStyles.tabsList}>
						<TabsTrigger value="solicitacoes">Solicitações</TabsTrigger>
						<TabsTrigger value="entregadores">Entregadores</TabsTrigger>
					</TabsList>

					<TabsContent
						className={AdminPageStyles.tabContent}
						value="solicitacoes"
					>
						<div className={AdminPageStyles.filters}>
							<div className={AdminPageStyles.filterField}>
								<label
									className={AdminPageStyles.filterLabel}
									htmlFor="admin-status-filter"
								>
									Status
								</label>
								<Select
									onValueChange={alterarFiltroStatus}
									value={filtroStatus}
								>
									<SelectTrigger
										className={AdminPageStyles.filterSelect}
										id="admin-status-filter"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="todas">Todas</SelectItem>
										{Object.values(StatusSolicitacao).map((status) => (
											<SelectItem key={status} value={status}>
												{StatusLabels[status]}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className={AdminPageStyles.filterField}>
								<label
									className={AdminPageStyles.filterLabel}
									htmlFor="admin-driver-filter"
								>
									Entregador
								</label>
								<Select
									onValueChange={setFiltroEntregadorId}
									value={filtroEntregadorId}
								>
									<SelectTrigger
										className={AdminPageStyles.filterSelect}
										id="admin-driver-filter"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="todos">Todos</SelectItem>
										{entregadoresFiltro.map((entregador) => (
											<SelectItem key={entregador.id} value={entregador.id}>
												{entregador.nome}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className={AdminPageStyles.filterField}>
								<label
									className={AdminPageStyles.filterLabel}
									htmlFor="admin-requester-filter"
								>
									Solicitante
								</label>
								<Select
									onValueChange={setFiltroSolicitanteId}
									value={filtroSolicitanteId}
								>
									<SelectTrigger
										className={AdminPageStyles.filterSelect}
										id="admin-requester-filter"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="todos">Todos</SelectItem>
										{solicitantesFiltro.map((solicitante) => (
											<SelectItem key={solicitante.id} value={solicitante.id}>
												{solicitante.loja}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className={AdminPageStyles.filterField}>
								<label
									className={AdminPageStyles.filterLabel}
									htmlFor="admin-search"
								>
									Buscar
								</label>
								<Input
									className={AdminPageStyles.searchInput}
									id="admin-search"
									onChange={(event) => setBusca(event.target.value)}
									placeholder="Código, loja ou entregador"
									type="search"
									value={busca}
								/>
							</div>

							<Button
								className={AdminPageStyles.filterAction}
								disabled={!filtrosAtivos}
								onClick={limparFiltros}
								type="button"
								variant="outline"
							>
								Limpar filtros
							</Button>
						</div>

						<Card className={AdminPageStyles.tableCard}>
							<CardHeader>
								<CardTitle>Solicitações</CardTitle>
								<CardDescription>
									{solicitacoesVisiveis.length} resultado(s), mais recentes
									primeiro.
								</CardDescription>
							</CardHeader>
							<CardContent>{renderSolicitacoes()}</CardContent>
						</Card>
					</TabsContent>

					<TabsContent
						className={AdminPageStyles.tabContent}
						value="entregadores"
					>
						<EntregadoresPanel />
					</TabsContent>
				</Tabs>
			</div>

			<Sheet
				onOpenChange={(aberto) => {
					if (!aberto) {
						setSolicitacaoSelecionadaId(null);
					}
				}}
				open={solicitacaoSelecionadaId !== null}
			>
				<SheetContent className={AdminPageStyles.sheetContent} side="right">
					{solicitacaoSelecionada !== undefined ? (
						<SolicitacaoDetalhe
							aoDecidirCancelamento={decidirCancelamentoDaSolicitacao}
							decisaoEmAndamento={decidirCancelamento.isPending}
							solicitacao={solicitacaoSelecionada}
						/>
					) : null}
				</SheetContent>
			</Sheet>
		</main>
	);
}

export default AdminPage;
