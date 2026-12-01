import type { StatusSolicitacao } from "#/domain/models";

interface StatusSolicitacaoBadgeProps {
	status: StatusSolicitacao;
	rotulo: string;
	cancelamentoPendente?: boolean;
}

export type { StatusSolicitacaoBadgeProps };
