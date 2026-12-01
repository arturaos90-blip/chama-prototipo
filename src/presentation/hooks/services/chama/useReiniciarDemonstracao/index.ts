import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

function useReiniciarDemonstracao() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama<void, null>(queryClient, () =>
			service.reiniciarDemonstracao(),
		),
	);
}

export { useReiniciarDemonstracao };
