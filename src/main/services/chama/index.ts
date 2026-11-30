import type {
	Entregador,
	Notificacao,
	Solicitacao,
	SolicitacaoDoAdmin,
	SolicitacaoDoEntregador,
	SolicitacaoDoSolicitante,
	Solicitante,
} from "#/domain/models";
import {
	CanalNotificacao,
	ResultadoCancelamento,
	StatusSolicitacao,
} from "#/domain/models";
import type {
	ChamaService,
	DadosAtualizacaoEntregador,
	DadosNovaSolicitacao,
	EnvelopeServico,
	FiltrosAdmin,
} from "#/domain/services/chama";
import {
	acessarMemoriaChama,
	reiniciarMemoriaChama,
} from "#/main/infra/memoria/chama";

const LATENCIA_MINIMA_MS = 300;
const LATENCIA_MAXIMA_MS = 800;
const STATUS_CONFLITO = 409;
const STATUS_DADOS_INVALIDOS = 400;
const STATUS_NAO_ENCONTRADO = 404;
const STATUS_ERRO_INTERNO = 500;
const ENTREGADOR_RAFAEL_ID = "entregador-rafael";
const REGEX_TELEFONE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

const EntregadorPorDigito: Record<string, string> = {
	"0": ENTREGADOR_RAFAEL_ID,
	"1": ENTREGADOR_RAFAEL_ID,
	"2": ENTREGADOR_RAFAEL_ID,
	"3": ENTREGADOR_RAFAEL_ID,
	"4": "entregador-camila",
	"5": "entregador-camila",
	"6": "entregador-camila",
	"7": "entregador-diego",
	"8": "entregador-diego",
	"9": "entregador-diego",
};

let erroSimulado = false;

function criarEnvelope<T>(
	data: T | null,
	message: string,
	statusCode: number,
): EnvelopeServico<T> {
	return { data, message, statusCode };
}

function sucesso<T>(data: T, message: string): EnvelopeServico<T> {
	return criarEnvelope(data, message, 200);
}

function falha<T>(message: string, statusCode: number): EnvelopeServico<T> {
	return criarEnvelope<T>(null, message, statusCode);
}

function esperarLatencia(): Promise<void> {
	const amplitude = LATENCIA_MAXIMA_MS - LATENCIA_MINIMA_MS + 1;
	const latencia = LATENCIA_MINIMA_MS + Math.floor(Math.random() * amplitude);

	return new Promise((resolve) => {
		setTimeout(resolve, latencia);
	});
}

async function executarComEnvelope<T>(
	operacao: () => EnvelopeServico<T>,
): Promise<EnvelopeServico<T>> {
	await esperarLatencia();

	if (erroSimulado) {
		return falha("Falha simulada no serviço.", STATUS_ERRO_INTERNO);
	}

	return operacao();
}

function resolverEntregadorId(codigoPedido: string): string {
	const digitos = codigoPedido.match(/\d/g);

	if (digitos === null || digitos.length === 0) {
		return ENTREGADOR_RAFAEL_ID;
	}

	const ultimoDigito = digitos[digitos.length - 1];

	if (ultimoDigito === undefined) {
		return ENTREGADOR_RAFAEL_ID;
	}

	return EntregadorPorDigito[ultimoDigito] ?? ENTREGADOR_RAFAEL_ID;
}

function buscarSolicitacao(solicitacaoId: string): Solicitacao | null {
	const memoria = acessarMemoriaChama();
	const solicitacao = memoria.solicitacoes.find(
		(item) => item.id === solicitacaoId,
	);

	return solicitacao ?? null;
}

function buscarSolicitante(solicitanteId: string): Solicitante | null {
	const memoria = acessarMemoriaChama();
	const solicitante = memoria.solicitantes.find(
		(item) => item.id === solicitanteId,
	);

	return solicitante ?? null;
}

function buscarEntregador(entregadorId: string): Entregador | null {
	const memoria = acessarMemoriaChama();
	const entregador = memoria.entregadores.find(
		(item) => item.id === entregadorId,
	);

	return entregador ?? null;
}

function paraSolicitante(
	solicitacao: Solicitacao,
): SolicitacaoDoSolicitante | null {
	const entregador = buscarEntregador(solicitacao.entregadorId);

	if (entregador === null) {
		return null;
	}

	return {
		...solicitacao,
		pedidoCancelamento:
			solicitacao.pedidoCancelamento === null
				? null
				: { ...solicitacao.pedidoCancelamento },
		entregador: {
			id: entregador.id,
			nome: entregador.nome,
		},
	};
}

function paraEntregador(
	solicitacao: Solicitacao,
): SolicitacaoDoEntregador | null {
	const entregador = buscarEntregador(solicitacao.entregadorId);
	const solicitante = buscarSolicitante(solicitacao.solicitanteId);

	if (entregador === null || solicitante === null) {
		return null;
	}

	return {
		...solicitacao,
		pedidoCancelamento:
			solicitacao.pedidoCancelamento === null
				? null
				: { ...solicitacao.pedidoCancelamento },
		solicitante: {
			id: solicitante.id,
			nome: solicitante.nome,
			loja: solicitante.loja,
			enderecoLoja: solicitante.enderecoLoja,
		},
		entregador: { ...entregador },
	};
}

function paraAdmin(solicitacao: Solicitacao): SolicitacaoDoAdmin | null {
	const entregador = buscarEntregador(solicitacao.entregadorId);
	const solicitante = buscarSolicitante(solicitacao.solicitanteId);

	if (entregador === null || solicitante === null) {
		return null;
	}

	return {
		...solicitacao,
		pedidoCancelamento:
			solicitacao.pedidoCancelamento === null
				? null
				: { ...solicitacao.pedidoCancelamento },
		solicitante: {
			id: solicitante.id,
			nome: solicitante.nome,
			loja: solicitante.loja,
		},
		entregador: { ...entregador },
	};
}

function criarNotificacao(
	solicitacao: Solicitacao,
	canal: CanalNotificacao,
	destinatario: string,
	texto: string,
): void {
	const memoria = acessarMemoriaChama();
	const notificacao: Notificacao = {
		id: `notificacao-${memoria.notificacoes.length + 1}`,
		solicitacaoId: solicitacao.id,
		canal,
		destinatario,
		texto,
		enviadaEm: new Date().toISOString(),
	};

	memoria.notificacoes.push(notificacao);
}

function verificarRelacoes<T>(itens: Array<T | null>): itens is T[] {
	return !itens.some((item) => item === null);
}

function listarDoSolicitante(
	solicitanteId: string,
): Promise<EnvelopeServico<SolicitacaoDoSolicitante[]>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const solicitacoes = memoria.solicitacoes
			.filter((item) => item.solicitanteId === solicitanteId)
			.map(paraSolicitante);

		if (!verificarRelacoes(solicitacoes)) {
			return falha(
				"Não foi possível carregar os dados relacionados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(solicitacoes, "Solicitações carregadas.");
	});
}

function criarSolicitacao(
	dados: DadosNovaSolicitacao,
): Promise<EnvelopeServico<SolicitacaoDoSolicitante>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const mensagemValida =
			dados.mensagem.trim().length > 0 && dados.mensagem.length <= 200;
		const telefoneValido = REGEX_TELEFONE.test(dados.telefoneSolicitante);
		const solicitante = buscarSolicitante(dados.solicitanteId);

		if (!mensagemValida || !telefoneValido) {
			return falha(
				"Mensagem ou telefone do solicitante inválido.",
				STATUS_DADOS_INVALIDOS,
			);
		}

		if (solicitante === null) {
			return falha("Solicitante não encontrado.", STATUS_NAO_ENCONTRADO);
		}

		const duplicidadeAberta = memoria.solicitacoes.some(
			(item) =>
				item.codigoPedido === dados.codigoPedido &&
				(item.status === StatusSolicitacao.Enviada ||
					item.status === StatusSolicitacao.EmAndamento),
		);

		if (duplicidadeAberta && !dados.duplicidadeIgnorada) {
			return falha(
				"Já existe uma solicitação aberta para esse código.",
				STATUS_CONFLITO,
			);
		}

		const entregadorId = resolverEntregadorId(dados.codigoPedido);
		const entregador = buscarEntregador(entregadorId);

		if (entregador === null) {
			return falha("Entregador não encontrado.", STATUS_ERRO_INTERNO);
		}

		const solicitacao: Solicitacao = {
			id: `solicitacao-${memoria.proximoNumeroSolicitacao}`,
			codigoPedido: dados.codigoPedido,
			mensagem: dados.mensagem,
			telefoneSolicitante: dados.telefoneSolicitante,
			solicitanteId: solicitante.id,
			entregadorId: entregador.id,
			status: StatusSolicitacao.Enviada,
			criadaEm: new Date().toISOString(),
			aceitaEm: null,
			atendidaEm: null,
			canceladaEm: null,
			pedidoCancelamento: null,
			duplicidadeIgnorada: dados.duplicidadeIgnorada,
		};

		const solicitacaoDoSolicitante = paraSolicitante(solicitacao);

		if (solicitacaoDoSolicitante === null) {
			return falha(
				"Não foi possível montar a resposta da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		memoria.proximoNumeroSolicitacao += 1;
		memoria.solicitacoes.push(solicitacao);
		criarNotificacao(
			solicitacao,
			CanalNotificacao.Push,
			entregador.nome,
			`Nova solicitação ${solicitacao.codigoPedido}`,
		);

		return sucesso(solicitacaoDoSolicitante, "Solicitação criada.");
	});
}

function verificarDuplicidade(
	codigoPedido: string,
): Promise<EnvelopeServico<boolean>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const duplicidadeAberta = memoria.solicitacoes.some(
			(solicitacao) =>
				solicitacao.codigoPedido === codigoPedido &&
				(solicitacao.status === StatusSolicitacao.Enviada ||
					solicitacao.status === StatusSolicitacao.EmAndamento),
		);

		return sucesso(
			duplicidadeAberta,
			duplicidadeAberta
				? "Já existe uma solicitação aberta para esse código."
				: "Nenhuma solicitação aberta para esse código.",
		);
	});
}

function cancelarEnviada(
	solicitacaoId: string,
): Promise<EnvelopeServico<SolicitacaoDoSolicitante>> {
	return executarComEnvelope(() => {
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		if (solicitacao.status !== StatusSolicitacao.Enviada) {
			return falha(
				"Somente solicitações enviadas podem ser canceladas diretamente.",
				STATUS_CONFLITO,
			);
		}

		solicitacao.status = StatusSolicitacao.Cancelada;
		solicitacao.canceladaEm = new Date().toISOString();

		const resultado = paraSolicitante(solicitacao);

		if (resultado === null) {
			return falha(
				"Não foi possível carregar os dados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(resultado, "Solicitação cancelada.");
	});
}

function pedirCancelamento(
	solicitacaoId: string,
	justificativa: string,
): Promise<EnvelopeServico<SolicitacaoDoSolicitante>> {
	return executarComEnvelope(() => {
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		if (justificativa.trim().length === 0) {
			return falha(
				"A justificativa do cancelamento é obrigatória.",
				STATUS_DADOS_INVALIDOS,
			);
		}

		if (
			solicitacao.status !== StatusSolicitacao.EmAndamento ||
			solicitacao.pedidoCancelamento !== null
		) {
			return falha(
				"Não é possível pedir cancelamento neste estado.",
				STATUS_CONFLITO,
			);
		}

		solicitacao.pedidoCancelamento = {
			justificativa,
			solicitadoEm: new Date().toISOString(),
			resultado: ResultadoCancelamento.Pendente,
		};

		const resultado = paraSolicitante(solicitacao);

		if (resultado === null) {
			return falha(
				"Não foi possível carregar os dados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(resultado, "Cancelamento solicitado.");
	});
}

function listarDoEntregador(
	entregadorId: string,
): Promise<EnvelopeServico<SolicitacaoDoEntregador[]>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const solicitacoes = memoria.solicitacoes
			.filter((item) => item.entregadorId === entregadorId)
			.map(paraEntregador);

		if (!verificarRelacoes(solicitacoes)) {
			return falha(
				"Não foi possível carregar os dados relacionados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(solicitacoes, "Solicitações carregadas.");
	});
}

function assumir(
	solicitacaoId: string,
): Promise<EnvelopeServico<SolicitacaoDoEntregador>> {
	return executarComEnvelope(() => {
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		if (solicitacao.status !== StatusSolicitacao.Enviada) {
			return falha(
				"Somente solicitações enviadas podem ser assumidas.",
				STATUS_CONFLITO,
			);
		}

		const entregador = buscarEntregador(solicitacao.entregadorId);

		if (entregador === null) {
			return falha("Entregador não encontrado.", STATUS_ERRO_INTERNO);
		}

		solicitacao.status = StatusSolicitacao.EmAndamento;
		solicitacao.aceitaEm = new Date().toISOString();
		criarNotificacao(
			solicitacao,
			CanalNotificacao.Sms,
			solicitacao.telefoneSolicitante,
			`${entregador.nome} vai retornar sua ligação.`,
		);

		const resultado = paraEntregador(solicitacao);

		if (resultado === null) {
			return falha(
				"Não foi possível carregar os dados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(resultado, "Solicitação assumida.");
	});
}

function concluir(
	solicitacaoId: string,
): Promise<EnvelopeServico<SolicitacaoDoEntregador>> {
	return executarComEnvelope(() => {
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		if (
			solicitacao.status !== StatusSolicitacao.EmAndamento ||
			solicitacao.pedidoCancelamento?.resultado ===
				ResultadoCancelamento.Pendente
		) {
			return falha(
				"Não é possível concluir a solicitação neste estado.",
				STATUS_CONFLITO,
			);
		}

		const entregador = buscarEntregador(solicitacao.entregadorId);

		if (entregador === null) {
			return falha("Entregador não encontrado.", STATUS_ERRO_INTERNO);
		}

		solicitacao.status = StatusSolicitacao.Atendida;
		solicitacao.atendidaEm = new Date().toISOString();
		criarNotificacao(
			solicitacao,
			CanalNotificacao.Sms,
			solicitacao.telefoneSolicitante,
			`O contato sobre ${solicitacao.codigoPedido} foi concluído.`,
		);

		const resultado = paraEntregador(solicitacao);

		if (resultado === null) {
			return falha(
				"Não foi possível carregar os dados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(resultado, "Solicitação concluída.");
	});
}

function listarParaAdmin(
	filtros: FiltrosAdmin = {},
): Promise<EnvelopeServico<SolicitacaoDoAdmin[]>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const solicitacoes = memoria.solicitacoes
			.filter(
				(item) => filtros.status == null || item.status === filtros.status,
			)
			.filter(
				(item) =>
					filtros.codigoPedido == null ||
					item.codigoPedido === filtros.codigoPedido,
			)
			.filter(
				(item) =>
					filtros.entregadorId == null ||
					item.entregadorId === filtros.entregadorId,
			)
			.filter(
				(item) =>
					filtros.solicitanteId == null ||
					item.solicitanteId === filtros.solicitanteId,
			)
			.sort(
				(primeira, segunda) =>
					Date.parse(segunda.criadaEm) - Date.parse(primeira.criadaEm),
			)
			.map(paraAdmin);

		if (!verificarRelacoes(solicitacoes)) {
			return falha(
				"Não foi possível carregar os dados relacionados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(solicitacoes, "Solicitações carregadas.");
	});
}

function decidirCancelamento(
	solicitacaoId: string,
	decisao: string,
): Promise<EnvelopeServico<SolicitacaoDoAdmin>> {
	return executarComEnvelope(() => {
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		if (decisao !== "aceitar" && decisao !== "manter") {
			return falha("Decisão de cancelamento inválida.", STATUS_DADOS_INVALIDOS);
		}

		if (
			solicitacao.status !== StatusSolicitacao.EmAndamento ||
			solicitacao.pedidoCancelamento === null ||
			solicitacao.pedidoCancelamento.resultado !==
				ResultadoCancelamento.Pendente
		) {
			return falha(
				"Não existe pedido de cancelamento pendente neste estado.",
				STATUS_CONFLITO,
			);
		}

		const entregador = buscarEntregador(solicitacao.entregadorId);

		if (entregador === null) {
			return falha("Entregador não encontrado.", STATUS_ERRO_INTERNO);
		}

		if (decisao === "aceitar") {
			solicitacao.status = StatusSolicitacao.Cancelada;
			solicitacao.canceladaEm = new Date().toISOString();
			solicitacao.pedidoCancelamento.resultado = ResultadoCancelamento.Aceito;
			criarNotificacao(
				solicitacao,
				CanalNotificacao.Sms,
				solicitacao.telefoneSolicitante,
				`O cancelamento de ${solicitacao.codigoPedido} foi aceito.`,
			);
			criarNotificacao(
				solicitacao,
				CanalNotificacao.Push,
				entregador.nome,
				`A solicitação ${solicitacao.codigoPedido} foi cancelada.`,
			);
		} else {
			solicitacao.pedidoCancelamento.resultado = ResultadoCancelamento.Mantido;
		}

		const resultado = paraAdmin(solicitacao);

		if (resultado === null) {
			return falha(
				"Não foi possível carregar os dados da solicitação.",
				STATUS_ERRO_INTERNO,
			);
		}

		return sucesso(
			resultado,
			decisao === "aceitar"
				? "Cancelamento aceito."
				: "Solicitação mantida em andamento.",
		);
	});
}

function listarEntregadores(): Promise<EnvelopeServico<Entregador[]>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const entregadores = memoria.entregadores.map((entregador) => ({
			...entregador,
		}));

		return sucesso(entregadores, "Entregadores carregados.");
	});
}

function atualizarEntregador(
	entregadorId: string,
	dados: DadosAtualizacaoEntregador,
): Promise<EnvelopeServico<Entregador>> {
	return executarComEnvelope(() => {
		if (
			dados.nome.trim().length === 0 ||
			!REGEX_TELEFONE.test(dados.telefoneEntregador)
		) {
			return falha(
				"Nome ou telefone do entregador inválido.",
				STATUS_DADOS_INVALIDOS,
			);
		}

		const entregador = buscarEntregador(entregadorId);

		if (entregador === null) {
			return falha("Entregador não encontrado.", STATUS_NAO_ENCONTRADO);
		}

		entregador.nome = dados.nome;
		entregador.telefoneEntregador = dados.telefoneEntregador;

		return sucesso({ ...entregador }, "Entregador atualizado.");
	});
}

function listarNotificacoes(
	solicitacaoId: string,
): Promise<EnvelopeServico<Notificacao[]>> {
	return executarComEnvelope(() => {
		const memoria = acessarMemoriaChama();
		const solicitacao = buscarSolicitacao(solicitacaoId);

		if (solicitacao === null) {
			return falha("Solicitação não encontrada.", STATUS_NAO_ENCONTRADO);
		}

		const notificacoes = memoria.notificacoes
			.filter((item) => item.solicitacaoId === solicitacaoId)
			.map((item) => ({ ...item }));

		return sucesso(notificacoes, "Notificações carregadas.");
	});
}

async function reiniciarDemonstracao(): Promise<EnvelopeServico<null>> {
	await esperarLatencia();
	reiniciarMemoriaChama();
	erroSimulado = false;

	return sucesso(null, "Demonstração reiniciada.");
}

function definirErroSimulado(ativado: boolean): void {
	erroSimulado = ativado;
}

function makeChamaService(): ChamaService {
	return {
		definirErroSimulado,
		verificarDuplicidade,
		criarSolicitacao,
		listarDoSolicitante,
		cancelarEnviada,
		pedirCancelamento,
		listarDoEntregador,
		assumir,
		concluir,
		listarParaAdmin,
		decidirCancelamento,
		listarEntregadores,
		atualizarEntregador,
		listarNotificacoes,
		reiniciarDemonstracao,
	};
}

export { makeChamaService };
