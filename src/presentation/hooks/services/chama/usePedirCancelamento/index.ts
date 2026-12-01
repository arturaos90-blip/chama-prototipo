import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

interface PedirCancelamentoVariaveis {
	solicitacaoId: string;
	justificativa: string;
}

function usePedirCancelamento() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(
			queryClient,
			({ solicitacaoId, justificativa }: PedirCancelamentoVariaveis) =>
				service.pedirCancelamento(solicitacaoId, justificativa),
		),
	);
}

export { usePedirCancelamento };
