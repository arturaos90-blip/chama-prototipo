enum StatusSolicitacao {
	Enviada = "enviada",
	EmAndamento = "em_andamento",
	Atendida = "atendida",
	Cancelada = "cancelada",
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
	telefoneSolicitante: string;
	solicitanteId: string;
	entregadorId: string;
	status: StatusSolicitacao;
	criadaEm: string;
	aceitaEm: string | null;
	atendidaEm: string | null;
	canceladaEm: string | null;
	pedidoCancelamento: PedidoCancelamento | null;
	duplicidadeIgnorada: boolean;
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
	solicitante: Pick<
		Solicitante,
		"id" | "nome" | "loja" | "enderecoLoja"
	>;
	entregador: Entregador;
}

interface SolicitacaoDoAdmin extends Solicitacao {
	solicitante: Pick<Solicitante, "id" | "nome" | "loja">;
	entregador: Entregador;
}

export {
	CanalNotificacao,
	ResultadoCancelamento,
	StatusSolicitacao,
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
