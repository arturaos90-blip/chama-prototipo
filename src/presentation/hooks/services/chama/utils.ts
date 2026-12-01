import type { QueryClient, UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import type { EnvelopeServico } from "#/domain/services/chama";
import { QueryKeys } from "#/presentation/constants/query-enum";

type MutationServiceCall<TVariables, TData> = (
	variables: TVariables,
) => Promise<EnvelopeServico<TData>>;

async function consultarChama<TData>(
	consultar: () => Promise<EnvelopeServico<TData>>,
): Promise<TData> {
	const response = await consultar();
	const sucesso = response.statusCode >= 200 && response.statusCode < 300;

	if (!sucesso) {
		toast.error(response.message);
		throw new Error(response.message);
	}

	if (response.data === null) {
		const message = response.message || "O serviço não retornou dados.";
		toast.error(message);
		throw new Error(message);
	}

	return response.data;
}

async function invalidarConsultasChama(
	queryClient: QueryClient,
): Promise<void> {
	await Promise.all([
		queryClient.invalidateQueries({
			queryKey: [QueryKeys.SOLICITACOES],
		}),
		queryClient.invalidateQueries({
			queryKey: [QueryKeys.NOTIFICACOES],
		}),
		queryClient.invalidateQueries({
			queryKey: [QueryKeys.ENTREGADORES],
		}),
	]);
}

function criarOpcoesMutacaoChama<TVariables, TData>(
	queryClient: QueryClient,
	executar: MutationServiceCall<TVariables, TData>,
): UseMutationOptions<EnvelopeServico<TData>, Error, TVariables> {
	return {
		mutationFn: async (variables) => {
			const response = await executar(variables);
			const sucesso = response.statusCode >= 200 && response.statusCode < 300;

			if (!sucesso) {
				throw new Error(response.message);
			}

			return response;
		},
		onSuccess: async (response) => {
			if (response.message.length > 0) {
				toast.success(response.message);
			}

			await invalidarConsultasChama(queryClient);
		},
		onError: (error) => {
			toast.error(error.message);
		},
	};
}

export { consultarChama, criarOpcoesMutacaoChama, invalidarConsultasChama };
