import type { SolicitacaoDoEntregador } from "#/domain/models";

interface SolicitacaoCardProps {
	solicitacao: SolicitacaoDoEntregador;
	entregadorNome: string;
	acoesDesabilitadas: boolean;
	aoAssumir: () => void;
	aoConcluir: () => void;
	aoPedirCancelamento: () => void;
}

export type { SolicitacaoCardProps };
