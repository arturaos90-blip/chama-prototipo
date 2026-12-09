import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "#/components/ui/form";
import { Input } from "#/components/ui/input";
import { Skeleton } from "#/components/ui/skeleton";
import { Textarea } from "#/components/ui/textarea";
import type { SolicitacaoDoEntregador } from "#/domain/models";
import { useEntregadorSelecionado } from "#/presentation/flows/demo/layouts/DemoLayout/context";
import { SolicitacaoCard } from "#/presentation/flows/entregador/components/SolicitacaoCard";
import ChamaLogo from "#/presentation/flows/shared/components/ChamaLogo";
import {
	useAssumir,
	useAtualizarEntregador,
	useConcluir,
	useListarDoEntregador,
	useListarEntregadores,
	usePedirCancelamento,
} from "#/presentation/hooks/services/chama";
import { AssumirSolicitacaoSchema, PedirCancelamentoSchema } from "./schema";
import { EntregadorPageStyles } from "./styles";
import type {
	AssumirSolicitacaoFormValues,
	PedirCancelamentoFormValues,
} from "./types";

const ValoresIniciaisAssumir: AssumirSolicitacaoFormValues = {
	telefoneEntregador: "",
};

const ValoresIniciaisCancelamento: PedirCancelamentoFormValues = {
	justificativa: "",
};

function mascararTelefone(valor: string): string {
	const digitos = valor.replace(/\D/g, "").slice(0, 11);

	if (digitos.length === 0) {
		return "";
	}

	if (digitos.length <= 2) {
		return `(${digitos}`;
	}

	if (digitos.length <= 7) {
		return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
	}

	return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function EntregadorPage() {
	const deviceRef = useRef<HTMLElement | null>(null);
	const { entregadorSelecionadoId } = useEntregadorSelecionado();
	const entregadores = useListarEntregadores();
	const entregadorSelecionado = entregadores.data?.find(
		(entregador) => entregador.id === entregadorSelecionadoId,
	);
	const solicitacoes = useListarDoEntregador(entregadorSelecionadoId);
	const assumir = useAssumir();
	const atualizarEntregador = useAtualizarEntregador();
	const concluir = useConcluir();
	const pedirCancelamento = usePedirCancelamento();
	const [solicitacaoParaAssumir, setSolicitacaoParaAssumir] =
		useState<SolicitacaoDoEntregador | null>(null);
	const [solicitacaoParaConcluir, setSolicitacaoParaConcluir] =
		useState<SolicitacaoDoEntregador | null>(null);
	const [solicitacaoParaCancelar, setSolicitacaoParaCancelar] =
		useState<SolicitacaoDoEntregador | null>(null);
	const formularioAssumir = useForm<AssumirSolicitacaoFormValues>({
		resolver: zodResolver(AssumirSolicitacaoSchema),
		defaultValues: ValoresIniciaisAssumir,
	});
	const formularioCancelamento = useForm<PedirCancelamentoFormValues>({
		resolver: zodResolver(PedirCancelamentoSchema),
		defaultValues: ValoresIniciaisCancelamento,
	});
	const mutacaoEmAndamento =
		assumir.isPending ||
		atualizarEntregador.isPending ||
		concluir.isPending ||
		pedirCancelamento.isPending;
	const telefoneEntregadorCarregando = entregadores.isLoading;
	const acaoAssumirDesabilitada =
		entregadorSelecionado === undefined ||
		telefoneEntregadorCarregando ||
		mutacaoEmAndamento;

	function fecharDialogoAssumir() {
		setSolicitacaoParaAssumir(null);
		formularioAssumir.reset(ValoresIniciaisAssumir);
	}

	function fecharDialogoCancelamento() {
		setSolicitacaoParaCancelar(null);
		formularioCancelamento.reset(ValoresIniciaisCancelamento);
	}

	function abrirDialogoAssumir(solicitacao: SolicitacaoDoEntregador) {
		if (entregadorSelecionado === undefined) {
			return;
		}

		formularioAssumir.reset({
			telefoneEntregador: entregadorSelecionado.telefoneEntregador,
		});
		setSolicitacaoParaAssumir(solicitacao);
	}

	function assumirSolicitacao(dados: AssumirSolicitacaoFormValues) {
		if (
			solicitacaoParaAssumir === null ||
			entregadorSelecionado === undefined
		) {
			return;
		}

		const executarAssuncao = () => {
			assumir.mutate(solicitacaoParaAssumir.id, {
				onSuccess: fecharDialogoAssumir,
			});
		};
		const telefoneAlterado =
			dados.telefoneEntregador !== entregadorSelecionado.telefoneEntregador;

		if (telefoneAlterado) {
			atualizarEntregador.mutate(
				{
					entregadorId: entregadorSelecionado.id,
					dados: {
						nome: entregadorSelecionado.nome,
						telefoneEntregador: dados.telefoneEntregador,
					},
				},
				{ onSuccess: executarAssuncao },
			);
			return;
		}

		executarAssuncao();
	}

	function concluirSolicitacao() {
		if (solicitacaoParaConcluir === null) {
			return;
		}

		concluir.mutate(solicitacaoParaConcluir.id, {
			onSuccess: () => setSolicitacaoParaConcluir(null),
		});
	}

	function pedirCancelamentoSolicitacao(dados: PedirCancelamentoFormValues) {
		if (solicitacaoParaCancelar === null) {
			return;
		}

		pedirCancelamento.mutate(
			{
				solicitacaoId: solicitacaoParaCancelar.id,
				justificativa: dados.justificativa,
			},
			{ onSuccess: fecharDialogoCancelamento },
		);
	}

	function renderConteudoSolicitacoes() {
		if (entregadorSelecionadoId.length === 0) {
			return (
				<Empty className={EntregadorPageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Selecione um entregador</EmptyTitle>
						<EmptyDescription>
							Escolha o perfil ativo na barra de demonstração para ver seus
							avisos e solicitações.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			);
		}

		if (
			solicitacoes.isLoading ||
			(solicitacoes.isFetching && !solicitacoes.data)
		) {
			return (
				<div className={EntregadorPageStyles.skeletonList}>
					<span className={EntregadorPageStyles.skeletonLabel}>
						Carregando solicitações
					</span>
					<Skeleton className={EntregadorPageStyles.skeletonCard} />
					<Skeleton className={EntregadorPageStyles.skeletonCard} />
				</div>
			);
		}

		if (solicitacoes.isError && !solicitacoes.data) {
			return (
				<Alert variant="destructive">
					<AlertTitle>Não foi possível carregar as solicitações</AlertTitle>
					<AlertDescription className={EntregadorPageStyles.errorContent}>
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
				<Empty className={EntregadorPageStyles.empty}>
					<EmptyHeader>
						<EmptyTitle>Nenhuma solicitação por enquanto</EmptyTitle>
						<EmptyDescription>
							Em breve suas solicitações irão aparecer aqui
						</EmptyDescription>
					</EmptyHeader>
					<p className={EntregadorPageStyles.emptySupport}>
						Quando uma loja pedir contato, você recebe um aviso aqui
					</p>
				</Empty>
			);
		}

		return (
			<div className={EntregadorPageStyles.requestList}>
				{solicitacoes.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível atualizar as solicitações</AlertTitle>
						<AlertDescription className={EntregadorPageStyles.errorContent}>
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
					<SolicitacaoCard
						acoesDesabilitadas={acaoAssumirDesabilitada}
						aoAssumir={() => abrirDialogoAssumir(solicitacao)}
						aoConcluir={() => setSolicitacaoParaConcluir(solicitacao)}
						aoPedirCancelamento={() => {
							formularioCancelamento.reset(ValoresIniciaisCancelamento);
							setSolicitacaoParaCancelar(solicitacao);
						}}
						entregadorNome={entregadorSelecionado?.nome ?? ""}
						key={solicitacao.id}
						solicitacao={solicitacao}
					/>
				))}
			</div>
		);
	}

	return (
		<main className={EntregadorPageStyles.page}>
			<section
				aria-label="Simulação da tela do entregador em celular"
				className={EntregadorPageStyles.device}
				ref={deviceRef}
			>
				<div aria-hidden="true" className={EntregadorPageStyles.notch} />
				<div className={EntregadorPageStyles.screen}>
					<div className={EntregadorPageStyles.logoHeader}>
						<ChamaLogo perfil="entregador" />
					</div>
					<header className={EntregadorPageStyles.header}>
						<h1 className={EntregadorPageStyles.title}>Entregas disponíveis</h1>
						<p className={EntregadorPageStyles.description}>
							Confira o itinerário e aceite a entrega para começar.
						</p>
						{entregadorSelecionado ? (
							<p className={EntregadorPageStyles.selectedDriver}>
								Perfil ativo: {entregadorSelecionado.nome}
							</p>
						) : null}
					</header>

					{entregadores.isError ? (
						<Alert variant="destructive">
							<AlertTitle>
								Não foi possível carregar os dados do entregador
							</AlertTitle>
							<AlertDescription className={EntregadorPageStyles.errorContent}>
								<span>O telefone do perfil é necessário para assumir.</span>
								<Button
									disabled={entregadores.isFetching}
									onClick={() => {
										void entregadores.refetch();
									}}
									type="button"
									variant="outline"
								>
									Tentar de novo
								</Button>
							</AlertDescription>
						</Alert>
					) : null}

					<Card className={EntregadorPageStyles.listCard}>
						<CardHeader>
							<CardTitle>Entregas</CardTitle>
						</CardHeader>
						<CardContent>{renderConteudoSolicitacoes()}</CardContent>
					</Card>
				</div>
			</section>

			<Dialog
				onOpenChange={(aberto) => {
					if (!aberto && !atualizarEntregador.isPending && !assumir.isPending) {
						fecharDialogoAssumir();
					}
				}}
				open={solicitacaoParaAssumir !== null}
			>
				<DialogContent portalContainer={deviceRef.current}>
					<DialogHeader>
						<DialogTitle>Aceitar solicitação</DialogTitle>
						<DialogDescription>
							Confirme seu telefone para que a loja possa falar com você durante
							a entrega.
						</DialogDescription>
					</DialogHeader>
					<Form {...formularioAssumir}>
						<form
							className={EntregadorPageStyles.dialogForm}
							noValidate
							onSubmit={formularioAssumir.handleSubmit(assumirSolicitacao)}
						>
							<FormField
								control={formularioAssumir.control}
								name="telefoneEntregador"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Seu telefone *</FormLabel>
										<FormControl>
											<Input
												autoComplete="tel"
												inputMode="tel"
												placeholder="(11) 90000-0001"
												{...field}
												onChange={(event) => {
													field.onChange(mascararTelefone(event.target.value));
												}}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<DialogFooter>
								<Button
									disabled={atualizarEntregador.isPending || assumir.isPending}
									onClick={fecharDialogoAssumir}
									type="button"
									variant="outline"
								>
									Voltar
								</Button>
								<Button
									disabled={atualizarEntregador.isPending || assumir.isPending}
									type="submit"
								>
									{atualizarEntregador.isPending || assumir.isPending
										? "Salvando…"
										: "Confirmar"}
								</Button>
							</DialogFooter>
						</form>
					</Form>
				</DialogContent>
			</Dialog>

			<AlertDialog
				onOpenChange={(aberto) => {
					if (!aberto && !concluir.isPending) {
						setSolicitacaoParaConcluir(null);
					}
				}}
				open={solicitacaoParaConcluir !== null}
			>
				<AlertDialogContent portalContainer={deviceRef.current}>
					<AlertDialogHeader>
						<AlertDialogTitle>Concluir entrega</AlertDialogTitle>
						<AlertDialogDescription>
							Confirme que você já concluiu a entrega.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={concluir.isPending}>
							Voltar
						</AlertDialogCancel>
						<Button
							disabled={concluir.isPending}
							onClick={concluirSolicitacao}
							type="button"
						>
							{concluir.isPending ? "Concluindo…" : "Confirmar"}
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<Dialog
				onOpenChange={(aberto) => {
					if (!aberto && !pedirCancelamento.isPending) {
						fecharDialogoCancelamento();
					}
				}}
				open={solicitacaoParaCancelar !== null}
			>
				<DialogContent portalContainer={deviceRef.current}>
					<DialogHeader>
						<DialogTitle>Pedir cancelamento</DialogTitle>
						<DialogDescription>
							Informe o motivo. O Admin avaliará a solicitação.
						</DialogDescription>
					</DialogHeader>
					<Form {...formularioCancelamento}>
						<form
							className={EntregadorPageStyles.dialogForm}
							noValidate
							onSubmit={formularioCancelamento.handleSubmit(
								pedirCancelamentoSolicitacao,
							)}
						>
							<FormField
								control={formularioCancelamento.control}
								name="justificativa"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Motivo do cancelamento *</FormLabel>
										<FormControl>
											<Textarea
												placeholder="Descreva por que precisa cancelar."
												rows={4}
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<DialogFooter>
								<Button
									disabled={pedirCancelamento.isPending}
									onClick={fecharDialogoCancelamento}
									type="button"
									variant="outline"
								>
									Voltar
								</Button>
								<Button disabled={pedirCancelamento.isPending} type="submit">
									{pedirCancelamento.isPending ? "Enviando…" : "Enviar pedido"}
								</Button>
							</DialogFooter>
						</form>
					</Form>
				</DialogContent>
			</Dialog>
		</main>
	);
}

export default EntregadorPage;
