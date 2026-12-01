import { Badge } from "#/components/ui/badge";
import { StatusSolicitacaoBadgeStyles } from "./styles";
import type { StatusSolicitacaoBadgeProps } from "./types";

function StatusSolicitacaoBadge({
	status,
	rotulo,
	cancelamentoPendente = false,
}: StatusSolicitacaoBadgeProps) {
	const className = cancelamentoPendente
		? StatusSolicitacaoBadgeStyles.cancelamentoPendente
		: StatusSolicitacaoBadgeStyles.status[status];

	return (
		<Badge className={className} variant="outline">
			{rotulo}
		</Badge>
	);
}

export { StatusSolicitacaoBadge };
