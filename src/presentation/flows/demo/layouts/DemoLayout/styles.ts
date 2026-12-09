const DemoLayoutStyles = {
	outer: "min-h-screen bg-background",
	banner: "border-b border-slate-800 bg-slate-950 text-slate-100 shadow-sm",
	shell:
		"mx-auto flex max-w-7xl flex-col gap-3 rounded-b-xl border-x border-b border-slate-700 bg-slate-900 px-4 py-3 shadow-sm sm:px-6",
	masthead:
		"flex flex-col gap-1 pb-1 sm:flex-row sm:items-center sm:justify-between",
	eyebrow: "font-semibold text-slate-400 text-xs tracking-[0.16em] uppercase",
	title: "font-semibold text-white text-base",
	layout: "flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between",
	navigation: "flex flex-wrap items-center gap-1.5",
	navigationItem:
		"rounded-md border px-3 py-2 font-semibold text-sm transition-colors focus-visible:border-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900 focus-visible:outline-offset-2",
	navigationItemInactive:
		"border-slate-600 bg-slate-800 text-slate-100 hover:border-slate-500 hover:bg-slate-700",
	navigationItemActive:
		"border-slate-100 bg-slate-100 text-slate-950 hover:border-white hover:bg-white",
	controls:
		"flex flex-col gap-2 rounded-xl border border-slate-700 bg-slate-800 p-2 sm:flex-row sm:items-end",
	control: "flex min-w-52 flex-col gap-1.5",
	label: "font-semibold text-slate-200 text-xs",
	switchRow:
		"flex h-9 items-center gap-2.5 rounded-md border border-slate-600 bg-slate-700 px-3",
	switch:
		"border-slate-400 bg-slate-500 data-checked:border-slate-100 data-checked:bg-slate-100 data-disabled:border-slate-600 data-disabled:bg-slate-700 data-disabled:opacity-100",
	help: "font-medium text-slate-300 text-xs",
	selectTrigger:
		"h-9 min-w-52 border-slate-300 bg-slate-100 text-slate-950 data-placeholder:text-slate-950 [&_svg]:text-slate-800 disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-800 disabled:opacity-100",
	resetButton:
		"h-9 border-slate-100 bg-slate-100 text-slate-950 hover:border-white hover:bg-white hover:text-slate-950 disabled:border-slate-600 disabled:bg-slate-700 disabled:text-slate-400 disabled:opacity-100",
	logoStrip:
		"mb-4 flex w-full items-center justify-between bg-white px-4 py-2 sm:px-6",
	profileBadge:
		"flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 font-semibold text-sm text-slate-800 shadow-sm",
	profileIcon: "size-5 shrink-0 text-slate-700",
	content: "min-h-[calc(100vh-15rem)] bg-background",
};

export { DemoLayoutStyles };
