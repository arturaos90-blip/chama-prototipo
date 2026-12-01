import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import type { DefaultValues } from "react-hook-form";
import { useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "#/components/ui/form";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Skeleton } from "#/components/ui/skeleton";
import { Textarea } from "#/components/ui/textarea";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import {
	FormaPagamento,
	ModalidadeEntrega,
	StatusSolicitacao,
	TipoVeiculo,
	ValoresEntrega,
} from "#/domain/models";
import ChamaLogo from "#/presentation/flows/shared/components/ChamaLogo";
import { StatusSolicitacaoBadge } from "#/presentation/flows/shared/components/StatusSolicitacaoBadge";
import {
	useCriarSolicitacao,
	useListarDoSolicitante,
} from "#/presentation/hooks/services/chama";
import { NovaSolicitacaoSchema } from "./schema";
import { SolicitantePageStyles } from "./styles";
import type { SolicitacaoFormValues } from "./types";

const SOLICITANTE_ID = "solicitante-aurora";
const ENDERECO_COLETA_PADRAO =
	"Loja Aurora — Rua Engenheiro Francisco Azevedo, 155";

const OpcoesVeiculo = [
	{
		value: TipoVeiculo.Moto,
		label: "Moto",
		description: "Pequenos volumes e entregas ágeis.",
	},
	{
		value: TipoVeiculo.Carro,
		label: "Carro",
		description: "Mais espaço para caixas e compras.",
	},
	{
		value: TipoVeiculo.Minivan,
		label: "Minivan",
		description: "Volumes grandes ou várias caixas.",
	},
];

const OpcoesModalidade = [
	{
		value: ModalidadeEntrega.Prioridade,
		label: "Prioridade",
		description: "Para entregas com mais urgência.",
	},
	{
		value: ModalidadeEntrega.Regular,
		label: "Regular",
		description: "Equilíbrio entre prazo e valor.",
	},
	{
		value: ModalidadeEntrega.Agrupado,
		label: "Agrupado",
		description: "Mais econômico, com outras entregas.",
	},
];

const RotulosStatusSolicitante: Record<StatusSolicitacao, string> = {
	[StatusSolicitacao.Enviada]: "Aguardando entregador",
	[StatusSolicitacao.EmAndamento]: "Em andamento",
	[StatusSolicitacao.Atendida]: "Concluída",
	[StatusSolicitacao.Cancelada]: "Cancelada",
};

const RotulosVeiculo: Record<TipoVeiculo, string> = {
	[TipoVeiculo.Moto]: "Moto",
	[TipoVeiculo.Carro]: "Carro",
	[TipoVeiculo.Minivan]: "Minivan",
};

const RotulosModalidade: Record<ModalidadeEntrega, string> = {
	[ModalidadeEntrega.Prioridade]: "Prioridade",
	[ModalidadeEntrega.Regular]: "Regular",
	[ModalidadeEntrega.Agrupado]: "Agrupado",
};

const ValoresIniciaisSolicitacao: DefaultValues<SolicitacaoFormValues> = {
	mensagem: "",
	enderecoEntrega: "",
	formaPagamento: FormaPagamento.CartaoCadastrado,
	telefoneSolicitante: "",
};

function mascararTelefone(valor: string): string {
	const digitos = valor.replace(/\D/g, "").slice(0, 11);

	if (digitos.length === 0) {
		return "";
	}

	if (digitos.length <= 2) {
		return `(${digitos}`;
	}

	const ddd = digitos.slice(0, 2);
	const numero = digitos.slice(2);

	if (numero.length <= 4) {
		return `(${ddd}) ${numero}`;
	}

	const tamanhoPrefixo = digitos.length > 10 ? 5 : 4;

	return `(${ddd}) ${numero.slice(0, tamanhoPrefixo)}-${numero.slice(tamanhoPrefixo)}`;
}

function formatarDataHora(dataIso: string): string {
	return new Date(dataIso).toLocaleString("pt-BR", {
		dateStyle: "short",
		timeStyle: "short",
	});
}

function formatarValor(valor: number): string {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(valor);
}

function SolicitantePage() {
	const form = useForm<SolicitacaoFormValues>({
		resolver: zodResolver(NovaSolicitacaoSchema),
		defaultValues: ValoresIniciaisSolicitacao,
	});
	const enderecoEntrega = useWatch({
		control: form.control,
		name: "enderecoEntrega",
	});
	const tipoVeiculoSelecionado = useWatch({
		control: form.control,
		name: "tipoVeiculo",
	});
	const mensagem = useWatch({
		control: form.control,
		name: "mensagem",
	});
	const solicitacoes = useListarDoSolicitante(SOLICITANTE_ID);
	const criarSolicitacao = useCriarSolicitacao();
	const exibirModalidades =
		enderecoEntrega.trim().length > 0 && tipoVeiculoSelecionado !== undefined;

	function enviarSolicitacao(dados: SolicitacaoFormValues) {
		criarSolicitacao.mutate(
			{
				...dados,
				solicitanteId: SOLICITANTE_ID,
			},
			{
				onSuccess: () => form.reset(ValoresIniciaisSolicitacao),
			},
		);
	}

	function renderListaSolicitacoes() {
		if (
			solicitacoes.isLoading ||
			(solicitacoes.isFetching && !solicitacoes.data)
		) {
			return (
				<div className={SolicitantePageStyles.skeletonList}>
					<span className="sr-only">Carregando solicitações</span>
					<Skeleton className={SolicitantePageStyles.skeletonCard} />
					<Skeleton className={SolicitantePageStyles.skeletonCard} />
				</div>
			);
		}

		if (solicitacoes.isError && !solicitacoes.data) {
			return (
				<Alert variant="destructive">
					<AlertTitle>Não foi possível carregar suas solicitações</AlertTitle>
					<AlertDescription className={SolicitantePageStyles.errorContent}>
						<span>Tente novamente em instantes.</span>
						<Button
							disabled={solicitacoes.isFetching}
							onClick={() => {
								void solicitacoes.refetch();
							}}
							type="button"
							variant="outline"
						>
							{solicitacoes.isFetching ? "Carregando…" : "Tentar de novo"}
						</Button>
					</AlertDescription>
				</Alert>
			);
		}

		if (solicitacoes.data?.length === 0) {
			return (
				<Empty className={SolicitantePageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Você ainda não fez solicitações</EmptyTitle>
						<EmptyDescription>
							Quando solicitar uma entrega, ela aparecerá aqui.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			);
		}

		return (
			<div className={SolicitantePageStyles.requestList}>
				{solicitacoes.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível atualizar a lista</AlertTitle>
						<AlertDescription className={SolicitantePageStyles.errorContent}>
							<span>Os dados exibidos podem estar desatualizados.</span>
							<Button
								disabled={solicitacoes.isFetching}
								onClick={() => {
									void solicitacoes.refetch();
								}}
								type="button"
								variant="outline"
							>
								Tentar de novo
							</Button>
						</AlertDescription>
					</Alert>
				) : null}
				{solicitacoes.data?.map((solicitacao) => (
					<Card key={solicitacao.id}>
						<CardContent className="flex flex-col gap-3">
							<div className={SolicitantePageStyles.requestHeader}>
								<div className={SolicitantePageStyles.requestCodeGroup}>
									<h3 className={SolicitantePageStyles.requestCode}>
										{solicitacao.codigoPedido}
									</h3>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<button
													aria-label="Informações sobre o código do pedido"
													className={SolicitantePageStyles.codeInfoTrigger}
													type="button"
												>
													<Info aria-hidden="true" size={14} />
												</button>
											</TooltipTrigger>
											<TooltipContent>Código do pedido</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<StatusSolicitacaoBadge
									rotulo={RotulosStatusSolicitante[solicitacao.status]}
									status={solicitacao.status}
								/>
							</div>
							<div className={SolicitantePageStyles.requestDetails}>
								<p>{solicitacao.enderecoEntrega}</p>
								<p className={SolicitantePageStyles.requestMessage}>
									{solicitacao.mensagem}
								</p>
								<p className={SolicitantePageStyles.requestMeta}>
									{RotulosVeiculo[solicitacao.tipoVeiculo]} ·{" "}
									{RotulosModalidade[solicitacao.modalidadeEntrega]} ·{" "}
									{formatarValor(solicitacao.valorEntrega)}
								</p>
							</div>
							<time
								className={SolicitantePageStyles.requestDate}
								dateTime={solicitacao.criadaEm}
							>
								Solicitada em {formatarDataHora(solicitacao.criadaEm)}
							</time>
						</CardContent>
					</Card>
				))}
			</div>
		);
	}

	return (
		<main className={SolicitantePageStyles.container}>
			<header className={SolicitantePageStyles.header}>
				<ChamaLogo perfil="solicitante" />
				<h1 className={SolicitantePageStyles.title}>Solicitação de entrega</h1>
				<p className={SolicitantePageStyles.description}>
					Preencha os dados da coleta e entrega para chamar um entregador até a
					sua loja.
				</p>
			</header>

			<div className={SolicitantePageStyles.content}>
				<Card className={SolicitantePageStyles.card}>
					<CardHeader>
						<CardTitle>Nova solicitação</CardTitle>
						<CardDescription>
							Informe o destino, o veículo e o contato para iniciar a corrida.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Form {...form}>
							<form
								className={SolicitantePageStyles.form}
								onSubmit={form.handleSubmit(enviarSolicitacao)}
								noValidate
							>
								<div className={SolicitantePageStyles.readOnlyField}>
									<label
										className={SolicitantePageStyles.readOnlyLabel}
										htmlFor="pickup-address"
									>
										Retirada / coleta
									</label>
									<Input
										className={SolicitantePageStyles.readOnlyInput}
										id="pickup-address"
										readOnly
										value={ENDERECO_COLETA_PADRAO}
									/>
								</div>

								<FormField
									control={form.control}
									name="enderecoEntrega"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Endereço de entrega *</FormLabel>
											<FormControl>
												<Input
													autoComplete="street-address"
													placeholder="Rua, número, bairro e cidade"
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="mensagem"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Mensagem *</FormLabel>
											<FormControl>
												<Textarea
													maxLength={200}
													placeholder="Inclua uma orientação para a entrega."
													rows={4}
													{...field}
												/>
											</FormControl>
											<FormDescription>{mensagem.length}/200</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="tipoVeiculo"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Tipo de veículo *</FormLabel>
											<div
												aria-label="Tipo de veículo"
												className={SolicitantePageStyles.optionGrid}
												role="radiogroup"
											>
												{OpcoesVeiculo.map((opcao) => (
													<label
														className={`${SolicitantePageStyles.option} ${field.value === opcao.value ? SolicitantePageStyles.optionSelected : ""}`}
														key={opcao.value}
													>
														<input
															checked={field.value === opcao.value}
															className="sr-only"
															name={field.name}
															onBlur={field.onBlur}
															onChange={() => field.onChange(opcao.value)}
															ref={field.ref}
															type="radio"
															value={opcao.value}
														/>
														<span className={SolicitantePageStyles.optionTitle}>
															{opcao.label}
														</span>
														<span
															className={
																SolicitantePageStyles.optionDescription
															}
														>
															{opcao.description}
														</span>
													</label>
												))}
											</div>
											<FormMessage />
										</FormItem>
									)}
								/>

								{exibirModalidades ? (
									<FormField
										control={form.control}
										name="modalidadeEntrega"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Modalidade e valor da entrega *</FormLabel>
												<div
													aria-label="Modalidade e valor da entrega"
													className={SolicitantePageStyles.optionGrid}
													role="radiogroup"
												>
													{OpcoesModalidade.map((opcao) => (
														<label
															className={`${SolicitantePageStyles.option} ${field.value === opcao.value ? SolicitantePageStyles.optionSelected : ""}`}
															key={opcao.value}
														>
															<input
																checked={field.value === opcao.value}
																className="sr-only"
																name={field.name}
																onBlur={field.onBlur}
																onChange={() => field.onChange(opcao.value)}
																ref={field.ref}
																type="radio"
																value={opcao.value}
															/>
															<span
																className={SolicitantePageStyles.optionTitle}
															>
																{opcao.label}
															</span>
															<span
																className={SolicitantePageStyles.optionPrice}
															>
																{formatarValor(ValoresEntrega[opcao.value])}
															</span>
															<span
																className={
																	SolicitantePageStyles.optionDescription
																}
															>
																{opcao.description}
															</span>
														</label>
													))}
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
								) : null}

								<FormField
									control={form.control}
									name="formaPagamento"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Pagamento *</FormLabel>
											<Select
												onValueChange={field.onChange}
												value={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Selecione o pagamento" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value={FormaPagamento.CartaoCadastrado}>
														Cartão cadastrado
													</SelectItem>
													<SelectItem value={FormaPagamento.Pix}>
														Pix
													</SelectItem>
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="telefoneSolicitante"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Telefone do solicitante *</FormLabel>
											<FormControl>
												<Input
													autoComplete="tel"
													inputMode="numeric"
													placeholder="(11) 99999-9999"
													{...field}
													onChange={(event) => {
														field.onChange(
															mascararTelefone(event.target.value),
														);
													}}
												/>
											</FormControl>
											<FormDescription>
												O entregador poderá ligar ou mandar mensagem neste
												número se precisar.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<Button
									className={SolicitantePageStyles.submit}
									disabled={criarSolicitacao.isPending}
									type="submit"
								>
									{criarSolicitacao.isPending
										? "Solicitando…"
										: "Solicitar entrega"}
								</Button>
							</form>
						</Form>
					</CardContent>
				</Card>

				<Card className={SolicitantePageStyles.card}>
					<CardHeader>
						<CardTitle>Minhas solicitações</CardTitle>
						<CardDescription>
							Acompanhe o status das suas solicitações
						</CardDescription>
					</CardHeader>
					<CardContent>{renderListaSolicitacoes()}</CardContent>
				</Card>
			</div>
		</main>
	);
}

export default SolicitantePage;
