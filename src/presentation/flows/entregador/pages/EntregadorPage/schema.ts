import { z } from "zod";

const REGEX_TELEFONE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

const AssumirSolicitacaoSchema = z.object({
	telefoneEntregador: z
		.string()
		.min(1, "Informe seu telefone.")
		.regex(REGEX_TELEFONE, "Use o formato (DD) 9XXXX-XXXX."),
});

const PedirCancelamentoSchema = z.object({
	justificativa: z.string().trim().min(1, "Informe o motivo do cancelamento."),
});

export { AssumirSolicitacaoSchema, PedirCancelamentoSchema };
