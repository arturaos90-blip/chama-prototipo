import { createFileRoute } from "@tanstack/react-router";
import EntregadorPage from "#/presentation/flows/entregador/pages/EntregadorPage";

const Route = createFileRoute("/_chama/entregador")({
	component: EntregadorPage,
});

export { Route };
