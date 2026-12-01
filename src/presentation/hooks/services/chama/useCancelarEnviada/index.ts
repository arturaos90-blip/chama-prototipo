import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

function useCancelarEnviada() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(queryClient, (solicitacaoId: string) =>
			service.cancelarEnviada(solicitacaoId),
		),
	);
}

export { useCancelarEnviada };
