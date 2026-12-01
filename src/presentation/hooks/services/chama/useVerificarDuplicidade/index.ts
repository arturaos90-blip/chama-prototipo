import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useVerificarDuplicidade(codigoPedido: string) {
	const service = makeChamaService();

	return useQuery({
		queryKey: [QueryKeys.SOLICITACOES, "duplicidade", codigoPedido],
		queryFn: () =>
			consultarChama(() => service.verificarDuplicidade(codigoPedido)),
		retry: false,
	});
}

export { useVerificarDuplicidade };
