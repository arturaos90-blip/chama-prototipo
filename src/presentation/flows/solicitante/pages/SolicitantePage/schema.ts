import { z } from "zod";
import {
	FormaPagamento,
	ModalidadeEntrega,
	TipoVeiculo,
} from "#/domain/models";

const REGEX_TELEFONE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

const NovaSolicitacaoSchema = z.object({
	mensagem: z
		.string()
		.trim()
		.min(1, "Informe uma mensagem para o entregador.")
		.max(200, "A mensagem deve ter no máximo 200 caracteres."),
	enderecoEntrega: z.string().trim().min(1, "Informe o endereço de entrega."),
	tipoVeiculo: z.nativeEnum(TipoVeiculo, {
		error: "Selecione um tipo de veículo.",
	}),
	modalidadeEntrega: z.nativeEnum(ModalidadeEntrega, {
		error: "Selecione uma modalidade de entrega.",
	}),
	formaPagamento: z.nativeEnum(FormaPagamento, {
		error: "Selecione uma forma de pagamento.",
	}),
	telefoneSolicitante: z
		.string()
		.min(1, "Informe o telefone do solicitante.")
		.regex(REGEX_TELEFONE, "Informe um telefone com DDD válido."),
});

type SolicitacaoFormValues = z.infer<typeof NovaSolicitacaoSchema>;

export { NovaSolicitacaoSchema };
export type { SolicitacaoFormValues };
