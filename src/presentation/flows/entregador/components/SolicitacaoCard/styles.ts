const SolicitacaoCardStyles = {
	card: "gap-3",
	header: "flex flex-col gap-2",
	codeRow: "flex flex-wrap items-center justify-between gap-2",
	code: "font-semibold text-base",
	content: "flex flex-col gap-3",
	message: "whitespace-pre-wrap text-sm",
	itinerary:
		"flex flex-col gap-1 border-l-2 border-muted-foreground/20 pl-3 text-xs leading-relaxed text-muted-foreground",
	routeLabel: "font-semibold text-foreground/70",
	deliveryDetails: "text-xs text-muted-foreground",
	solicitantePhone: "rounded-lg bg-muted px-3 py-2 text-sm",
	notifications: "flex flex-col gap-2",
	notificationsLabel: "sr-only",
	notificationSkeleton: "h-9 w-full",
	notification:
		"rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100",
	errorContent: "flex flex-col items-start gap-2",
	footer: "flex flex-col items-stretch gap-2",
};

export { SolicitacaoCardStyles };
