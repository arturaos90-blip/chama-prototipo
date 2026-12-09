const EntregadorPageStyles = {
	page: "mx-auto w-full max-w-[430px] px-4 py-8",
	device:
		"relative isolate mx-auto flex h-[min(760px,calc(100dvh-4rem))] min-h-0 w-full max-w-[390px] flex-col overflow-hidden rounded-[2rem] border-[8px] border-slate-900 bg-slate-50 shadow-2xl",
	notch: "mx-auto h-5 w-28 rounded-b-2xl bg-slate-900",
	screen:
		"flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto bg-slate-50 px-4 pt-4 pb-8",
	header: "flex flex-col items-center gap-3 text-center",
	logoHeader: "-mx-4 -mt-4 flex justify-center bg-white px-4 py-2",
	title: "font-semibold text-2xl tracking-tight",
	description: "text-sm text-muted-foreground",
	selectedDriver: "text-xs font-medium text-muted-foreground",
	listCard: "gap-3",
	requestList: "flex flex-col gap-3",
	empty: "min-h-56",
	emptySupport: "px-4 text-center text-sm text-muted-foreground",
	skeletonList: "flex flex-col gap-3",
	skeletonLabel: "sr-only",
	skeletonCard: "h-48 w-full",
	errorContent: "flex flex-col items-start gap-3",
	dialogForm: "flex flex-col gap-5",
};

export { EntregadorPageStyles };
