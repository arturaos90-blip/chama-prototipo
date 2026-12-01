import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";
import {
	CanalNotificacao,
	ModalidadeEntrega,
	ResultadoCancelamento,
	StatusSolicitacao,
	TipoVeiculo,
} from "#/domain/models";
import { StatusSolicitacaoBadge } from "#/presentation/flows/shared/components/StatusSolicitacaoBadge";
import { useListarNotificacoes } from "#/presentation/hooks/services/chama";
import { SolicitacaoCardStyles } from "./styles";
import type { SolicitacaoCardProps } from "./types";

const RotulosStatusEntregador: Record<StatusSolicitacao, string> = {
	[StatusSolicitacao.Enviada]: "Disponível",
	[StatusSolicitacao.EmAndamento]: "Em atendimento",
	[StatusSolicitacao.Atendida]: "Concluída",
	[StatusSolicitacao.Cancelada]: "Cancelada",
};

const RotulosVeiculo: Record<TipoVeiculo, string> = {
	[TipoVeiculo.Moto]: "Moto",
	[TipoVeiculo.Carro]: "Carro",
	[TipoVeiculo.Minivan]: "Minivan",
};

const RotulosModalidade: Record<ModalidadeEntrega, string> = {
	[ModalidadeEntrega.Prioridade]: "Prioridade",
	[ModalidadeEntrega.Regular]: "Regular",
	[ModalidadeEntrega.Agrupado]: "Agrupado",
};

function formatarHora(dataIso: string): string {
	return new Date(dataIso).toLocaleTimeString("pt-BR", {
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatarValor(valor: number): string {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(valor);
}

function SolicitacaoCard({
	solicitacao,
	entregadorNome,
	acoesDesabilitadas,
	aoAssumir,
	aoConcluir,
	aoPedirCancelamento,
}: SolicitacaoCardProps) {
	const notificacoes = useListarNotificacoes(solicitacao.id);
	const cancelamentoPendente =
		solicitacao.pedidoCancelamento?.resultado ===
		ResultadoCancelamento.Pendente;
	const solicitacaoAssumida = solicitacao.aceitaEm !== null;
	const rotuloStatus = cancelamentoPendente
		? "Cancelamento pedido"
		: RotulosStatusEntregador[solicitacao.status];
	const notificacoesPush =
		notificacoes.data?.filter(
			(notificacao) =>
				notificacao.canal === CanalNotificacao.Push &&
				notificacao.destinatario === entregadorNome,
		) ?? [];

	return (
		<Card className={SolicitacaoCardStyles.card}>
			<CardHeader className={SolicitacaoCardStyles.header}>
				<div className={SolicitacaoCardStyles.codeRow}>
					<h2 className={SolicitacaoCardStyles.code}>
						{solicitacao.codigoPedido}
					</h2>
					<StatusSolicitacaoBadge
						cancelamentoPendente={cancelamentoPendente}
						rotulo={rotuloStatus}
						status={solicitacao.status}
					/>
				</div>
				<div className={SolicitacaoCardStyles.itinerary}>
					<p className={SolicitacaoCardStyles.routeLabel}>Retirada</p>
					<p>{solicitacao.solicitante.enderecoLoja}</p>
					<p className={SolicitacaoCardStyles.routeLabel}>Entrega</p>
					<p>{solicitacao.enderecoEntrega}</p>
				</div>
				<p className={SolicitacaoCardStyles.deliveryDetails}>
					{RotulosVeiculo[solicitacao.tipoVeiculo]} ·{" "}
					{RotulosModalidade[solicitacao.modalidadeEntrega]} ·{" "}
					{formatarValor(solicitacao.valorEntrega)}
				</p>
			</CardHeader>
			<CardContent className={SolicitacaoCardStyles.content}>
				<p className={SolicitacaoCardStyles.message}>{solicitacao.mensagem}</p>
				{solicitacaoAssumida ? (
					<p className={SolicitacaoCardStyles.solicitantePhone}>
						Ligar para: {solicitacao.telefoneSolicitante}
					</p>
				) : null}

				{notificacoes.isLoading ? (
					<div className={SolicitacaoCardStyles.notifications}>
						<span className={SolicitacaoCardStyles.notificationsLabel}>
							Carregando notificações
						</span>
						<Skeleton className={SolicitacaoCardStyles.notificationSkeleton} />
					</div>
				) : null}

				{notificacoes.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível carregar os avisos</AlertTitle>
						<AlertDescription className={SolicitacaoCardStyles.errorContent}>
							<span>Os dados do pedido continuam disponíveis.</span>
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

				{notificacoesPush.map((notificacao) => (
					<p
						className={SolicitacaoCardStyles.notification}
						key={notificacao.id}
					>
						Alerta no app • Chegou às {formatarHora(notificacao.enviadaEm)}
					</p>
				))}

				{cancelamentoPendente ? (
					<Alert>
						<AlertTitle>Cancelamento solicitado</AlertTitle>
						<AlertDescription>
							Aguardando o Admin avaliar o pedido.
						</AlertDescription>
					</Alert>
				) : null}
			</CardContent>

			{solicitacao.status === StatusSolicitacao.Enviada ||
			(solicitacao.status === StatusSolicitacao.EmAndamento &&
				!cancelamentoPendente) ? (
				<CardFooter className={SolicitacaoCardStyles.footer}>
					{solicitacao.status === StatusSolicitacao.Enviada ? (
						<Button
							disabled={acoesDesabilitadas}
							onClick={aoAssumir}
							type="button"
						>
							Aceitar
						</Button>
					) : null}

					{solicitacao.status === StatusSolicitacao.EmAndamento &&
					!cancelamentoPendente ? (
						<>
							<Button
								disabled={acoesDesabilitadas}
								onClick={aoConcluir}
								type="button"
								variant="outline"
							>
								Concluir
							</Button>
							<Button
								disabled={acoesDesabilitadas}
								onClick={aoPedirCancelamento}
								type="button"
								variant="ghost"
							>
								Pedir cancelamento
							</Button>
						</>
					) : null}
				</CardFooter>
			) : null}
		</Card>
	);
}

export { SolicitacaoCard };
