import { createFileRoute } from "@tanstack/react-router";
import AdminPage from "#/presentation/flows/admin/pages/AdminPage";

const Route = createFileRoute("/_chama/admin")({
	component: AdminPage,
});

export { Route };
