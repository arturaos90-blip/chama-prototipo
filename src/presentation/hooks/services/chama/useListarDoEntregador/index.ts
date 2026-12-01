import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarDoEntregador(entregadorId: string) {
	const service = makeChamaService();

	return useQuery({
		queryKey: [QueryKeys.SOLICITACOES, "entregador", entregadorId],
		queryFn: () =>
			consultarChama(() => service.listarDoEntregador(entregadorId)),
		retry: false,
	});
}

export { useListarDoEntregador };
