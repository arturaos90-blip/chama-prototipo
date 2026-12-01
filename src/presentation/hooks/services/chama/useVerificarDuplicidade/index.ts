import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useVerificarDuplicidade(codigoPedido: string, habilitada = true) {
	const service = makeChamaService();
	const deveConsultar = habilitada && codigoPedido.trim().length > 0;

	return useQuery({
		queryKey: [QueryKeys.SOLICITACOES, "duplicidade", codigoPedido],
		queryFn: () =>
			consultarChama(() => service.verificarDuplicidade(codigoPedido)),
		enabled: deveConsultar,
		retry: false,
	});
}

export { useVerificarDuplicidade };
