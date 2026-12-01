import type { Dispatch, SetStateAction } from "react";
import { createContext, useContext } from "react";

interface EntregadorSelecionadoContextValue {
	entregadorSelecionadoId: string;
	setEntregadorSelecionadoId: Dispatch<SetStateAction<string>>;
}

const EntregadorSelecionadoContext =
	createContext<EntregadorSelecionadoContextValue | null>(null);

function useEntregadorSelecionado() {
	const context = useContext(EntregadorSelecionadoContext);

	if (context === null) {
		throw new Error(
			"O contexto do entregador selecionado exige o layout de demonstração.",
		);
	}

	return context;
}

export { EntregadorSelecionadoContext, useEntregadorSelecionado };
export type { EntregadorSelecionadoContextValue };
