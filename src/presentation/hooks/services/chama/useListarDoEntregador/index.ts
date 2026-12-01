import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { SolicitacaoDoEntregador } from "#/domain/models";
import { StatusSolicitacao } from "#/domain/models";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarDoEntregador(entregadorId: string) {
	const queryClient = useQueryClient();
	const service = makeChamaService();
	const queryKey = [QueryKeys.SOLICITACOES, "entregador", entregadorId];

	return useQuery({
		queryKey,
		queryFn: async () => {
			const solicitacoesAnteriores =
				queryClient.getQueryData<SolicitacaoDoEntregador[]>(queryKey) ?? [];
			const solicitacoes = await consultarChama(() =>
				service.listarDoEntregador(entregadorId),
			);

			solicitacoes.forEach((solicitacao) => {
				const notificacaoJaApresentada = solicitacoesAnteriores.some(
					(solicitacaoAnterior) =>
						solicitacaoAnterior.id === solicitacao.id &&
						solicitacaoAnterior.status === StatusSolicitacao.Enviada,
				);
				const novaSolicitacaoDisponivel =
					solicitacao.status === StatusSolicitacao.Enviada &&
					!notificacaoJaApresentada;

				if (novaSolicitacaoDisponivel) {
					toast.info(`Nova solicitação ${solicitacao.codigoPedido}`);
				}
			});

			return solicitacoes;
		},
		enabled: entregadorId.length > 0,
		retry: false,
	});
}

export { useListarDoEntregador };
