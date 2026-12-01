import type {
	Entregador,
	FormaPagamento,
	ModalidadeEntrega,
	Notificacao,
	SolicitacaoDoAdmin,
	SolicitacaoDoEntregador,
	SolicitacaoDoSolicitante,
	StatusSolicitacao,
	TipoVeiculo,
} from "#/domain/models";

interface EnvelopeServico<T> {
	data: T | null;
	message: string;
	statusCode: number;
}

interface DadosNovaSolicitacao {
	mensagem: string;
	enderecoEntrega: string;
	tipoVeiculo: TipoVeiculo;
	modalidadeEntrega: ModalidadeEntrega;
	formaPagamento: FormaPagamento;
	telefoneSolicitante: string;
	solicitanteId: string;
}

interface FiltrosAdmin {
	status?: StatusSolicitacao | null;
	codigoPedido?: string | null;
	entregadorId?: string | null;
	solicitanteId?: string | null;
}

interface DadosAtualizacaoEntregador {
	nome: string;
	telefoneEntregador: string;
}

type DecisaoCancelamento = "aceitar" | "manter";

interface ChamaService {
	definirErroSimulado(ativado: boolean): void;
	criarSolicitacao(
		dados: DadosNovaSolicitacao,
	): Promise<EnvelopeServico<SolicitacaoDoSolicitante>>;
	listarDoSolicitante(
		solicitanteId: string,
	): Promise<EnvelopeServico<SolicitacaoDoSolicitante[]>>;
	cancelarEnviada(
		solicitacaoId: string,
	): Promise<EnvelopeServico<SolicitacaoDoSolicitante>>;
	pedirCancelamento(
		solicitacaoId: string,
		justificativa: string,
	): Promise<EnvelopeServico<SolicitacaoDoSolicitante>>;
	listarDoEntregador(
		entregadorId: string,
	): Promise<EnvelopeServico<SolicitacaoDoEntregador[]>>;
	assumir(
		solicitacaoId: string,
	): Promise<EnvelopeServico<SolicitacaoDoEntregador>>;
	concluir(
		solicitacaoId: string,
	): Promise<EnvelopeServico<SolicitacaoDoEntregador>>;
	listarParaAdmin(
		filtros?: FiltrosAdmin,
	): Promise<EnvelopeServico<SolicitacaoDoAdmin[]>>;
	decidirCancelamento(
		solicitacaoId: string,
		decisao: DecisaoCancelamento,
	): Promise<EnvelopeServico<SolicitacaoDoAdmin>>;
	listarEntregadores(): Promise<EnvelopeServico<Entregador[]>>;
	atualizarEntregador(
		entregadorId: string,
		dados: DadosAtualizacaoEntregador,
	): Promise<EnvelopeServico<Entregador>>;
	listarNotificacoes(
		solicitacaoId: string,
	): Promise<EnvelopeServico<Notificacao[]>>;
	reiniciarDemonstracao(): Promise<EnvelopeServico<null>>;
}

export type {
	ChamaService,
	DadosAtualizacaoEntregador,
	DadosNovaSolicitacao,
	DecisaoCancelamento,
	EnvelopeServico,
	FiltrosAdmin,
};
