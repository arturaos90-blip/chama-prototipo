import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarNotificacoes(solicitacaoId: string) {
	const service = makeChamaService();

	return useQuery({
		queryKey: [QueryKeys.NOTIFICACOES, solicitacaoId],
		queryFn: () =>
			consultarChama(() => service.listarNotificacoes(solicitacaoId)),
		retry: false,
	});
}

export { useListarNotificacoes };
