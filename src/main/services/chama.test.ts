import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	FormaPagamento,
	ModalidadeEntrega,
	ResultadoCancelamento,
	StatusSolicitacao,
	TipoVeiculo,
} from "#/domain/models";
import type { DadosNovaSolicitacao } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";

const SOLICITANTE_ID = "solicitante-aurora";

let servico = makeChamaService();

async function aguardarResposta<T>(resposta: Promise<T>): Promise<T> {
	await vi.advanceTimersByTimeAsync(800);
	return resposta;
}

function dadosDeSolicitacao(): DadosNovaSolicitacao {
	return {
		mensagem: "Deixar o pacote na recepção.",
		enderecoEntrega: "Rua das Flores, 123, São Paulo",
		tipoVeiculo: TipoVeiculo.Moto,
		modalidadeEntrega: ModalidadeEntrega.Regular,
		formaPagamento: FormaPagamento.CartaoCadastrado,
		telefoneSolicitante: "(11) 98888-0001",
		solicitanteId: SOLICITANTE_ID,
	};
}

async function criarPedidoCancelamento(): Promise<string> {
	const criada = await aguardarResposta(
		servico.criarSolicitacao(dadosDeSolicitacao()),
	);

	if (criada.data === null) {
		throw new Error("Não foi possível criar a solicitação de teste.");
	}

	const assumida = await aguardarResposta(servico.assumir(criada.data.id));

	if (assumida.data === null) {
		throw new Error("Não foi possível assumir a solicitação de teste.");
	}

	const cancelamento = await aguardarResposta(
		servico.pedirCancelamento(criada.data.id, "Imprevisto durante o trajeto."),
	);

	if (cancelamento.data === null) {
		throw new Error("Não foi possível solicitar o cancelamento de teste.");
	}

	return criada.data.id;
}

beforeEach(async () => {
	vi.useFakeTimers();
	servico = makeChamaService();
	servico.definirErroSimulado(false);
	await aguardarResposta(servico.reiniciarDemonstracao());
});

afterEach(() => {
	vi.useRealTimers();
});

describe("serviço mockado do Chama", () => {
	it("recusa uma transição de status inválida", async () => {
		const criada = await aguardarResposta(
			servico.criarSolicitacao(dadosDeSolicitacao()),
		);
		const resposta = await aguardarResposta(
			servico.concluir(criada.data?.id ?? ""),
		);

		expect(resposta.statusCode).toBe(409);
		expect(resposta.data).toBeNull();
	});

	it("inicia sem histórico e gera código e dados da entrega ao solicitar", async () => {
		const listaInicial = await aguardarResposta(
			servico.listarDoSolicitante(SOLICITANTE_ID),
		);

		expect(listaInicial.data).toEqual([]);

		const resposta = await aguardarResposta(
			servico.criarSolicitacao(dadosDeSolicitacao()),
		);

		expect(resposta.statusCode).toBe(200);
		expect(resposta.data?.codigoPedido).toBe("PED-0001");
		expect(resposta.data?.mensagem).toBe("Deixar o pacote na recepção.");
		expect(resposta.data?.enderecoEntrega).toBe(
			"Rua das Flores, 123, São Paulo",
		);
		expect(resposta.data?.tipoVeiculo).toBe(TipoVeiculo.Moto);
		expect(resposta.data?.modalidadeEntrega).toBe(ModalidadeEntrega.Regular);
		expect(resposta.data?.valorEntrega).toBe(8.09);
		expect(resposta.data?.formaPagamento).toBe(FormaPagamento.CartaoCadastrado);

		await aguardarResposta(servico.criarSolicitacao(dadosDeSolicitacao()));
		const listaAtualizada = await aguardarResposta(
			servico.listarDoSolicitante(SOLICITANTE_ID),
		);

		expect(
			listaAtualizada.data?.map((solicitacao) => solicitacao.codigoPedido),
		).toEqual(["PED-0002", "PED-0001"]);
	});

	it("nunca inclui telefoneEntregador na resposta do Solicitante", async () => {
		const resposta = await aguardarResposta(
			servico.listarDoSolicitante(SOLICITANTE_ID),
		);

		expect(resposta.data).not.toBeNull();

		if (resposta.data === null) {
			throw new Error("A lista do Solicitante não foi retornada.");
		}

		for (const solicitacao of resposta.data) {
			expect(solicitacao).not.toHaveProperty("telefoneEntregador");
			expect(solicitacao.entregador).not.toHaveProperty("telefoneEntregador");
		}
	});

	it("persiste Pix e recusa mensagem vazia ou acima de 200 caracteres", async () => {
		const dados = {
			...dadosDeSolicitacao(),
			formaPagamento: FormaPagamento.Pix,
		};
		const criada = await aguardarResposta(servico.criarSolicitacao(dados));
		const mensagemNoLimite = await aguardarResposta(
			servico.criarSolicitacao({ ...dados, mensagem: "x".repeat(200) }),
		);
		const mensagemVazia = await aguardarResposta(
			servico.criarSolicitacao({ ...dados, mensagem: "   " }),
		);
		const mensagemLonga = await aguardarResposta(
			servico.criarSolicitacao({ ...dados, mensagem: "x".repeat(201) }),
		);

		expect(criada.data?.formaPagamento).toBe(FormaPagamento.Pix);
		expect(mensagemNoLimite.data?.mensagem).toHaveLength(200);
		expect(mensagemVazia.statusCode).toBe(400);
		expect(mensagemLonga.statusCode).toBe(400);
	});

	it("lista o cancelamento pendente e permite ao Admin aceitá-lo", async () => {
		const solicitacaoId = await criarPedidoCancelamento();
		const listaAdmin = await aguardarResposta(servico.listarParaAdmin());
		const decisao = await aguardarResposta(
			servico.decidirCancelamento(solicitacaoId, "aceitar"),
		);

		expect(listaAdmin.data?.[0]?.pedidoCancelamento?.resultado).toBe(
			ResultadoCancelamento.Pendente,
		);
		expect(decisao.statusCode).toBe(200);
		expect(decisao.data?.status).toBe(StatusSolicitacao.Cancelada);
		expect(decisao.data?.pedidoCancelamento?.resultado).toBe(
			ResultadoCancelamento.Aceito,
		);
	});

	it("permite ao Admin manter a solicitação após pedido de cancelamento", async () => {
		const solicitacaoId = await criarPedidoCancelamento();
		const decisao = await aguardarResposta(
			servico.decidirCancelamento(solicitacaoId, "manter"),
		);

		expect(decisao.statusCode).toBe(200);
		expect(decisao.data?.status).toBe(StatusSolicitacao.EmAndamento);
		expect(decisao.data?.pedidoCancelamento?.resultado).toBe(
			ResultadoCancelamento.Mantido,
		);
	});

	it("retorna envelope 500 no erro simulado e desliga o interruptor ao reiniciar", async () => {
		servico.definirErroSimulado(true);

		const falha = await aguardarResposta(
			servico.listarDoSolicitante(SOLICITANTE_ID),
		);

		expect(falha.statusCode).toBe(500);
		expect(falha.data).toBeNull();

		const reinicio = await aguardarResposta(servico.reiniciarDemonstracao());
		const resposta = await aguardarResposta(
			servico.listarDoSolicitante(SOLICITANTE_ID),
		);

		expect(reinicio.statusCode).toBe(200);
		expect(resposta.statusCode).toBe(200);
	});
});
