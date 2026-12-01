import { createFileRoute } from "@tanstack/react-router";
import SolicitantePage from "#/presentation/flows/solicitante/pages/SolicitantePage";

const Route = createFileRoute("/_chama/solicitante")({
	component: SolicitantePage,
});

export { Route };
