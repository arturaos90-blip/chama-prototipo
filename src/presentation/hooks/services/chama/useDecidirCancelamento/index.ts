import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { DecisaoCancelamento } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";
import { criarOpcoesMutacaoChama } from "#/presentation/hooks/services/chama/utils";

interface DecidirCancelamentoVariaveis {
	solicitacaoId: string;
	decisao: DecisaoCancelamento;
}

function useDecidirCancelamento() {
	const queryClient = useQueryClient();
	const service = makeChamaService();

	return useMutation(
		criarOpcoesMutacaoChama(
			queryClient,
			({ solicitacaoId, decisao }: DecidirCancelamentoVariaveis) =>
				service.decidirCancelamento(solicitacaoId, decisao),
		),
	);
}

export { useDecidirCancelamento };
