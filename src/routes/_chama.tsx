import { createFileRoute } from "@tanstack/react-router";
import DemoLayout from "#/presentation/flows/demo/layouts/DemoLayout";

const Route = createFileRoute("/_chama")({
	component: DemoLayout,
});

export { Route };
