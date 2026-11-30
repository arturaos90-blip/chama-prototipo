import type {
	Entregador,
	Notificacao,
	Solicitacao,
	Solicitante,
} from "#/domain/models";
import { CanalNotificacao, StatusSolicitacao } from "#/domain/models";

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
			enderecoLoja: "Endereço fictício da Loja Aurora",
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
	solicitacoes: [
		{
			id: "solicitacao-1",
			codigoPedido: "PED-1044",
			mensagem: "Cliente não atende o portão.",
			telefoneSolicitante: "(11) 98888-0001",
			solicitanteId: SOLICITANTE_AURORA_ID,
			entregadorId: ENTREGADOR_CAMILA_ID,
			status: StatusSolicitacao.Enviada,
			criadaEm: "2026-11-30T14:02:00.000-03:00",
			aceitaEm: null,
			atendidaEm: null,
			canceladaEm: null,
			pedidoCancelamento: null,
			duplicidadeIgnorada: false,
		},
		{
			id: "solicitacao-2",
			codigoPedido: "PED-0977",
			mensagem: "Retornar ligação sobre a entrega.",
			telefoneSolicitante: "(11) 98888-0001",
			solicitanteId: SOLICITANTE_AURORA_ID,
			entregadorId: ENTREGADOR_DIEGO_ID,
			status: StatusSolicitacao.EmAndamento,
			criadaEm: "2026-11-30T13:40:00.000-03:00",
			aceitaEm: "2026-11-30T13:44:00.000-03:00",
			atendidaEm: null,
			canceladaEm: null,
			pedidoCancelamento: null,
			duplicidadeIgnorada: false,
		},
		{
			id: "solicitacao-3",
			codigoPedido: "PED-1059",
			mensagem: "Confirmar recebimento com o cliente.",
			telefoneSolicitante: "(11) 98888-0001",
			solicitanteId: SOLICITANTE_AURORA_ID,
			entregadorId: ENTREGADOR_DIEGO_ID,
			status: StatusSolicitacao.Atendida,
			criadaEm: "2026-11-30T13:10:00.000-03:00",
			aceitaEm: "2026-11-30T13:12:00.000-03:00",
			atendidaEm: "2026-11-30T13:20:00.000-03:00",
			canceladaEm: null,
			pedidoCancelamento: null,
			duplicidadeIgnorada: false,
		},
	],
	notificacoes: [
		{
			id: "notificacao-1",
			solicitacaoId: "solicitacao-1",
			canal: CanalNotificacao.Push,
			destinatario: "Camila Souza",
			texto: "Nova solicitação PED-1044",
			enviadaEm: "2026-11-30T14:02:00.000-03:00",
		},
		{
			id: "notificacao-2",
			solicitacaoId: "solicitacao-2",
			canal: CanalNotificacao.Push,
			destinatario: "Diego Alves",
			texto: "Nova solicitação PED-0977",
			enviadaEm: "2026-11-30T13:40:00.000-03:00",
		},
		{
			id: "notificacao-3",
			solicitacaoId: "solicitacao-2",
			canal: CanalNotificacao.Sms,
			destinatario: "(11) 98888-0001",
			texto: "Diego Alves vai retornar sua ligação.",
			enviadaEm: "2026-11-30T13:44:00.000-03:00",
		},
		{
			id: "notificacao-4",
			solicitacaoId: "solicitacao-3",
			canal: CanalNotificacao.Push,
			destinatario: "Diego Alves",
			texto: "Nova solicitação PED-1059",
			enviadaEm: "2026-11-30T13:10:00.000-03:00",
		},
		{
			id: "notificacao-5",
			solicitacaoId: "solicitacao-3",
			canal: CanalNotificacao.Sms,
			destinatario: "(11) 98888-0001",
			texto: "Diego Alves vai retornar sua ligação.",
			enviadaEm: "2026-11-30T13:12:00.000-03:00",
		},
		{
			id: "notificacao-6",
			solicitacaoId: "solicitacao-3",
			canal: CanalNotificacao.Sms,
			destinatario: "(11) 98888-0001",
			texto: "O contato sobre PED-1059 foi concluído.",
			enviadaEm: "2026-11-30T13:20:00.000-03:00",
		},
	],
	proximoNumeroSolicitacao: 4,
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
