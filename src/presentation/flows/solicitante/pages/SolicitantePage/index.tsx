import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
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
import { Skeleton } from "#/components/ui/skeleton";
import { Textarea } from "#/components/ui/textarea";
import { StatusSolicitacao } from "#/domain/models";
import {
	useCancelarEnviada,
	useCriarSolicitacao,
	useListarDoSolicitante,
	useVerificarDuplicidade,
} from "#/presentation/hooks/services/chama";
import { NovaSolicitacaoSchema } from "./schema";
import { SolicitantePageStyles } from "./styles";
import type { SolicitacaoFormValues } from "./types";

const SOLICITANTE_ID = "solicitante-aurora";

const ValoresIniciaisSolicitacao: SolicitacaoFormValues = {
	codigoPedido: "",
	mensagem: "",
	telefoneSolicitante: "",
};

const RotulosStatusSolicitante: Record<StatusSolicitacao, string> = {
	[StatusSolicitacao.Enviada]: "Aguardando entregador",
	[StatusSolicitacao.EmAndamento]: "Entregador vai retornar",
	[StatusSolicitacao.Atendida]: "Contato feito",
	[StatusSolicitacao.Cancelada]: "Cancelada",
};

function SolicitantePage() {
	const form = useForm<SolicitacaoFormValues>({
		resolver: zodResolver(NovaSolicitacaoSchema),
		defaultValues: ValoresIniciaisSolicitacao,
	});
	const [codigoVerificado, setCodigoVerificado] = useState(false);
	const [avisoDuplicidadeDispensado, setAvisoDuplicidadeDispensado] =
		useState(false);
	const codigoPedido = form.watch("codigoPedido");
	const mensagem = form.watch("mensagem");
	const duplicidade = useVerificarDuplicidade(codigoPedido, codigoVerificado);
	const solicitacoes = useListarDoSolicitante(SOLICITANTE_ID);
	const criarSolicitacao = useCriarSolicitacao();
	const cancelarEnviada = useCancelarEnviada();
	const consultaDuplicidadeAtual =
		codigoVerificado && duplicidade.isSuccess && !duplicidade.isFetching;
	const duplicidadeEncontrada =
		consultaDuplicidadeAtual && duplicidade.data === true;
	const mostrarAvisoDuplicidade =
		duplicidadeEncontrada && !avisoDuplicidadeDispensado;
	const enviandoFormulario =
		form.formState.isSubmitting || criarSolicitacao.isPending;

	function criarNovaSolicitacao(
		dados: SolicitacaoFormValues,
		duplicidadeIgnorada: boolean,
	) {
		criarSolicitacao.mutate(
			{
				...dados,
				solicitanteId: SOLICITANTE_ID,
				duplicidadeIgnorada,
			},
			{
				onSuccess: () => {
					form.reset(ValoresIniciaisSolicitacao);
					setCodigoVerificado(false);
					setAvisoDuplicidadeDispensado(false);
				},
			},
		);
	}

	async function enviarSolicitacao(dados: SolicitacaoFormValues) {
		setCodigoVerificado(true);

		let codigoDuplicado = false;

		if (consultaDuplicidadeAtual) {
			codigoDuplicado = duplicidade.data;
		} else {
			const resultado = await duplicidade.refetch();

			if (resultado.isError || resultado.data === undefined) {
				return;
			}

			codigoDuplicado = resultado.data;
		}

		if (codigoDuplicado) {
			setAvisoDuplicidadeDispensado(false);
			return;
		}

		criarNovaSolicitacao(dados, false);
	}

	function continuarComDuplicidade(dados: SolicitacaoFormValues) {
		setAvisoDuplicidadeDispensado(true);
		criarNovaSolicitacao(dados, true);
	}

	function verificarCodigoAoSair(codigo: string) {
		const codigoPreenchido = codigo.trim().length > 0;

		setCodigoVerificado(codigoPreenchido);
		setAvisoDuplicidadeDispensado(false);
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
							Quando pedir contato, suas solicitações aparecerão aqui.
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
								<h3 className={SolicitantePageStyles.requestCode}>
									{solicitacao.codigoPedido}
								</h3>
								<Badge variant="secondary">
									{RotulosStatusSolicitante[solicitacao.status]}
								</Badge>
							</div>
							<p className={SolicitantePageStyles.requestMessage}>
								{solicitacao.mensagem}
							</p>
							<p className={SolicitantePageStyles.requestMeta}>
								Entregador: {solicitacao.entregador.nome}
							</p>
						</CardContent>
						{solicitacao.status === StatusSolicitacao.Enviada ? (
							<CardFooter className={SolicitantePageStyles.requestFooter}>
								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button
											disabled={cancelarEnviada.isPending}
											type="button"
											variant="outline"
										>
											Cancelar
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>
												Cancelar esta solicitação?
											</AlertDialogTitle>
											<AlertDialogDescription>
												O pedido de contato ainda está aguardando o entregador.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Voltar</AlertDialogCancel>
											<AlertDialogAction
												disabled={cancelarEnviada.isPending}
												onClick={() => cancelarEnviada.mutate(solicitacao.id)}
												variant="destructive"
											>
												{cancelarEnviada.isPending
													? "Cancelando…"
													: "Confirmar cancelamento"}
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</CardFooter>
						) : null}
					</Card>
				))}
			</div>
		);
	}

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

			<div className={SolicitantePageStyles.content}>
				<Card className={SolicitantePageStyles.card}>
					<CardHeader>
						<CardTitle>Nova solicitação</CardTitle>
						<CardDescription>
							Preencha os dados para avisar o entregador.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Form {...form}>
							<form
								className={SolicitantePageStyles.form}
								onSubmit={form.handleSubmit(enviarSolicitacao)}
								noValidate
							>
								<FormField
									control={form.control}
									name="codigoPedido"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Código do pedido *</FormLabel>
											<FormControl>
												<Input
													autoComplete="off"
													placeholder="Ex.: PED-1042"
													{...field}
													onBlur={() => {
														field.onBlur();
														verificarCodigoAoSair(field.value);
													}}
													onChange={(event) => {
														field.onChange(event);
														setCodigoVerificado(false);
														setAvisoDuplicidadeDispensado(false);
													}}
												/>
											</FormControl>
											<FormDescription>
												Usado só como referência.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="mensagem"
									render={({ field }) => (
										<FormItem>
											<div className={SolicitantePageStyles.fieldLabelRow}>
												<FormLabel>Mensagem *</FormLabel>
												<span
													aria-live="polite"
													className={SolicitantePageStyles.characterCount}
												>
													{mensagem.length}/200
												</span>
											</div>
											<FormControl>
												<Textarea
													maxLength={200}
													placeholder="Conte brevemente o motivo do contato."
													rows={4}
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="telefoneSolicitante"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Seu telefone para retorno *</FormLabel>
											<FormControl>
												<Input
													autoComplete="tel"
													inputMode="tel"
													placeholder="(11) 98888-0001"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												O entregador ligará para este número.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								{codigoVerificado && duplicidade.isFetching ? (
									<p
										aria-live="polite"
										className="text-sm text-muted-foreground"
									>
										Verificando solicitações abertas para este código…
									</p>
								) : null}

								{codigoVerificado && duplicidade.isError ? (
									<Alert variant="destructive">
										<AlertTitle>
											Não foi possível verificar repetição
										</AlertTitle>
										<AlertDescription
											className={SolicitantePageStyles.errorContent}
										>
											<span>Tente verificar o código novamente.</span>
											<Button
												disabled={duplicidade.isFetching}
												onClick={() => {
													void duplicidade.refetch();
												}}
												type="button"
												variant="outline"
											>
												Tentar de novo
											</Button>
										</AlertDescription>
									</Alert>
								) : null}

								{mostrarAvisoDuplicidade ? (
									<Alert>
										<AlertTitle>Possível repetição</AlertTitle>
										<AlertDescription>
											Já existe uma solicitação aberta para o código{" "}
											{codigoPedido}.
										</AlertDescription>
										<div className={SolicitantePageStyles.alertActions}>
											<Button
												onClick={() => {
													void form.handleSubmit(continuarComDuplicidade)();
												}}
												type="button"
											>
												Continuar mesmo assim
											</Button>
											<Button
												onClick={() => setAvisoDuplicidadeDispensado(true)}
												type="button"
												variant="outline"
											>
												Cancelar
											</Button>
										</div>
									</Alert>
								) : null}

								<Button
									className={SolicitantePageStyles.submit}
									disabled={enviandoFormulario}
									type="submit"
								>
									{criarSolicitacao.isPending
										? "Enviando…"
										: form.formState.isSubmitting
											? "Verificando…"
											: "Pedir contato"}
								</Button>
							</form>
						</Form>
					</CardContent>
				</Card>

				<Card className={SolicitantePageStyles.card}>
					<CardHeader>
						<CardTitle>Minhas solicitações</CardTitle>
						<CardDescription>
							Acompanhe o status dos seus pedidos de contato.
						</CardDescription>
					</CardHeader>
					<CardContent>{renderListaSolicitacoes()}</CardContent>
				</Card>
			</div>
		</main>
	);
}

export default SolicitantePage;
