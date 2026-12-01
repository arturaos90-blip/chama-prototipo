const DemoLayoutStyles = {
	outer: "min-h-screen bg-background",
	banner: "border-b-4 border-amber-400 bg-slate-950 text-slate-100",
	shell: "mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6",
	masthead:
		"flex flex-col gap-1 border-b border-slate-700 pb-3 sm:flex-row sm:items-center sm:justify-between",
	eyebrow: "font-semibold text-amber-300 text-xs tracking-[0.16em] uppercase",
	title: "font-semibold text-base",
	layout: "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between",
	navigation: "flex flex-wrap gap-2",
	navigationItem:
		"rounded-md border border-slate-700 px-3 py-2 font-medium text-sm text-slate-200 transition-colors hover:border-amber-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300",
	navigationItemActive: "border-amber-300 bg-amber-300/10 text-amber-100",
	controls: "flex flex-col gap-3 sm:flex-row sm:items-end",
	control: "flex flex-col gap-1.5",
	label: "font-medium text-slate-200 text-xs",
	switchRow: "flex min-h-8 items-center gap-2",
	help: "text-slate-400 text-xs",
	selectTrigger: "min-w-52 border-slate-700 bg-slate-900 text-slate-100",
	resetButton: "border-amber-300 text-amber-100 hover:bg-amber-300/10",
	content: "min-h-[calc(100vh-15rem)] bg-background",
};

export { DemoLayoutStyles };
