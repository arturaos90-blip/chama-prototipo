import type { z } from "zod";
import type {
	AssumirSolicitacaoSchema,
	PedirCancelamentoSchema,
} from "./schema";

type AssumirSolicitacaoFormValues = z.infer<typeof AssumirSolicitacaoSchema>;
type PedirCancelamentoFormValues = z.infer<typeof PedirCancelamentoSchema>;

export type { AssumirSolicitacaoFormValues, PedirCancelamentoFormValues };
