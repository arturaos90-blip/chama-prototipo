import { EntregadorPageStyles } from "./styles";

function EntregadorPage() {
	return (
		<main className={EntregadorPageStyles.container}>
			<header className={EntregadorPageStyles.header}>
				<h1 className={EntregadorPageStyles.title}>Solicitações de contato</h1>
				<p className={EntregadorPageStyles.description}>
					Retorne a ligação a quem pediu. Toque em Assumir antes de ligar.
				</p>
			</header>
		</main>
	);
}

export default EntregadorPage;
