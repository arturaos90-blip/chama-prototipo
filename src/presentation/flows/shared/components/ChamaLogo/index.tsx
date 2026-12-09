import { ChamaLogoStyles } from "./styles";
import type { ChamaLogoProps } from "./types";

const PerfilLogo = {
	solicitante: {
		alt: "Chama",
		src: "/images/chama-solicitante.jpeg",
	},
	entregador: {
		alt: "Chama / Entregador",
		src: "/images/chama-entregador.jpeg",
	},
	admin: {
		alt: "Chama / ADM",
		src: "/images/chama-admin.jpeg",
	},
};

function ChamaLogo({ perfil }: ChamaLogoProps) {
	const logo = PerfilLogo[perfil];

	return (
		<div className={ChamaLogoStyles.container[perfil]}>
			<img
				alt={logo.alt}
				className={ChamaLogoStyles.image[perfil]}
				height={72}
				src={logo.src}
				width={240}
			/>
		</div>
	);
}

export default ChamaLogo;
