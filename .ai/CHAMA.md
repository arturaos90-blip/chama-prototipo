# CHAMA: briefing para a IA (copiar para `.ai/CHAMA.md`)

> Produto fictício **Chama** (consulta e acionamento de entrega), para a **WeFind** (last-mile fictícia). Teste prático da WeFit. Leia este arquivo inteiro antes de escrever código. Em caso de conflito, vale o PDF do teste e depois este arquivo.

## 0. Como trabalhar (obrigatório)

1. **Leia antes de agir:** `CLAUDE.md`, `.ai/GLOBAL.md`, `.ai/STANDARDS.md`, `.ai/frontend/STANDARDS.md` e este arquivo. Siga todas as diretrizes.
2. **Nunca altere nem crie** arquivos em `src/scripts` e `src/routes/xprints`. Nunca edite `src/routeTree.gen.ts` (é gerado).
3. **Verifique antes de usar.** O `INTEGRATION.md` descreve um projeto maior. **Não existem** neste template: `@main`, `@domain`, `@flows`, `@constants`, `@appswefit/xprints-react-web`, `useToastQuery`, `useToastMutation`, `makeHttpRequest`. Antes de importar ou criar algo, confira se o caminho existe. Atalho de importação: `#/` (aponta para `src`).
4. **Documente em tempo real em `regras.md`.** Toda hipótese, decisão e pendência vira um registro na hora (ID, data, status, decisão, por quê, alternativas descartadas, impacto). Prefixos: H hipótese, D decisão, G lacuna, Q pergunta ao time, R risco. Se uma decisão mudar, registre a mudança na seção 9, sem reescrever a história.
5. **Não decida sozinha.** Em qualquer escolha de produto, dados, regra ou design que não esteja aqui, apresente 2 ou 3 opções com prós, contras e recomendação, e **espere a confirmação do Artur**. Sugestão sua não é decisão.
6. **Se faltar informação, pergunte.** Não invente dados, caminhos ou componentes.
7. **Registre o uso de IA** em `docs/ia-log.md`: prompts-chave, o que acertou, o que errou e como foi corrigido.
8. **Commits pequenos, em português**, um por entrega (ex.: `feat: serviço mockado com regras de status`). Antes de cada commit rode `git status` e não inclua `package-lock.json` por acidente.
9. **Não instale bibliotecas novas.** Componentes vêm de `src/components/ui`. Só adicione um componente do shadcn se não existir, e registre no `regras.md`.

## 1. Regras de negócio fixas (do PDF)

| ID | Regra |
|---|---|
| RN01 | O código do pedido é só referência: não existe em nenhuma base e **não é validado** |
| RN02 | Sem lista intermediária: a notificação vai direto ao entregador |
| RN03 | Pedir contato cria um registro real no serviço mockado, que alimenta Entregador e Admin |
| RN04 | O Entregador é notificado; canal escolhido: push simulado (ao Solicitante, SMS simulado) |
| RN05 | O Admin lista todos os contatos com status |
| RN06 | O Admin filtra, no mínimo por status |
| RN07 | Telefone do entregador (interno, visível só ao Admin e ao próprio entregador) e telefone do solicitante são campos diferentes |
| RN08 | Login é opcional: entrada simulada |
| RN09 | As visões dos 3 perfis nunca se misturam numa mesma tela |

**Fora de escopo:** banco real, persistência entre sessões, envio real de notificação, confirmação automática, histórico, avaliação do entregador, mapa, rota e rastreamento.

## 2. Modelo de dados (nomes em português)

```ts
enum StatusSolicitacao {
  Enviada = "enviada",
  EmAndamento = "em_andamento",
  Atendida = "atendida",
  Cancelada = "cancelada",
}
enum CanalNotificacao {
  Push = "push",
  Sms = "sms",
}
enum ResultadoCancelamento {
  Pendente = "pendente",
  Aceito = "aceito",
  Mantido = "mantido",
}
```

| Entidade | Campos |
|---|---|
| **Solicitacao** | `id`, `codigoPedido`, `mensagem` (obrigatória, até 200), `telefoneSolicitante`, `solicitanteId`, `entregadorId`, `status`, `criadaEm`, `aceitaEm`, `atendidaEm`, `canceladaEm`, `pedidoCancelamento` (`justificativa`, `solicitadoEm`, `resultado`), `duplicidadeIgnorada` |
| **Solicitante** (loja) | `id`, `nome`, `loja`, `enderecoLoja` (**H08, confirmada**: vem do cadastro, nunca digitado; **só o Entregador vê**) |
| **Entregador** | `id`, `nome`, `telefoneEntregador` |
| **Notificacao** | `id`, `solicitacaoId`, `canal`, `destinatario`, `texto`, `enviadaEm` |

O telefone do solicitante é **digitado a cada pedido** e pertence à Solicitacao.

### Quem vê cada campo (RN07 e RN09)

Crie **um tipo por perfil**. O serviço entrega ao Solicitante um objeto **sem** `telefoneEntregador`. Esconder na tela não basta.

| Campo | Solicitante | Entregador | Admin |
|---|---|---|---|
| `telefoneSolicitante` | o seu | vê | vê |
| `telefoneEntregador` | **nunca** | o seu | vê e edita |
| nome do entregador | vê | o seu | vê |
| `enderecoLoja` (H08) | não precisa | vê | **não vê** |
| `pedidoCancelamento` | cria | vê | avalia |

## 3. Estados e transições (o serviço recusa as outras)

| De | Para | Quem | Dispara |
|---|---|---|---|
| (nada) | `enviada` | Solicitante | push simulado ao Entregador |
| `enviada` | `em_andamento` | Entregador | SMS simulado ao Solicitante |
| `enviada` | `cancelada` | Solicitante | nada |
| `em_andamento` | `atendida` | Entregador (com confirmação) | SMS simulado ao Solicitante |
| `em_andamento` | `cancelada` | Admin aceita o pedido de cancelamento | SMS ao Solicitante e aviso ao Entregador |
| `em_andamento` | `em_andamento` | Admin "liga e mantém" | `resultado` = `mantido`; o Solicitante não pede de novo |
| `atendida`, `cancelada` | qualquer | ninguém | |

Pedido de cancelamento só existe em `em_andamento`. No máximo 2 SMS por solicitação.

## 4. Serviço mockado (arquitetura)

Camadas: **tela → hook de consulta/mutação (TanStack Query) → serviço mockado → listas em memória**. Mutação que dá certo **invalida as consultas**: é assim que o que acontece num perfil aparece nos outros (RN03). Sem Zustand e **sem `useEffect` para buscar dados**.

- Estado em módulo de memória, com dados de exemplo e `reiniciarDemonstracao()`.
- Cada função devolve `{ data, message, statusCode }`. Erro simulado = `statusCode` 500, sem lançar exceção.
- Latência simulada de 300 a 800 ms; interruptor de erro na barra de demo.
- Funções: `verificarDuplicidade`, `criarSolicitacao`, `listarDoSolicitante`, `cancelarEnviada`, `pedirCancelamento`, `listarDoEntregador`, `assumir`, `concluir`, `listarParaAdmin(filtros)`, `decidirCancelamento`, `listarEntregadores`, `atualizarEntregador` (valida formato do telefone), `listarNotificacoes`, `reiniciarDemonstracao`.
- **Regra do código:** último dígito numérico. 0 a 3 = Rafael Lima; 4 a 6 = Camila Souza; 7 a 9 = Diego Alves; sem dígito = Rafael.
- **Duplicidade (G6):** se já existe solicitação aberta (`enviada` ou `em_andamento`) com o mesmo código, avisa e o operador continua ou cancela.

### Dados de exemplo

Loja Aurora (CNPJ fictício 00.000.000/0001-00; endereço fictício). Entregadores com telefones fictícios (11) 90000-0001, 0002 e 0003. 3 solicitações iniciais em status variados, **nenhuma para Rafael** (para mostrar o estado vazio do Entregador).

### Pastas (criar só o necessário; contingência: estrutura enxuta)

```
src/domain/models/                      enums e tipos por perfil
src/domain/services/chama/              contrato do serviço
src/main/infra/memoria/                 banco em memória e dados de exemplo
src/main/services/                      implementação mockada e fábrica
src/presentation/hooks/services/chama/<useNome>/index.ts
src/presentation/flows/<area>/pages/<Nome>Page/   index.tsx, types.ts, styles.ts
src/routes/                             rotas por arquivo (TanStack Router)
```

Padrão existente: `presentation/flows/<área>/pages/<Nome>Page/index.tsx` (veja `HomePage`).

## 5. Rotas e navegação

| Rota | Perfil | Observação |
|---|---|---|
| `/` | todos | Entrada simulada, cadastro só visual (D19) |
| `/solicitante` | Solicitante, desktop | |
| `/entregador` | Entregador, quadro de celular de 390 px | seletor de entregador na barra de demo |
| `/admin` | Admin, desktop | abas Solicitações e Entregadores |

Nomes de rotas em constantes e em kebab-case. A **barra de demo** (claramente "fora do produto") mora num layout de rota só dos 3 perfis (prefixo `_` do TanStack Router; confira a convenção na documentação) e troca de perfil, escolhe o entregador, liga o erro simulado e reinicia a demonstração. `QueryClientProvider` e `Toaster` ficam em `src/routes/__root.tsx`.

## 6. Telas, estados e wireframes

Toda tela tem **título e texto instrucional** logo abaixo (D04). Estados em toda tela: vazio, carregando (esqueleto), erro (com "Tentar de novo") e sucesso (toast).

### Solicitante (`/solicitante`)

```text
Pedir contato com o entregador
Informe o código do pedido e deixe uma mensagem. O entregador é avisado na hora.

┌─ Nova solicitação ───────────────┐ ┌─ Minhas solicitações ───────────┐
│ Código do pedido *               │ │ PED-1042  [Aguardando entregador]│
│ Usado só como referência         │ │ "Cliente não atende..."  14:02   │
│ Mensagem *               0/200   │ │ Entregador: Rafael Lima          │
│ Seu telefone para retorno *      │ │ [Cancelar]                       │
│ O entregador ligará para este nº │ ├──────────────────────────────────┤
│ [ Pedir contato ]                │ │ PED-0977  [Entregador vai        │
└──────────────────────────────────┘ │            retornar]             │
                                     │ [Pedir cancelamento]             │
                                     └──────────────────────────────────┘
```

- Rótulos: Aguardando entregador; Entregador vai retornar; Contato feito; Cancelada.
- Vazio: "Você ainda não fez solicitações". Carregando: botão "Enviando…" e esqueleto.
- Erros: campo obrigatório, limite de 200, telefone em formato inválido, falha do serviço.
- **Aviso de repetição:** alerta "Já existe uma solicitação aberta para o código PED-1042." com "Continuar mesmo assim" e "Cancelar".
- Cancelar em `enviada`: confirmação rápida. Pedir cancelamento em `em_andamento`: janela com justificativa obrigatória; depois mostra "Cancelamento solicitado"; se mantido, "Cancelamento não aceito".
- SMS simulado: toast ao assumir e ao concluir.
- **Não há campo de endereço.** Mostra o **nome** do entregador, **nunca** o telefone.

### Entregador (`/entregador`, quadro de 390 px)

```text
Solicitações de contato
Retorne a ligação a quem pediu. Toque em Assumir antes de ligar.

┌─────────────────────────────┐
│ PED-1042            [Nova]  │
│ "Cliente não atende o port."│
│ Loja Aurora · endereço da loja│
│ Ligar para: (11) 98888-0001 │
│ Aviso push recebido 14:02   │
│ [ Assumir ]                 │
├─────────────────────────────┤
│ PED-0977     [Em atendimento]│
│ [ Concluir ]  (confirma)    │
└─────────────────────────────┘
```

- Rótulos: Nova; Em atendimento; Concluída; Cancelada.
- **Vazio (P03):** título "Nenhuma solicitação por enquanto", texto "Em breve suas solicitações irão aparecer aqui" e apoio "Quando uma loja pedir contato, você recebe um aviso aqui".
- Push: toast no topo ("Nova solicitação PED-1042") e a linha "Aviso push recebido" no cartão.
- Concluir abre confirmação (`alert-dialog`). Cancelamento pendente: "Cancelamento solicitado, aguardando o Admin".
- Mostra o telefone do **solicitante** e nunca o do entregador.

### Admin (`/admin`)

```text
Contatos solicitados
Acompanhe tudo o que foi disparado e o status de cada atendimento.
[Solicitações] [Entregadores]
⚠ 1 pedido de cancelamento aguardando avaliação
Status: [Todas][Enviada][Em andamento][Atendida][Cancelada]
Código [____]  Entregador [▾]  Solicitante [▾]   [Limpar filtros]
Código | Solicitante | Entregador | Status | Hora | Detalhes
```

- Mais recentes primeiro. Vazio: "Nenhuma solicitação ainda"; com filtro: "Nenhum resultado" e "Limpar filtros".
- **Detalhes (painel lateral):** os **dois telefones**, em campos separados; linha do tempo; notificações disparadas (canal, destinatário, hora); se houver pedido de cancelamento, a justificativa e os botões "Aceitar cancelamento" e "Ligar e manter".
- **Aba Entregadores:** tabela com nome e telefone; "Editar" com validação do formato do telefone; confirma com "Salvo".
- Rótulos do Admin: os nomes técnicos dos status.

### Componentes do template a usar

`card`, `form`/`field`/`input`/`textarea`, `button`, `alert`, `badge`, `empty`, `skeleton`, `spinner`, `alert-dialog`, `dialog`, `sheet`, `table`, `tabs`, `toggle-group`, `select`, `sonner`. O `badge` só tem as variantes `default`, `secondary`, `destructive`, `outline`, `ghost` e `link`, e o `alert` só `default` e `destructive`: crie as variantes de status e de aviso com `tailwind-variants`.

## 7. Padrões do `.ai` (resumo; vale o texto original)

- **Código:** camelCase; constantes em `UPPER_SNAKE_CASE`; objetos e arrays constantes em PascalCase; enums com valores explícitos; sem `any`; `try/catch` para erros; early return; exports no **final** do arquivo; usar NPM.
- **React:** nada de `useEffect` para estado derivado, sincronizar prop, buscar dados, reagir a evento ou debounce. Dados vêm do React Query.
- **Componentes:** um componente por arquivo, em pasta com `index.tsx`, `types.ts` e `styles.ts`.
- **Formulários:** React Hook Form e Zod; tipo sempre por `z.infer<typeof schema>` (arquivo `schema.ts`); priorizar `useForm` e `Controller`, sem `register`.
- **Tailwind:** classes em `styles.ts`; variações com `tailwind-variants`; `tailwind-merge` para mesclar; sem `style` direto; priorizar `data-attributes`.
- **TypeScript estrito:** `import type` para tipos; nada de variável ou parâmetro sem uso. Rode `npm run check` antes de commitar.
- **Acessibilidade básica:** rótulos nos campos, foco visível, o status sempre em texto (nunca só cor), toasts legíveis por leitor de tela.

## 8. Entrega final

Ao terminar: acrescentar as 3 rotas em `previews` de `public/data/xprints.json` (regra do `.ai/PREVIEW.md`: descrição curta em português), escrever no `README.md` como rodar (`npm install`, `npm run dev`, Node 20.19 ou superior, e o link publicado), e deixar `regras.md` e `docs/ia-log.md` atualizados.
