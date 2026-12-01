import { z } from "zod";

const REGEX_TELEFONE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

const NovaSolicitacaoSchema = z.object({
	codigoPedido: z
		.string()
		.refine(
			(codigoPedido) => codigoPedido.trim().length > 0,
			"Informe o código do pedido.",
		),
	mensagem: z
		.string()
		.trim()
		.min(1, "Informe uma mensagem.")
		.max(200, "A mensagem deve ter no máximo 200 caracteres."),
	telefoneSolicitante: z
		.string()
		.min(1, "Informe seu telefone para retorno.")
		.regex(REGEX_TELEFONE, "Use o formato (DD) 9XXXX-XXXX."),
});

type SolicitacaoFormValues = z.infer<typeof NovaSolicitacaoSchema>;

export { NovaSolicitacaoSchema };
export type { SolicitacaoFormValues };
