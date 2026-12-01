import type {
	Entregador,
	Notificacao,
	Solicitacao,
	Solicitante,
} from "#/domain/models";

interface MemoriaChama {
	solicitacoes: Solicitacao[];
	solicitantes: SolicitanteDaMemoria[];
	entregadores: Entregador[];
	notificacoes: Notificacao[];
	proximoNumeroSolicitacao: number;
}

interface SolicitanteDaMemoria extends Solicitante {
	cnpj: string;
}

const SOLICITANTE_AURORA_ID = "solicitante-aurora";
const ENTREGADOR_RAFAEL_ID = "entregador-rafael";
const ENTREGADOR_CAMILA_ID = "entregador-camila";
const ENTREGADOR_DIEGO_ID = "entregador-diego";

const DadosIniciais: MemoriaChama = {
	solicitantes: [
		{
			id: SOLICITANTE_AURORA_ID,
			nome: "Operador Aurora",
			loja: "Loja Aurora",
			cnpj: "00.000.000/0001-00",
			enderecoLoja: "Loja Aurora — Rua Engenheiro Francisco Azevedo, 155",
		},
	],
	entregadores: [
		{
			id: ENTREGADOR_RAFAEL_ID,
			nome: "Rafael Lima",
			telefoneEntregador: "(11) 90000-0001",
		},
		{
			id: ENTREGADOR_CAMILA_ID,
			nome: "Camila Souza",
			telefoneEntregador: "(11) 90000-0002",
		},
		{
			id: ENTREGADOR_DIEGO_ID,
			nome: "Diego Alves",
			telefoneEntregador: "(11) 90000-0003",
		},
	],
	solicitacoes: [],
	notificacoes: [],
	proximoNumeroSolicitacao: 1,
};

function clonarSolicitacao(solicitacao: Solicitacao): Solicitacao {
	const pedidoCancelamento =
		solicitacao.pedidoCancelamento === null
			? null
			: { ...solicitacao.pedidoCancelamento };

	return {
		...solicitacao,
		pedidoCancelamento,
	};
}

function criarMemoriaInicial(): MemoriaChama {
	return {
		solicitantes: DadosIniciais.solicitantes.map((solicitante) => ({
			...solicitante,
		})),
		entregadores: DadosIniciais.entregadores.map((entregador) => ({
			...entregador,
		})),
		solicitacoes: DadosIniciais.solicitacoes.map(clonarSolicitacao),
		notificacoes: DadosIniciais.notificacoes.map((notificacao) => ({
			...notificacao,
		})),
		proximoNumeroSolicitacao: DadosIniciais.proximoNumeroSolicitacao,
	};
}

let memoria = criarMemoriaInicial();

function acessarMemoriaChama(): MemoriaChama {
	return memoria;
}

function reiniciarMemoriaChama(): void {
	memoria = criarMemoriaInicial();
}

export { acessarMemoriaChama, reiniciarMemoriaChama };
export type { MemoriaChama };
