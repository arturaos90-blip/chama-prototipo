import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

function useConcluir() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(queryClient, (solicitacaoId: string) =>
			service.concluir(solicitacaoId),
		),
	);
}

export { useConcluir };
