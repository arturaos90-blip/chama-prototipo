import { useQuery } from "@tanstack/react-query";
import type { FiltrosAdmin } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarParaAdmin(filtros: FiltrosAdmin = {}) {
	const service = makeChamaService();

	return useQuery({
		queryKey: [
			QueryKeys.SOLICITACOES,
			"admin",
			filtros.status ?? null,
			filtros.codigoPedido ?? null,
			filtros.entregadorId ?? null,
			filtros.solicitanteId ?? null,
		],
		queryFn: () => consultarChama(() => service.listarParaAdmin(filtros)),
		retry: false,
	});
}

export { useListarParaAdmin };
