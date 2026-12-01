import type { z } from "zod";
import type { EntregadorAdminSchema } from "./schema";

type EntregadorAdminFormValues = z.infer<typeof EntregadorAdminSchema>;

export type { EntregadorAdminFormValues };
