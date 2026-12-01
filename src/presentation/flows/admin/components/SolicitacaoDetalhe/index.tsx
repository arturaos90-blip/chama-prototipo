import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/components/ui/sheet";
import { Skeleton } from "#/components/ui/skeleton";
import {
	CanalNotificacao,
	ResultadoCancelamento,
	StatusSolicitacao,
} from "#/domain/models";
import { useListarNotificacoes } from "#/presentation/hooks/services/chama";
import { SolicitacaoDetalheStyles } from "./styles";
import type { SolicitacaoDetalheProps } from "./types";

const RotulosStatusAdmin: Record<StatusSolicitacao, string> = {
	[StatusSolicitacao.Enviada]: "Enviada",
	[StatusSolicitacao.EmAndamento]: "Em andamento",
	[StatusSolicitacao.Atendida]: "Atendida",
	[StatusSolicitacao.Cancelada]: "Cancelada",
};

const RotulosCanal: Record<CanalNotificacao, string> = {
	[CanalNotificacao.Push]: "Push simulado",
	[CanalNotificacao.Sms]: "SMS simulado",
};

interface EventoLinhaDoTempo {
	id: string;
	titulo: string;
	data: string;
}

function formatarDataHora(dataIso: string): string {
	return new Date(dataIso).toLocaleString("pt-BR", {
		dateStyle: "short",
		timeStyle: "short",
	});
}

function criarLinhaDoTempo(
	solicitacao: SolicitacaoDetalheProps["solicitacao"],
): EventoLinhaDoTempo[] {
	const eventos: EventoLinhaDoTempo[] = [
		{
			id: "criada",
			titulo: "Solicitação criada",
			data: solicitacao.criadaEm,
		},
	];

	if (solicitacao.aceitaEm !== null) {
		eventos.push({
			id: "assumida",
			titulo: "Entregador assumiu",
			data: solicitacao.aceitaEm,
		});
	}

	if (solicitacao.pedidoCancelamento !== null) {
		eventos.push({
			id: "cancelamento-solicitado",
			titulo: "Cancelamento solicitado",
			data: solicitacao.pedidoCancelamento.solicitadoEm,
		});
	}

	if (solicitacao.atendidaEm !== null) {
		eventos.push({
			id: "atendida",
			titulo: "Contato concluído",
			data: solicitacao.atendidaEm,
		});
	}

	if (solicitacao.canceladaEm !== null) {
		eventos.push({
			id: "cancelada",
			titulo: "Solicitação cancelada",
			data: solicitacao.canceladaEm,
		});
	}

	return eventos.sort(
		(primeiro, segundo) => Date.parse(primeiro.data) - Date.parse(segundo.data),
	);
}

function SolicitacaoDetalhe({
	solicitacao,
	decisaoEmAndamento,
	aoDecidirCancelamento,
}: SolicitacaoDetalheProps) {
	const notificacoes = useListarNotificacoes(solicitacao.id);
	const linhaDoTempo = criarLinhaDoTempo(solicitacao);
	const resultadoCancelamento = solicitacao.pedidoCancelamento?.resultado;

	function renderNotificacoes() {
		if (notificacoes.isLoading) {
			return (
				<div className={SolicitacaoDetalheStyles.notificationList}>
					<span className={SolicitacaoDetalheStyles.srOnly}>
						Carregando notificações
					</span>
					<Skeleton className={SolicitacaoDetalheStyles.notificationSkeleton} />
					<Skeleton className={SolicitacaoDetalheStyles.notificationSkeleton} />
				</div>
			);
		}

		if (notificacoes.isError && !notificacoes.data) {
			return (
				<Alert variant="destructive">
					<AlertTitle>Não foi possível carregar as notificações</AlertTitle>
					<AlertDescription className={SolicitacaoDetalheStyles.errorContent}>
						<span>Tente novamente em instantes.</span>
						<Button
							disabled={notificacoes.isFetching}
							onClick={() => {
								void notificacoes.refetch();
							}}
							type="button"
							variant="outline"
						>
							Tentar de novo
						</Button>
					</AlertDescription>
				</Alert>
			);
		}

		if (notificacoes.data?.length === 0) {
			return (
				<>
					{notificacoes.isError ? (
						<Alert variant="destructive">
							<AlertTitle>
								Não foi possível atualizar as notificações
							</AlertTitle>
							<AlertDescription
								className={SolicitacaoDetalheStyles.errorContent}
							>
								<span>Os registros exibidos podem estar desatualizados.</span>
								<Button
									disabled={notificacoes.isFetching}
									onClick={() => {
										void notificacoes.refetch();
									}}
									type="button"
									variant="outline"
								>
									Tentar de novo
								</Button>
							</AlertDescription>
						</Alert>
					) : null}
					<p className={SolicitacaoDetalheStyles.mutedText}>
						Nenhuma notificação registrada.
					</p>
				</>
			);
		}

		return (
			<div className={SolicitacaoDetalheStyles.notificationList}>
				{notificacoes.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível atualizar as notificações</AlertTitle>
						<AlertDescription className={SolicitacaoDetalheStyles.errorContent}>
							<span>Os registros exibidos podem estar desatualizados.</span>
							<Button
								disabled={notificacoes.isFetching}
								onClick={() => {
									void notificacoes.refetch();
								}}
								type="button"
								variant="outline"
							>
								Tentar de novo
							</Button>
						</AlertDescription>
					</Alert>
				) : null}
				{notificacoes.data?.map((notificacao) => (
					<div
						className={SolicitacaoDetalheStyles.notification}
						key={notificacao.id}
					>
						<div className={SolicitacaoDetalheStyles.notificationMeta}>
							<span>{RotulosCanal[notificacao.canal]}</span>
							<time dateTime={notificacao.enviadaEm}>
								{formatarDataHora(notificacao.enviadaEm)}
							</time>
						</div>
						<p className={SolicitacaoDetalheStyles.notificationText}>
							{notificacao.destinatario}
						</p>
						<p className={SolicitacaoDetalheStyles.notificationMessage}>
							{notificacao.texto}
						</p>
					</div>
				))}
			</div>
		);
	}

	return (
		<>
			<SheetHeader>
				<SheetTitle>{solicitacao.codigoPedido}</SheetTitle>
				<SheetDescription>
					{solicitacao.solicitante.loja} · {solicitacao.solicitante.nome}
				</SheetDescription>
			</SheetHeader>
			<div className={SolicitacaoDetalheStyles.content}>
				<div className={SolicitacaoDetalheStyles.statusRow}>
					<span className={SolicitacaoDetalheStyles.statusLabel}>Status</span>
					<Badge variant="secondary">
						{RotulosStatusAdmin[solicitacao.status]}
					</Badge>
				</div>

				<Card>
					<CardHeader>
						<CardTitle>Contatos</CardTitle>
					</CardHeader>
					<CardContent className={SolicitacaoDetalheStyles.phoneGrid}>
						<div className={SolicitacaoDetalheStyles.phoneItem}>
							<span className={SolicitacaoDetalheStyles.label}>
								Telefone do Solicitante
							</span>
							<span className={SolicitacaoDetalheStyles.value}>
								{solicitacao.telefoneSolicitante}
							</span>
						</div>
						<div className={SolicitacaoDetalheStyles.phoneItem}>
							<span className={SolicitacaoDetalheStyles.label}>
								Telefone do Entregador
							</span>
							<span className={SolicitacaoDetalheStyles.value}>
								{solicitacao.entregador.telefoneEntregador}
							</span>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Mensagem</CardTitle>
					</CardHeader>
					<CardContent>
						<p className={SolicitacaoDetalheStyles.preserveWhitespace}>
							{solicitacao.mensagem}
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Linha do tempo</CardTitle>
					</CardHeader>
					<CardContent>
						<ol className={SolicitacaoDetalheStyles.timeline}>
							{linhaDoTempo.map((evento) => (
								<li
									className={SolicitacaoDetalheStyles.timelineItem}
									key={evento.id}
								>
									<span className={SolicitacaoDetalheStyles.bodyText}>
										{evento.titulo}
									</span>
									<time
										className={SolicitacaoDetalheStyles.date}
										dateTime={evento.data}
									>
										{formatarDataHora(evento.data)}
									</time>
								</li>
							))}
						</ol>
					</CardContent>
				</Card>

				{solicitacao.pedidoCancelamento !== null ? (
					<Card>
						<CardHeader>
							<CardTitle>Pedido de cancelamento</CardTitle>
						</CardHeader>
						<CardContent
							className={SolicitacaoDetalheStyles.cancelamentoContent}
						>
							<p className={SolicitacaoDetalheStyles.preserveWhitespace}>
								{solicitacao.pedidoCancelamento.justificativa}
							</p>
							{resultadoCancelamento === ResultadoCancelamento.Pendente ? (
								<Alert>
									<AlertTitle>Aguardando avaliação</AlertTitle>
									<AlertDescription>
										Revise o motivo e escolha como seguir.
									</AlertDescription>
									<div className={SolicitacaoDetalheStyles.actions}>
										<Button
											disabled={decisaoEmAndamento}
											onClick={() => aoDecidirCancelamento("aceitar")}
											type="button"
											variant="destructive"
										>
											Aceitar cancelamento
										</Button>
										<Button
											disabled={decisaoEmAndamento}
											onClick={() => aoDecidirCancelamento("manter")}
											type="button"
											variant="outline"
										>
											Ligar e manter
										</Button>
									</div>
								</Alert>
							) : (
								<p className={SolicitacaoDetalheStyles.mutedText}>
									{resultadoCancelamento === ResultadoCancelamento.Aceito
										? "Cancelamento aceito."
										: "Solicitação mantida em andamento."}
								</p>
							)}
						</CardContent>
					</Card>
				) : null}

				<Card>
					<CardHeader>
						<CardTitle>Notificações disparadas</CardTitle>
					</CardHeader>
					<CardContent>{renderNotificacoes()}</CardContent>
				</Card>
			</div>
		</>
	);
}

export { SolicitacaoDetalhe };
