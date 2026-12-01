import { z } from "zod";

const REGEX_TELEFONE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

const EntregadorAdminSchema = z.object({
	nome: z.string().trim().min(1, "Informe o nome do entregador."),
	telefoneEntregador: z
		.string()
		.regex(REGEX_TELEFONE, "Use o formato (DD) 9XXXX-XXXX."),
});

export { EntregadorAdminSchema };
