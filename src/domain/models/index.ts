enum StatusSolicitacao {
	Enviada = "enviada",
	EmAndamento = "em_andamento",
	Atendida = "atendida",
	Cancelada = "cancelada",
}

enum TipoVeiculo {
	Moto = "moto",
	Carro = "carro",
	Minivan = "minivan",
}

enum FormaPagamento {
	CartaoCadastrado = "Cartão cadastrado",
	Pix = "Pix",
}

enum ModalidadeEntrega {
	Prioridade = "prioridade",
	Regular = "regular",
	Agrupado = "agrupado",
}

enum CanalNotificacao {
	Push = "push",
	Sms = "sms",
}

enum ResultadoCancelamento {
	Pendente = "pendente",
	Aceito = "aceito",
	Mantido = "mantido",
}

interface PedidoCancelamento {
	justificativa: string;
	solicitadoEm: string;
	resultado: ResultadoCancelamento;
}

interface Solicitacao {
	id: string;
	codigoPedido: string;
	mensagem: string;
	enderecoEntrega: string;
	tipoVeiculo: TipoVeiculo;
	modalidadeEntrega: ModalidadeEntrega;
	valorEntrega: number;
	formaPagamento: FormaPagamento;
	telefoneSolicitante: string;
	solicitanteId: string;
	entregadorId: string;
	status: StatusSolicitacao;
	criadaEm: string;
	aceitaEm: string | null;
	atendidaEm: string | null;
	canceladaEm: string | null;
	pedidoCancelamento: PedidoCancelamento | null;
}

interface Solicitante {
	id: string;
	nome: string;
	loja: string;
	enderecoLoja: string;
}

interface Entregador {
	id: string;
	nome: string;
	telefoneEntregador: string;
}

interface Notificacao {
	id: string;
	solicitacaoId: string;
	canal: CanalNotificacao;
	destinatario: string;
	texto: string;
	enviadaEm: string;
}

interface SolicitacaoDoSolicitante extends Solicitacao {
	entregador: Pick<Entregador, "id" | "nome">;
}

interface SolicitacaoDoEntregador extends Solicitacao {
	solicitante: Pick<Solicitante, "id" | "nome" | "loja" | "enderecoLoja">;
	entregador: Entregador;
}

interface SolicitacaoDoAdmin extends Solicitacao {
	solicitante: Pick<Solicitante, "id" | "nome" | "loja">;
	entregador: Entregador;
}

const ValoresEntrega: Record<ModalidadeEntrega, number> = {
	[ModalidadeEntrega.Prioridade]: 11.17,
	[ModalidadeEntrega.Regular]: 8.09,
	[ModalidadeEntrega.Agrupado]: 6.55,
};

export {
	CanalNotificacao,
	FormaPagamento,
	ModalidadeEntrega,
	ResultadoCancelamento,
	StatusSolicitacao,
	TipoVeiculo,
	ValoresEntrega,
};

export type {
	Entregador,
	Notificacao,
	PedidoCancelamento,
	Solicitacao,
	SolicitacaoDoAdmin,
	SolicitacaoDoEntregador,
	SolicitacaoDoSolicitante,
	Solicitante,
};
