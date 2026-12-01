import type { StatusSolicitacao } from "#/domain/models";

type FiltroStatusAdmin = "todas" | StatusSolicitacao;

interface SolicitanteFiltroAdmin {
	id: string;
	nome: string;
	loja: string;
}

interface EntregadorFiltroAdmin {
	id: string;
	nome: string;
}

export type {
	EntregadorFiltroAdmin,
	FiltroStatusAdmin,
	SolicitanteFiltroAdmin,
};
