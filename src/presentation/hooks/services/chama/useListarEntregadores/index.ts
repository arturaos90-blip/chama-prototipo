import { useQuery } from "@tanstack/react-query";
import { makeChamaService } from "#/main/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";
import { consultarChama } from "#/presentation/hooks/services/chama/utils";

function useListarEntregadores() {
	const service = makeChamaService();

	return useQuery({
		queryKey: [QueryKeys.ENTREGADORES],
		queryFn: () => consultarChama(() => service.listarEntregadores()),
		retry: false,
	});
}

export { useListarEntregadores };
