import { StatusSolicitacao } from "#/domain/models";

const StatusSolicitacaoBadgeStyles = {
	status: {
		[StatusSolicitacao.Enviada]:
			"border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
		[StatusSolicitacao.EmAndamento]:
			"border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100",
		[StatusSolicitacao.Atendida]:
			"border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100",
		[StatusSolicitacao.Cancelada]:
			"border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/40 dark:text-red-100",
	},
	cancelamentoPendente:
		"border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
};

export { StatusSolicitacaoBadgeStyles };
