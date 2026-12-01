import type { SolicitacaoDoAdmin } from "#/domain/models";
import type { DecisaoCancelamento } from "#/domain/services/chama";

interface SolicitacaoDetalheProps {
	solicitacao: SolicitacaoDoAdmin;
	decisaoEmAndamento: boolean;
	aoDecidirCancelamento: (decisao: DecisaoCancelamento) => void;
}

export type { SolicitacaoDetalheProps };
