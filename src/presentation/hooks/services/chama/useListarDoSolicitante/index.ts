import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarDoSolicitante(solicitanteId: string) {
	const service = makeChamaService();

	return useQuery({
		queryKey: [QueryKeys.SOLICITACOES, "solicitante", solicitanteId],
		queryFn: () =>
			consultarChama(() => service.listarDoSolicitante(solicitanteId)),
		retry: false,
	});
}

export { useListarDoSolicitante };
