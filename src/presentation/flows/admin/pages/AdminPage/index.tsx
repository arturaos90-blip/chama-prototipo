import { AdminPageStyles } from "./styles";

function AdminPage() {
	return (
		<main className={AdminPageStyles.container}>
			<header className={AdminPageStyles.header}>
				<h1 className={AdminPageStyles.title}>Contatos solicitados</h1>
				<p className={AdminPageStyles.description}>
					Acompanhe tudo o que foi disparado e o status de cada atendimento.
				</p>
			</header>
		</main>
	);
}

export default AdminPage;
