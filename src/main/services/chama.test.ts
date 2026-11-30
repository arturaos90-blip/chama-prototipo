import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DadosNovaSolicitacao } from "#/domain/services/chama";
import { makeChamaService } from "#/main/services/chama";

const SOLICITANTE_ID = "solicitante-aurora";

let servico = makeChamaService();

async function aguardarResposta<T>(resposta: Promise<T>): Promise<T> {
	await vi.advanceTimersByTimeAsync(800);
	return resposta;
}

function dadosDeSolicitacao(codigoPedido: string): DadosNovaSolicitacao {
	return {
		codigoPedido,
		mensagem: "Mensagem de teste",
		telefoneSolicitante: "(11) 98888-0001",
		solicitanteId: SOLICITANTE_ID,
		duplicidadeIgnorada: false,
	};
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
		const resposta = await aguardarResposta(servico.concluir("solicitacao-1"));

		expect(resposta.statusCode).toBe(409);
		expect(resposta.data).toBeNull();
	});

	it("atribui entregadores pelo último dígito numérico do código", async () => {
		const casos = [
			{ codigo: "REF-2X", entregadorId: "entregador-rafael" },
			{ codigo: "PED-1044A", entregadorId: "entregador-camila" },
			{ codigo: "PED-7X8", entregadorId: "entregador-diego" },
			{ codigo: "SEM-CODIGO", entregadorId: "entregador-rafael" },
		];

		for (const caso of casos) {
			const resposta = await aguardarResposta(
				servico.criarSolicitacao(dadosDeSolicitacao(caso.codigo)),
			);

			expect(resposta.statusCode).toBe(200);
			expect(resposta.data?.entregador.id).toBe(caso.entregadorId);
		}
	});

	it("detecta duplicidade somente para solicitações abertas", async () => {
		const aberta = await aguardarResposta(
			servico.verificarDuplicidade("PED-1044"),
		);
		const encerrada = await aguardarResposta(
			servico.verificarDuplicidade("PED-1059"),
		);

		expect(aberta.data).toBe(true);
		expect(encerrada.data).toBe(false);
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
