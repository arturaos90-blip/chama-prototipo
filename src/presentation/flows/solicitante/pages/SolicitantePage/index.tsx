import { SolicitantePageStyles } from "./styles";

function SolicitantePage() {
	return (
		<main className={SolicitantePageStyles.container}>
			<header className={SolicitantePageStyles.header}>
				<h1 className={SolicitantePageStyles.title}>
					Pedir contato com o entregador
				</h1>
				<p className={SolicitantePageStyles.description}>
					Informe o código do pedido e deixe uma mensagem. O entregador é
					avisado na hora.
				</p>
			</header>
		</main>
	);
}

export default SolicitantePage;
