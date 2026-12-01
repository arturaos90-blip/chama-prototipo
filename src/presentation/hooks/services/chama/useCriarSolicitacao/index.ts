import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { DadosNovaSolicitacao } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

function useCriarSolicitacao() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(queryClient, (dados: DadosNovaSolicitacao) =>
			service.criarSolicitacao(dados),
		),
	);
}

export { useCriarSolicitacao };
