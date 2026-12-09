const SolicitantePageStyles = {
	container:
		"mx-auto w-full max-w-7xl bg-slate-50 px-4 pt-0 pb-8 sm:px-6 lg:pb-10",
	header: "flex flex-col items-start gap-2 px-5 py-4 text-left",
	title: "font-semibold text-slate-950 text-3xl tracking-tight",
	description: "max-w-3xl text-base text-slate-600",
	content:
		"mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
	card: "min-w-0",
	form: "flex flex-col gap-5",
	optionGrid: "grid gap-3 sm:grid-cols-3",
	option:
		"flex h-full cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors hover:border-foreground/50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
	optionSelected: "border-foreground bg-muted",
	optionTitle: "font-semibold text-sm",
	optionDescription: "text-xs text-muted-foreground",
	optionPrice: "font-semibold text-sm tabular-nums",
	readOnlyField: "flex flex-col gap-2",
	readOnlyLabel: "font-medium text-sm",
	readOnlyInput: "bg-muted text-muted-foreground",
	submit: "w-full",
	helperText: "text-xs text-muted-foreground",
	errorContent: "flex flex-col items-start gap-3 sm:flex-row sm:items-center",
	requestList: "flex flex-col gap-3",
	requestHeader: "flex flex-wrap items-center justify-between gap-2",
	requestCodeGroup: "flex items-center gap-1.5",
	requestCode: "font-semibold text-base",
	codeInfoTrigger:
		"inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
	requestDetails: "flex flex-col gap-1 text-sm",
	requestMessage: "whitespace-pre-wrap text-sm text-muted-foreground",
	requestMeta: "text-sm text-muted-foreground",
	requestDate: "text-xs text-muted-foreground",
	requestFooter: "flex justify-end",
	empty: "min-h-48",
	skeletonList: "flex flex-col gap-3",
	skeletonCard: "h-32 w-full",
};

export { SolicitantePageStyles };
