import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { DadosAtualizacaoEntregador } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

interface AtualizarEntregadorVariaveis {
	entregadorId: string;
	dados: DadosAtualizacaoEntregador;
}

function useAtualizarEntregador() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(
			queryClient,
			({ entregadorId, dados }: AtualizarEntregadorVariaveis) =>
				service.atualizarEntregador(entregadorId, dados),
		),
	);
}

export { useAtualizarEntregador };
