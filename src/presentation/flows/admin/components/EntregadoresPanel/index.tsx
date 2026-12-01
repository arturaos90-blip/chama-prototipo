import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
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
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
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
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import {
	useAtualizarEntregador,
	useListarEntregadores,
} from "#/presentation/hooks/services/chama";
import { EntregadorAdminSchema } from "./schema";
import { EntregadoresPanelStyles } from "./styles";
import type { EntregadorAdminFormValues } from "./types";

const ValoresIniciaisEntregador: EntregadorAdminFormValues = {
	nome: "",
	telefoneEntregador: "",
};

function EntregadoresPanel() {
	const entregadores = useListarEntregadores();
	const atualizarEntregador = useAtualizarEntregador();
	const [entregadorEmEdicaoId, setEntregadorEmEdicaoId] = useState<
		string | null
	>(null);
	const formulario = useForm<EntregadorAdminFormValues>({
		resolver: zodResolver(EntregadorAdminSchema),
		defaultValues: ValoresIniciaisEntregador,
	});
	const entregadorEmEdicao = entregadores.data?.find(
		(entregador) => entregador.id === entregadorEmEdicaoId,
	);

	function fecharEditor() {
		setEntregadorEmEdicaoId(null);
		formulario.reset(ValoresIniciaisEntregador);
	}

	function abrirEditor(entregadorId: string) {
		const entregador = entregadores.data?.find(
			(item) => item.id === entregadorId,
		);

		if (entregador === undefined) {
			return;
		}

		formulario.reset({
			nome: entregador.nome,
			telefoneEntregador: entregador.telefoneEntregador,
		});
		setEntregadorEmEdicaoId(entregador.id);
	}

	function salvarEntregador(dados: EntregadorAdminFormValues) {
		if (entregadorEmEdicao === undefined) {
			return;
		}

		atualizarEntregador.mutate(
			{
				entregadorId: entregadorEmEdicao.id,
				dados,
			},
			{ onSuccess: fecharEditor },
		);
	}

	function renderListaEntregadores() {
		if (
			entregadores.isLoading ||
			(entregadores.isFetching && !entregadores.data)
		) {
			return (
				<div className={EntregadoresPanelStyles.skeletonList}>
					<span className={EntregadoresPanelStyles.srOnly}>
						Carregando entregadores
					</span>
					<Skeleton className={EntregadoresPanelStyles.skeletonRow} />
					<Skeleton className={EntregadoresPanelStyles.skeletonRow} />
					<Skeleton className={EntregadoresPanelStyles.skeletonRow} />
				</div>
			);
		}

		if (entregadores.isError && !entregadores.data) {
			return (
				<Alert variant="destructive">
					<AlertTitle>Não foi possível carregar os entregadores</AlertTitle>
					<AlertDescription className={EntregadoresPanelStyles.errorContent}>
						<span>Tente novamente em instantes.</span>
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
			);
		}

		if (entregadores.data?.length === 0) {
			return (
				<>
					{entregadores.isError ? (
						<Alert variant="destructive">
							<AlertTitle>Não foi possível atualizar a lista</AlertTitle>
							<AlertDescription
								className={EntregadoresPanelStyles.errorContent}
							>
								<span>Os dados exibidos podem estar desatualizados.</span>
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
					<Alert>
						<AlertTitle>Nenhum entregador cadastrado</AlertTitle>
						<AlertDescription>
							Não há entregadores disponíveis para editar.
						</AlertDescription>
					</Alert>
				</>
			);
		}

		return (
			<>
				{entregadores.isError ? (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível atualizar a lista</AlertTitle>
						<AlertDescription className={EntregadoresPanelStyles.errorContent}>
							<span>Os dados exibidos podem estar desatualizados.</span>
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
				<div className={EntregadoresPanelStyles.tableContainer}>
					<Table className={EntregadoresPanelStyles.table}>
						<TableHeader>
							<TableRow>
								<TableHead>Nome</TableHead>
								<TableHead>Telefone</TableHead>
								<TableHead className={EntregadoresPanelStyles.tableActions}>
									Ações
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{entregadores.data?.map((entregador) => (
								<TableRow key={entregador.id}>
									<TableCell className={EntregadoresPanelStyles.tableName}>
										{entregador.nome}
									</TableCell>
									<TableCell>{entregador.telefoneEntregador}</TableCell>
									<TableCell className={EntregadoresPanelStyles.tableActions}>
										<Button
											disabled={atualizarEntregador.isPending}
											onClick={() => abrirEditor(entregador.id)}
											type="button"
											variant="outline"
										>
											Editar
										</Button>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</>
		);
	}

	return (
		<section className={EntregadoresPanelStyles.content}>
			<Card>
				<CardHeader>
					<CardTitle>Entregadores</CardTitle>
					<CardDescription className={EntregadoresPanelStyles.description}>
						Edite o nome e o telefone dos perfis existentes.
					</CardDescription>
				</CardHeader>
				<CardContent>{renderListaEntregadores()}</CardContent>
			</Card>

			<Dialog
				onOpenChange={(aberto) => {
					if (!aberto && !atualizarEntregador.isPending) {
						fecharEditor();
					}
				}}
				open={entregadorEmEdicaoId !== null}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Editar entregador</DialogTitle>
						<DialogDescription>
							Atualize os dados do perfil selecionado.
						</DialogDescription>
					</DialogHeader>
					<Form {...formulario}>
						<form
							className={EntregadoresPanelStyles.dialogForm}
							noValidate
							onSubmit={formulario.handleSubmit(salvarEntregador)}
						>
							<FormField
								control={formulario.control}
								name="nome"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Nome *</FormLabel>
										<FormControl>
											<Input autoComplete="name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={formulario.control}
								name="telefoneEntregador"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Telefone do entregador *</FormLabel>
										<FormControl>
											<Input
												autoComplete="tel"
												inputMode="tel"
												placeholder="(11) 90000-0001"
												{...field}
											/>
										</FormControl>
										<FormDescription>
											Use o formato (DD) 9XXXX-XXXX.
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
							<DialogFooter>
								<Button
									disabled={atualizarEntregador.isPending}
									onClick={fecharEditor}
									type="button"
									variant="outline"
								>
									Voltar
								</Button>
								<Button disabled={atualizarEntregador.isPending} type="submit">
									{atualizarEntregador.isPending ? "Salvando…" : "Salvar"}
								</Button>
							</DialogFooter>
						</form>
					</Form>
				</DialogContent>
			</Dialog>
		</section>
	);
}

export { EntregadoresPanel };
