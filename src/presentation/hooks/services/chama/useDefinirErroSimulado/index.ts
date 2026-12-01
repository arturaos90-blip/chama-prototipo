import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { EnvelopeServico } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

function useDefinirErroSimulado() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama<boolean, null>(
			queryClient,
			async (ativado): Promise<EnvelopeServico<null>> => {
				service.definirErroSimulado(ativado);

				return {
					data: null,
					message: ativado
						? "Erro simulado ativado."
						: "Erro simulado desativado.",
					statusCode: 200,
				};
			},
		),
	);
}

export { useDefinirErroSimulado };
