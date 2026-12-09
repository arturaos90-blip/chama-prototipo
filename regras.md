# regras.md 

> Rascunho feito na preparação, antes da janela de construção de 2h. O regras.md real nasce no repositório e continua sendo atualizado ao vivo. Se uma decisão mudar, o PDF pede que a mudança seja registrada na seção 9, sem reescrever a história.
>
> Data das decisões abaixo: 25/11/2026.
>
> **IDs:** RN e P são do PDF. Os nossos: H hipótese, D decisão, G lacuna que o PDF não nomeia (identificada por nós), Q pergunta ao time de produto, R risco.
>
> **Formato de cada registro:** ID, data, status, decisão em uma frase, por quê, alternativas descartadas, impacto.

---

## 1. Contexto e objetivo

**Produto fictício:** Chama (consulta e acionamento de entrega), para a WeFind, empresa fictícia de entregas last-mile.

**Problema:** hoje, quando uma loja parceira precisa falar com o entregador de um pedido, alguém liga no celular pessoal dele. Não há controle, não há histórico e o número do entregador fica exposto.

**Objetivo de negócio (PDF):** o Solicitante pede contato informando o código do pedido (só como referência), o Entregador é notificado da solicitação, e o Admin acompanha tudo o que foi disparado e o status de atendimento.

**Premissas**

- H06: o Solicitante é operador de loja parceira. A conta pertence à loja (empresa) e quem opera é uma pessoa, no balcão, em desktop.
- O Entregador usa um app (no protótipo, uma página web em formato de celular).
- O Admin é o coordenador de operação, em desktop.

**Métricas de sucesso hipotéticas** (sem metas definidas; as metas ficam para o time, ver Q10)

| Métrica | Como se calcula | Para que serve |
|---|---|---|
| Tempo até assumir | Momento de "Em andamento" menos o de "Enviada" | Agilidade do entregador |
| Tempo até atender | Momento de "Atendida" menos o de "Em andamento" | Resolução |
| Percentual de atendidas | Atendidas ÷ total de solicitações | Eficácia do canal |
| Percentual de canceladas | Canceladas ÷ total | Qualidade do processo |
| Ligações ao celular pessoal | Contagem antes e depois do Chama (precisa de linha de base) | Objetivo de negócio |
| SMS por solicitação | SMS ÷ solicitações (máximo 2 em fluxo normal) | Controle de custo (Q06) |
| Taxa de repetição | Avisos de repetição ÷ pedidos | Sinal de insistência do operador |

---

## 2. Regras de negócio e rastreabilidade (RN → tela → código → como testar)

A coluna "Código" é preenchida na construção.

| RN | Regra | Tela | Código | Como testar |
|---|---|---|---|---|
| RN01 | O código do pedido é só referência, sem validação | Formulário do Solicitante | a preencher | Digitar qualquer código: o envio funciona e nada é validado |
| RN02 | Sem lista intermediária; a notificação vai direto ao entregador | Formulário e confirmação | a preencher | Ao pedir contato, nenhuma tela pede para escolher o entregador |
| RN03 | O pedido cria um registro real no serviço mockado | Todas as visões | a preencher | Criar uma solicitação e ver a mesma aparecer no Entregador e no Admin |
| RN04 | Canal de notificação a escolher e justificar (sempre simulado) | Tela do Entregador | a preencher | Após o envio, o push simulado aparece para o entregador |
| RN05 | O Admin lista todos os contatos com status | Lista do Admin | a preencher | Criar três pedidos: os três aparecem com o status |
| RN06 | O Admin filtra, no mínimo por status | Filtros do Admin | a preencher | Filtrar por "Atendida" mostra só as atendidas |
| RN07 | Telefone do entregador e telefone do solicitante são campos diferentes | Entregador, Admin, Configurações | a preencher | O telefone do solicitante aparece na notificação; o do entregador só no Admin e nunca na tela do Solicitante; editar um não altera o outro |
| RN08 | Login opcional | Login simulado | a preencher | Entrar sem cadastro; o cadastro é só visual |
| RN09 | As visões dos três perfis não se misturam | Todas | a preencher | Cada perfil mostra só as suas telas; a barra de demo mostra um perfil por vez |

---

## 3. Pendências propositais (P01 a P04)

| ID | Data | Status | Decisão | Por quê | Alternativas descartadas | Impacto |
|---|---|---|---|---|---|---|
| P01 | 25/11/2026 | decidida | "Atendida" = o entregador marca que retornou o contato; o Admin só enxerga e filtra | Quem sabe se retornou é quem age; o PDF dá ao Admin o papel de ver e filtrar | Marcação manual pelo Admin; tempo decorrido (seria confirmação automática, fora de escopo) | Tela do Entregador; status da Solicitação. Detalhada pela D03 |
| P02 | 25/11/2026 | decidida | O Admin filtra por status, código do pedido e entregador (ampliada com solicitante, ver seção 9). O filtro de status usa os três valores reais; atalho "Pendentes" confirmado como H05 | Usa o vínculo da G1 e responde "esse pedido foi atendido?" e "quem não está retornando?" | Só status e código; incluir período (vira Q03) | Tela do Admin; modelo de dados |
| P03 | 25/11/2026 | decidida | O estado vazio do Entregador tem título, texto instrucional e a mensagem "Em breve suas solicitações irão aparecer aqui" | Evita tela morta e orienta quem avalia | Só mensagem curta; botão de simular dentro da tela do Entregador (misturaria perfis, RN09) | Tela do Entregador |
| P04 | 25/11/2026 | decidida | Canal do Entregador: push no app, simulado como notificação na tela do Entregador. Ao Solicitante: SMS simulado (D08) | Facilidade: aviso na tela. Custo: costuma ser baixo por mensagem no push (a conferir na documentação oficial, ver R06). Experiência: leva o entregador direto a assumir e concluir, e não usa o telefone dele | SMS ao entregador (custo e sem ação na mensagem); WhatsApp (complexidade e mistura canal pessoal e profissional) | Tela do Entregador; Q04 |

---

## 4. Hipóteses

| ID | Data | Status | Hipótese | Por quê | Alternativa | Impacto |
|---|---|---|---|---|---|---|
| H01 | 25/11/2026 | confirmada | O Solicitante vê o status da própria solicitação | Dá retorno ao operador e reduz insistência | Solicitante só envia | Tela do Solicitante |
| H02 | 25/11/2026 | confirmada | O Admin vê o telefone do solicitante além do do entregador | Necessária para ele ligar numa solicitação de cancelamento (D09) | Admin só vê o do entregador | Lista do Admin |
| H03 | 25/11/2026 | confirmada | O rótulo de cada status muda conforme o perfil | Cada ator entende o status no seu contexto. Textos exatos no Dia 3 | Mesmo rótulo para todos | Textos das telas |
| H04 | 25/11/2026 | proposta | No produto real, o vínculo pedido → entregador vem do itinerário montado pelo centro de distribuição, fora do Chama | Referência de mercado levantada pelo candidato, a conferir (R08) | O Chama decide o entregador | Narrativa; Q02 |
| H05 | 25/11/2026 | confirmada | O filtro de status usa os três valores reais, com atalho "Pendentes" (Enviada mais Em andamento) | Cumpre RN05 e RN06; é barato e o primeiro a ser cortado | Só atendida e não atendida | Filtro do Admin |
| H06 | 25/11/2026 | premissa | O Solicitante é operador de loja parceira, em desktop, no balcão | A conta é da loja (empresa) | Pessoa física | Telas do Solicitante |
| H07 | 25/11/2026 | proposta | Loggi e Lalamove como referências de mercado | A conferir em fontes oficiais antes de citar (R08) | Sem referências | Narrativa |

---

## 5. Decisões

| ID | Data | Status | Decisão | Por quê | Alternativas descartadas | Impacto |
|---|---|---|---|---|---|---|
| D00 | 25/11/2026 | decidida | Manter um único Mermaid vivo, atualizado a cada decisão | Vira o mapa do problema e das decisões | Vários diagramas soltos | Seção 7 |
| D01 | 25/11/2026 | decidida | Manter H01 e H02 como hipóteses | Cobre retorno ao operador e rastreabilidade | Cortar H01; H01 mínima | Telas do Solicitante e do Admin |
| D02 | 25/11/2026 | decidida | A extensão "o Admin corrige o status" só entra se sobrar tempo | Evita permissões extras no MVP | Entrar no MVP | Priorização |
| D03 | 25/11/2026 | decidida | Três status (Enviada, Em andamento, Atendida) visíveis aos três perfis; os passos de assumir e concluir são manuais pelo entregador. Com D09 entra o quarto, Cancelada | Dá retorno ao operador e gera métricas de tempo | Dois status; status do meio automático | Modelo de dados, telas, filtros |
| D04 | 25/11/2026 | decidida | Toda tela, em qualquer perfil, tem título e texto instrucional simples logo abaixo | Boas práticas de interface e clareza | Títulos sem apoio | Componente reutilizável; textos |
| D05 | 25/11/2026 | decidida | O Admin é o "coordenador de operação" do PDF; o centro de distribuição aparece só na narrativa (H04, Q02) | Fiel ao PDF e sem custo extra | Hipótese explícita de Admin por centro; entidade centro de distribuição (se aproxima de itinerário e rota) | G3; narrativa |
| D06 | 25/11/2026 | decidida | (G5) A mensagem é texto livre, obrigatória, com limite curto e contador | Dá contexto ao entregador | Opcional; mensagens prontas | Formulário |
| D07 | 25/11/2026 | decidida | MVP fiel ao PDF, com a loja identificada de forma simulada. Cadastro, login por CNPJ e solicitação de coleta (endereço, data, dimensões, veículo) ficam como visão do produto (Q05). A tela de login mostra o cadastro só como evidência visual | Cabe nas 2h e protege a RN08 | Tudo no MVP; entrada por CNPJ funcional | Telas do Solicitante |
| D08 | 25/11/2026 | decidida | SMS simulado ao solicitante em Em andamento, Atendida e cancelamento aceito. No máximo 2 por solicitação em fluxo normal (Atendida e Cancelada não acontecem juntas) | Dá retorno ao operador longe da tela. O custo é justificado por fórmula (SMS por solicitação × preço unitário, a conferir, R06) | SMS também em Enviada; sem SMS | Q06 |
| D09 | 25/11/2026 | decidida | Cancelamento: em Enviada o solicitante cancela direto; em Em andamento pede com justificativa (campo ou modal) e o Admin avalia (aceitar, ou ligar ao solicitante e manter); em Atendida não cancela; SMS quando aceito | Evita cancelar o que o entregador já assumiu sem avaliação | Cancelar sempre, inclusive depois de Atendida; sem cancelamento no MVP | Quarto status Cancelada; telas do Admin e do Entregador; Q07 |
| G1 | 25/11/2026 | decidida | O código do pedido aponta para um entregador por uma regra simples, sem validar nem consultar base | Respeita RN01 e RN02 e mantém "o entregador daquele pedido" | Um único entregador de demonstração; todos recebem e o primeiro assume | Dados de exemplo; regra de notificação; Q02 |
| G2 | 25/11/2026 | decidida | O telefone do solicitante é digitado a cada pedido | Campo próprio da solicitação, separado do do entregador (RN07) | Pré-preenchido por cadastro; fixo | Formulário |
| G3 | 25/11/2026 | decidida | O Admin edita nome e telefone do entregador | Prova que o telefone do entregador é um campo próprio (RN07) | Só leitura; ativar e desativar entregador | Tela de configurações |
| G4 | 25/11/2026 | decidida | Mecanismo de demonstração: barra de demo, claramente fora do produto, que mostra um perfil por vez; loja de exemplo com CNPJ fictício; entregador já cadastrado no app | Sem login real (RN08) e sem misturar visões (RN09) | Três endereços em abas separadas; login falso por lista | Demonstração; G9 |
| G6 | 25/11/2026 | decidida | Cada pedido tem código próprio; o sistema avisa de possível repetição (mesmas características) e o operador continua ou cancela | Controla sem bloquear | Bloquear sempre; permitir sempre | Formulário |
| G8 | 25/11/2026 | decidida | Solicitante e Admin em desktop; Entregador no app (no protótipo, página web em formato de celular) | Contexto de uso de cada perfil e escopo do MVP | Tudo desktop; tudo celular; app nativo | Layout das telas |
| G10 | 25/11/2026 | decidida | Um solicitante de exemplo (a loja), com atualização em tempo real da tela | Cabe nas 2h e deixa o caminho aberto | Vários solicitantes; só a última solicitação | Modelo de dados; G9 |
| G7 | 25/11/2026 | decidida | Dados de exemplo (quantos entregadores, nomes, telefones, regra do código) | Sem eles a demo fica vazia | | Fechada pela D17 (Dia 3, seção 10) |
| G9 | 25/11/2026 | decidida | Estado em memória por aba e como mostrar o tempo real | Decisão técnica principal (R04) | | Fechada pela D13 (Dia 3, seção 10) |

---

## 6. Priorização, cortes de escopo e riscos

### Priorização do MVP (impacto × esforço)

| Nível | Itens |
|---|---|
| Must (PDF obrigatório) | Três visões separadas (RN09). Pedir contato com código de referência (RN01 a RN03). Notificação ao Entregador, push simulado (RN04, P04). Admin com lista, status e filtro por status (RN05, RN06). Configurações do Admin, ao menos em leitura. Telefones em campos distintos (RN07). Três status (P01, D03). Estado vazio do Entregador (P03). Título e texto instrucional em toda tela (D04). regras.md ao vivo e docs/ia-log.md |
| Should (alto impacto, cabe nas 2h) | Filtros por código, entregador e solicitante (P02, G3). Edição de entregador nas configurações (G3). Status visível ao Solicitante (H01). Mensagem com limite e contador (D06). Aviso de repetição (G6). Cancelamento direto em Enviada (D09). Estados de carregando e erro |
| Could (ordem de corte: o primeiro da lista sai primeiro) | 1) Atalho "Pendentes" (H05). 2) Login simulado com cadastro visual (D07). 3) SMS simulado (D08). 4) Pedido de cancelamento com avaliação do Admin (D09, para solicitações Em andamento) |
| Won't (por enunciado do PDF) | Banco real, persistência entre sessões, envio real de notificação, confirmação automática, histórico e rating, mapa, rota e rastreamento |
| Visão do produto, fora do MVP | Cadastro real, login por CNPJ, solicitação de coleta com dimensões e veículo, região e itinerário, SMS real |

### Cortes de escopo conscientes

- App nativo fora do MVP; o "app do Entregador" é uma página web em formato de celular.
- Responsividade do Solicitante e do Admin para celular fora do MVP.
- Filtro por período fora do MVP (Q03), porque os dados vivem só na sessão.
- Cancelada não é histórico: não há lista de pedidos antigos.

### Riscos

| ID | Risco | O que fazer |
|---|---|---|
| R01 | Prazo final e data do convite não confirmados | Confirmar com a recrutadora |
| R02 | Como o avaliador vai abrir o protótipo online (localhost não serve) | Validado em 30/11/2026: upload direto da pasta `dist` (`VITE_BASE_URL="/"`) publicado em `https://testechama.artur-aos90.workers.dev`; página inicial carregou sem erros no console (F12). |
| R03 | Tempo de 2h apertado | Seguir a ordem de corte acima |
| R04 | O tempo real entre perfis depende do estado em memória (G9) | Resolvido pela D13 (app único com barra de demo) |
| R05 | O avaliador esperar o MVP do PDF e ver o roadmap misturado | Narrativa clara: MVP agora, visão depois |
| R06 | Custos de SMS e de outros canais não verificados | Conferir preços na documentação oficial antes de citar números |
| R07 | Cota gratuita do Copilot em uso longo; o erro 400 do chat pode voltar | Reserva: Antigravity |
| R08 | Exemplos de Loggi, Lalamove e marketplaces não verificados | Conferir em fontes oficiais antes de citar |
| R14 | `npx tsc --noEmit` falha por import ausente `#/xprints.json` em `src/scripts/pages/PreviewPage/routes.ts`, fora do escopo proibido | Manter o arquivo intacto; registrar a limitação e não ampliar o escopo |

---

## 7. Modelo de dados e fluxos

### O que as decisões já exigem do modelo de dados

Este é só o que já foi decidido. Os nomes dos campos e a estrutura definitiva ficam para o Dia 3.

| Entidade | O que as decisões exigem |
|---|---|
| Loja (solicitante) | Nome e CNPJ fictício (D07, G4, G10) |
| Entregador | Nome e telefone interno, visível só no Admin e editável (RN07, G3) |
| Solicitação | Código do pedido (só referência), mensagem, telefone do solicitante (campo separado), loja, entregador escolhido pela regra do código (G1), status e o momento de cada mudança (D03, métricas), motivo do cancelamento quando houver (D09) |
| Notificação simulada | Tipo (push ou SMS), destinatário e momento (RN04, D08) |

### Fluxo v0.2

```mermaid
flowchart TD
  subgraph SOL["Solicitante (desktop)"]
    S1["Login simulado · D07 cadastro só visual"]
    S2["Formulário · RN01 G2 G5"]
    S3["Aviso de repetição · G6"]
    S4["Pedir contato"]
    S5["Ver status e SMS · H01 D08"]
    S6["Cancelar se Enviada · D09"]
    S7["Pedir cancelamento se Em andamento · D09"]
  end

  subgraph SIS["Serviço mockado em memória"]
    Y1["Cria registro Enviada · RN03"]
    Y2["Regra do código escolhe entregador · G1"]
    Y3["Push simulado · RN04 P04"]
    Y4["SMS simulado · D08"]
  end

  subgraph ENT["Entregador (app)"]
    E0["Sem solicitações · P03"]
    E1["Vê a solicitação · RN07"]
    E2["Assumir · vira Em andamento"]
    E3["Concluir · vira Atendida · P01"]
  end

  subgraph ADM["Admin (desktop)"]
    A1["Lista tudo · RN05 H02"]
    A2["Filtros · RN06 P02"]
    A3["Telefone do entregador · RN07"]
    A4["Configurações · G3"]
    A5["Avalia cancelamento · D09"]
  end

  subgraph TRA["Vale para todas as visões"]
    T1["Barra de demo · G4"]
    T2["Estado por aba · G9 Dia 3"]
    T3["Dados de exemplo · G7 Dia 3"]
  end

  S1 --> S2 --> S3 --> S4 --> Y1
  Y1 --> Y2 --> Y3 --> E1
  Y3 --> Y4
  E0 -->|chega solicitação| E1
  E1 --> E2 --> E3
  E2 -.->|dispara| Y4
  E3 -.->|dispara| Y4
  Y1 -.->|alimenta| S5
  Y1 -.->|alimenta| A1
  S5 --> S6
  S5 --> S7
  S7 -.->|pedido| A5
  A1 --> A2
  A1 --> A3
  A1 --> A4

  classDef definido fill:#E6F1FB,stroke:#185FA5,color:#0C447C
  classDef aberto fill:#FAEEDA,stroke:#854F0B,color:#633806
  classDef hip fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A,stroke-dasharray:4 3

  class S1,S2,S3,S6,S7,Y1,Y2,Y3,Y4,E0,E1,E2,E3,A1,A2,A3,A4,A5,T1 definido
  class T2,T3 aberto
  class S4,S5 hip
```

Legenda: azul é definido ou decidido; amarelo é em aberto (Dia 3); cinza tracejado é hipótese. Linha cheia é o caminho do pedido; linha pontilhada é "o mesmo registro alimenta outra visão" (RN03).

### Jornada por fase

| Fase | Solicitante | Entregador | Admin |
|---|---|---|---|
| Entrar | Login simulado, cadastro só visível | Já está no app | Entra pela barra de demo |
| Pedir contato | Preenche código, mensagem e telefone, e vê o aviso se for repetido | Nada ainda | Vê a nova linha (Enviada) |
| Receber e assumir | Recebe um SMS simulado quando o pedido é assumido | Recebe o push, vê código, mensagem e telefone do solicitante, e toca "Assumir" | Vê "Em andamento" |
| Concluir | Vê "Atendida" e recebe SMS simulado | Retorna o contato fora do sistema e toca "Concluir" | Vê "Atendida" |
| Acompanhar | Status em tempo real | Lista de solicitações | Filtra por status, código, entregador e solicitante, e edita entregadores |
| Cancelar | Em Enviada, cancela direto. Em Em andamento, pede com justificativa | Vê o cancelamento | Avalia: aceita, ou liga e mantém |

### Service blueprint simplificado

| Fase | Evidência (tela) | Linha de frente | Bastidores | Sistema (mockado) |
|---|---|---|---|---|
| Entrar | Tela de login | Operador escolhe a loja | Nenhum | Loja de exemplo com CNPJ fictício |
| Pedir contato | Formulário e aviso de repetição | Operador preenche e envia | Nenhum | Cria o registro Enviada, escolhe o entregador pela regra do código, dispara o push simulado |
| Assumir | Tela do Entregador | Entregador toca "Assumir" | Nenhum | Status Em andamento, SMS simulado |
| Concluir | Botão "Concluir" | Entregador retorna o contato e conclui | Nenhum | Status Atendida, SMS simulado |
| Acompanhar | Lista e filtros do Admin | Nenhuma | Coordenador monitora e edita entregadores | O mesmo registro alimenta as três visões |
| Cancelar | Modal de justificativa | Operador pede o cancelamento | Admin avalia e pode ligar | Cancelada, SMS e aviso ao Entregador |

### Estados por tela

O texto instrucional abaixo do título vale em todas (D04). O "carregando" e o "erro" são simulados com um pequeno atraso.

| Tela | Vazio | Carregando | Erro | Sucesso |
|---|---|---|---|---|
| Formulário | Campos com texto de apoio | Botão "Enviando…" | Campo obrigatório ou limite da mensagem | Confirmação com status Enviada |
| Status do Solicitante | "Você ainda não fez solicitações" | Esqueleto | "Não foi possível atualizar", com tentar de novo | Status atual com texto do perfil (H03) |
| Entregador | "Em breve suas solicitações irão aparecer aqui" (P03) | Esqueleto | "Não foi possível carregar" | Aviso após assumir ou concluir |
| Admin | "Nenhuma solicitação ainda"; com filtro, "Nenhum resultado" e limpar filtros | Esqueleto | "Não foi possível carregar" | Linhas na lista |
| Configurações | Nunca vazia, vem dos dados de exemplo | Nenhum | Telefone em formato inválido | "Salvo" |

---

## 8. Perguntas para o time de produto

| ID | Pergunta |
|---|---|
| Q01 | Se o entregador marcar "Concluir" por engano, quem corrige e como? (o MVP não permite correção; ver D02) |
| Q02 | No produto real, como se identifica o entregador de um pedido: integração com a base de pedidos, itinerário do centro de distribuição, ou grupo por região com o primeiro que assumir? |
| Q03 | A operação precisa filtrar por período (hoje, últimas 24h)? |
| Q04 | Todo entregador tem o app instalado e as notificações ligadas? Existe plano B por SMS? |
| Q05 | Como entram no produto real o cadastro por perfil, o login por CNPJ e a solicitação de coleta com dimensões e tipo de veículo? |
| Q06 | Qual o custo real do SMS e o seu retorno na operação? |
| Q07 | O que o Admin faz depois de ligar ao solicitante numa solicitação de cancelamento? |
| Q08 | O telefone do solicitante é da loja ou pessoal do operador? Se for pessoal, a exposição de número muda de lado |
| Q09 | Há requisitos de privacidade (LGPD) sobre guardar telefones? A confirmar com quem entende |
| Q10 | Existe um tempo aceitável até o entregador assumir (SLA)? Define as metas das métricas |
| Q14 | Respondida em 30/11/2026: relações aninhadas e campos nullable. Como representar os tipos de perfil: projeções com relações aninhadas ou campos achatados; e campos sem valor (`aceitaEm`, `atendidaEm`, `canceladaEm`, `pedidoCancelamento`) como opcionais ou nullable? |
| Q15 | Respondida em 30/11/2026 (D30): usar os dados sugeridos. Confirmar os dados exatos das três solicitações iniciais e o endereço fictício da Loja Aurora, respeitando a regra de nenhuma solicitação para Rafael. |
| Q16 | Respondida em 30/11/2026 (D31): usar 409. Qual `statusCode` usar no envelope para uma transição de status inválida: 400 (requisição inválida) ou 409 (conflito com o estado atual)? |
| Q17 | Respondida em 30/11/2026 (D32): setter booleano e erro desligado no reinício. Como expor e reiniciar o interruptor de erro: setter booleano (`definirErroSimulado`) e desligar ao reiniciar a demonstração, ou operação de alternância que mantém seu estado no reinício? |
| Q18 | Respondida em 30/11/2026 (D33): formato estrito `(DD) 9XXXX-XXXX`. Qual formato de telefone validar: estritamente `(DD) 9XXXX-XXXX`, igual aos exemplos, ou aceitar números de 10/11 dígitos com pontuação opcional? |
| Q19 | Respondida em 30/11/2026 (D34): aguardar avaliação. Se houver pedido de cancelamento pendente, o Entregador pode concluir antes da decisão do Admin, ou deve aguardar a avaliação? |
| Q20 | Respondida em 30/11/2026 (D35): 400 para dados inválidos e 404 para ID inexistente. Qual `statusCode` usar para dados inválidos e identificadores inexistentes: 400/404 respectivamente, ou 400 para ambos? |
| Q21 | Respondida em 30/11/2026 (D36): usar `QueryKeys` PascalCase. Para o objeto de chaves de query, seguir `QUERY_KEYS` do INTEGRATION ou `QueryKeys` PascalCase do GLOBAL/CHAMA? |

---

## 9. Registro de mudanças

| Data | Mudança | Motivo | Impacto |
|---|---|---|---|
| 25/11/2026 | P02 ampliada com filtro por solicitante (G3) | O Admin precisa ver por loja | A Solicitação precisa guardar o solicitante |
| 25/11/2026 | D03 detalha a P01 sem reescrevê-la: entra o passo "Em andamento" | Retorno ao operador | Quarto status Cancelada com a D09 |
| 25/11/2026 | G8 (plataforma por perfil) decidida depois de ficar em aberto | Contexto de uso de cada perfil | Layout das telas |
| 26/11/2026 | G7 e G9 fechadas (D17 e D13); R04 resolvido | Dia 3: dados de exemplo e arquitetura em memória | Seções 5 e 6 |
| 26/11/2026 | Decisão 11 do plano revista: publicação passa a ser obrigatória (D24) | O PDF pede que o avaliador use o protótipo por até 15 min | R02 sobe; teste antes da construção |
| 26/11/2026 | Zustand descartado em favor do React Query (D12); React Router descartado em favor do TanStack Router do template | Inspeção do template e padrões do `.ai` | Stack |
| 26/11/2026 | D23: o Solicitante vê o nome do entregador (antes, só o status, H01) | Decisão do Artur | Tela do Solicitante |
| 27/11/2026 | H08 confirmada com escopo só do Entregador (o Admin não vê o endereço da loja) | Decisão do Artur | Modelo, matriz de acesso e telas |
| 30/11/2026 | Teste de publicação do Bloco 0.B concluído na Cloudflare (`https://testechama.artur-aos90.workers.dev`) | Validar acesso online e build `VITE_BASE_URL="/"` antes da janela de 2h | R02 validado e R11 parcialmente validado (falta testar rota interna como `/admin` após criar telas) |
| 30/11/2026 | D24 deixa de valer: a apresentação será pela tela compartilhada do candidato, confirmado pela recrutadora (Q11 respondida). Publicação vira opcional; o README ensina a rodar local | Reduz risco e tempo; o avaliador acompanha pela tela do candidato | R02 e R11 encerrados; plano B local vira o principal; o roteiro do avaliador prevê ele ditando os cliques |
| 30/11/2026 | Construção sem limite rígido de 2h, por decisão do Artur. Os marcos passam a ser ordem de entrega, não horário | Priorizar uma entrega funcional e bem documentada | Commit por marco e ordem de corte mantidos. Se o PDF e o combinado divergirem, vale o PDF |
| 09/12/2026 | D52: a barra de demonstração usa superfície branca/neutra, controles de alto contraste e estados desabilitados explicitamente acinzentados | Melhorar legibilidade imediata sem alterar regras ou dados da demonstração | Apenas `DemoLayout`; navegação, seletor, erro simulado e reinício preservam seus comportamentos |
| 09/12/2026 | D53: no Solicitante, o logo Chama fica em faixa própria centralizada e menor acima de um cabeçalho neutro cinza claro para destacar a página | Separar identificação visual das instruções e melhorar hierarquia sem alterar dados ou ações | Alterações apenas no cabeçalho e no estilo do logo do Solicitante |
| 09/12/2026 | D54: o fundo principal do Solicitante usa cinza claro suave, o logo usa branco e o cabeçalho fica sem fundo; a barra de demonstração usa versão dark com bordas, textos e controles de alto contraste | Separar a área da página da faixa de demonstração mantendo leitura clara em ambos os temas visuais | Somente estilos das áreas solicitadas; lógica e componentes existentes permanecem intactos |
| 09/12/2026 | D55: a faixa branca do logo do Solicitante ocupa toda a largura da viewport e começa sem espaço após a barra de demonstração | Dar continuidade visual entre a barra de ambiente e a marca, sem limitar a faixa à largura do conteúdo | Estilos responsivos locais; logo permanece centralizado e conteúdo abaixo mantém seu espaçamento |
| 09/12/2026 | D56: renderizar a faixa do logo do Solicitante diretamente no layout da demonstração, fora do container de largura máxima da página | Garantir largura real de viewport sem causar rolagem horizontal e encostar a faixa ao header do ambiente | Faixa condicional só na rota `/solicitante`; conteúdo e logos dos demais perfis permanecem independentes |
| 09/12/2026 | D57: alinhar os logos de Solicitante e Admin à esquerda na faixa branca e exibir à direita uma identificação visual em formato de pílula, com saudação e ícone de perfil, sem ação | Reaproveitar o cabeçalho full-width como identificação da sessão; deixar claro visualmente o perfil atual sem sugerir navegação funcional | `/solicitante`: "Olá, Loja Aurora"; `/admin`: "Olá, Adm!"; a rota `/entregador` não recebe essa faixa |
| 09/12/2026 | D58: aplicar o fundo cinza claro e a hierarquia de cabeçalho do Solicitante ao Admin; no Entregador, manter somente o logo numa faixa branca e usar fundo cinza claro dentro do celular | Harmonizar as áreas de operação sem alterar navegação, dados ou conteúdo; manter o tratamento do Entregador contido na moldura do aparelho | Admin recebe fundo e tipografia neutra; tela e moldura interna do Entregador recebem cinza claro, com faixa branca somente no logo |
| 09/12/2026 | D59: clarear o seletor de Entregador na barra dark para cinza quase branco, com texto, placeholder e ícone explicitamente escuros | O estilo muted do componente Select reduzia a legibilidade do placeholder e do ícone sobre o fundo escuro | Apenas o estilo do seletor e de seu ícone; o funcionamento e as opções não mudam |
| 30/11/2026 | Q14 pendente; decisão: aguardar confirmação. Alternativas: projeções aninhadas ou achatadas; datas e pedido de cancelamento opcionais ou nullable | O modelo do CHAMA define campos e permissões, mas não a forma das projeções nem a representação TypeScript para campos ainda sem valor | A definição dos tipos por perfil aguarda confirmação |
| 30/11/2026 | Q14 respondida (D29): relações aninhadas e campos nullable | Escolha confirmada pelo Artur; preserva a estrutura das entidades e representa explicitamente estados ainda não ocorridos | Projeções por perfil definidas em `src/domain/models/` |
| 30/11/2026 | Q15 pendente; decisão: aguardar confirmação. Alternativas: usar os dados sugeridos pela IA ou fornecer dados e endereço específicos | O CHAMA define quantidade, status variados e entregador sem pedidos, mas não identifica as três solicitações nem o endereço | Dados iniciais do serviço aguardam confirmação |
| 30/11/2026 | Q16 pendente; decisão: aguardar confirmação. Alternativas: 400 ou 409 para transição inválida | O CHAMA exige envelope e recusa transições inválidas, mas não define o statusCode para esse erro de domínio | Contrato e teste da transição inválida aguardam confirmação |
| 30/11/2026 | Q17 pendente; decisão: aguardar confirmação. Alternativas: setter booleano que desliga no reinício ou operação de alternância que preserva o estado | O CHAMA exige interruptor de erro e reinício dos dados, mas não define a API nem a interação entre eles | Controle do erro simulado aguardará confirmação |
| 30/11/2026 | Q15 respondida (D30): usar os três pedidos e o endereço fictício sugeridos | Confirmação do Artur; códigos 4, 7 e 9 direcionam para Camila/Diego, sem pedido para Rafael | Dados iniciais definidos |
| 30/11/2026 | Q16 respondida (D31): usar 409 em transição inválida | Confirmação do Artur; conflito com o status atual | Teste e respostas de erro usam 409 |
| 30/11/2026 | Q17 respondida (D32): setter booleano e reinício desliga o interruptor | Confirmação do Artur; controle idempotente e reset previsível | A barra de demo poderá definir e limpar o erro simulado |
| 30/11/2026 | Q18 pendente; decisão: aguardar confirmação. Alternativas: formato estrito do exemplo ou aceitar dígitos com formatação opcional | O CHAMA exige validar telefone, mas não define formato ou normalização | Validação de telefone aguarda confirmação |
| 30/11/2026 | Q19 pendente; decisão: aguardar confirmação. Alternativas: permitir concluir com cancelamento pendente ou bloquear até decisão do Admin | O fluxo não define como resolver a concorrência entre conclusão e pedido de cancelamento pendente | Transições e teste aguardam confirmação |
| 30/11/2026 | Q18 respondida (D33): validar `(DD) 9XXXX-XXXX` estritamente | Confirmação do Artur; coincide com o formato dos exemplos | Validação de telefones definida |
| 30/11/2026 | Q19 respondida (D34): bloquear conclusão enquanto aguarda o Admin | Confirmação do Artur; evita encerrar uma solicitação antes da avaliação do cancelamento | Transições e fila do Entregador definidas |
| 30/11/2026 | Q20 pendente; decisão: aguardar confirmação. Alternativas: 400 para dados inválidos e 404 para IDs inexistentes, ou 400 para ambos | O CHAMA define o envelope e o 500 de erro simulado, mas não os status para erros de validação ou recurso ausente | Contrato e testes dos erros aguardam confirmação |
| 30/11/2026 | Q20 respondida (D35): 400 para dados inválidos e 404 para ID inexistente | Confirmação do Artur; distingue falha de entrada de recurso ausente | Códigos de erro de domínio definidos |
| 30/11/2026 | Q21 pendente; decisão: aguardar confirmação. Alternativas: nome `QUERY_KEYS` do INTEGRATION ou nome `QueryKeys` PascalCase do GLOBAL/CHAMA | Os arquivos divergem na convenção de nome do objeto de constantes de query | Nome da constante central de chaves aguardará confirmação |
| 30/11/2026 | Q21 respondida (D36): usar `QueryKeys` PascalCase | Confirmação do Artur; segue o GLOBAL/CHAMA | Objeto de chaves terá nome PascalCase |
| 30/11/2026 | R14 registrada, status pendente: manter sem alteração o erro preexistente `#/xprints.json` em `src/scripts/pages/PreviewPage/routes.ts`; decisão conforme o escopo explícito. Alternativas descartadas: alterar `src/scripts`, `src/routes/xprints` ou `src/routeTree.gen.ts`; por quê: são caminhos proibidos e o erro é independente dos hooks | `npx tsc --noEmit` permanece bloqueado somente por esse erro; Biome direcionado passa e os 5 testes passam | Validação geral de TypeScript continua pendente sem mudanças em caminhos proibidos |
| 30/11/2026 | D37 registrada: identificar os controles da demonstração em uma faixa visual separada e marcada como fora do produto; status decidida conforme o pedido atual. Alternativa descartada: misturar os controles à interface do produto. Por quê: tornar explícito que a barra é apenas de demonstração | Implementar em layout pathless compartilhado somente pelas três rotas do Chama | As páginas de perfil ficam visualmente separadas da moldura de demonstração |
| 30/11/2026 | R15 registrada, status pendente: manter `src/routeTree.gen.ts` intacto; decisão conforme a restrição explícita. Por quê: TanStack Router o gera a partir dos novos arquivos de rota. Alternativa descartada: executar geração/build agora, pois poderia alterar o arquivo proibido | A tipagem e o registro efetivo das novas rotas dependem da geração automática; não validados neste passo | Confirmar as rotas quando o plugin gerar a árvore, sem edição manual do arquivo gerado |
| 30/11/2026 | Q22 pendente; decisão: aguardar confirmação. Opções: consultar a duplicidade ao sair do campo de código, ao enviar o formulário ou enquanto digita. Por quê: o CHAMA define o alerta e a duplicidade, mas não o momento da consulta | Evitar escolher sem confirmação; digitar pode gerar várias chamadas, enquanto blur ou envio verificam sob demanda | O gatilho do aviso e o fluxo de confirmação do pedido aguardam resposta |
| 30/11/2026 | Q22 respondida (D38): consultar a duplicidade ao sair do campo de código | Confirmação do Artur; oferece aviso antes do envio sem disparar uma consulta por tecla | Consulta acionada no `onBlur`; confirmação do envio fica no alerta |
| 30/11/2026 | P6 implementada: formulário React Hook Form/Zod, lista com estados, rótulos do Solicitante, aviso de repetição e cancelamento confirmado | Seguir a seção 6 do CHAMA e a confirmação D38 | Biome passou nos 5 arquivos; `npx tsc --noEmit` aponta tipos de rota por `routeTree.gen.ts` desatualizado e o erro preexistente de `#/xprints.json` em `src/scripts` |
| 30/11/2026 | R15 atualizado: a verificação de tipos confirmou que `FileRoutesByPath` ainda só conhece `/`; manter a árvore gerada intacta, conforme pedido. Alternativa descartada: executar geração que altere `src/routeTree.gen.ts` | As chamadas `createFileRoute` e os `Link` novos não podem ser verificados até o plugin regenerar a árvore | Validação TypeScript completa permanece pendente; a página e os hooks passaram no Biome |
| 30/11/2026 | Q23 pendente; aguardar confirmação: no fluxo de assumir, preencher telefone do entregador, validar no formato D33 e salvar no cadastro via `atualizarEntregador` antes de assumir, ou exigir e validar o telefone sem persistir. Recomendação: salvar quando alterado, pois o telefone pertence ao perfil do entregador | O CHAMA define o cadastro e a validação do telefone, mas não diz se o número informado ao assumir altera o cadastro | A escolha define se a ação também modifica o telefone que o Admin vê e que será usado nas próximas operações |
| 30/11/2026 | Q23 respondida (D39): pré-preencher o telefone cadastrado, permitir edição, validar no formato D33 e salvar via `atualizarEntregador` antes de assumir | Confirmação do Artur; mantém o telefone digitado coerente com o perfil do próprio entregador | O telefone atualizado também fica visível ao Admin e será usado nas próximas operações |
| 30/11/2026 | D40: em `/entregador`, não exibir `enderecoLoja`, conforme o pedido atual, embora H08 e o CHAMA permitam mostrá-lo ao Entregador | Instrução explícita do Artur para esta tela | Contexto de endereço fica oculto nesta interface |
| 30/11/2026 | D41: permitir que o Entregador peça cancelamento de solicitação em andamento, com justificativa, conforme o pedido atual, embora o fluxo original do CHAMA atribua a solicitação ao Solicitante | Instrução explícita do Artur para `/entregador` | A ação reutiliza `pedirCancelamento`; o pedido fica pendente de avaliação do Admin |
| 30/11/2026 | D42: usar os rótulos pedidos para o Entregador: Disponível, Em atendimento, Concluída, Cancelamento pedido e Cancelada | Instrução explícita do Artur; "Cancelamento pedido" representa solicitação em andamento com pedido pendente | Rótulos de exibição por perfil; os status técnicos não mudam |
| 30/11/2026 | P7 implementada: `/entregador` com moldura de 390 px, avisos push, lista/estados, telefone do Solicitante após assumir, confirmação de conclusão e pedido de cancelamento com justificativa; telefone do entregador mascarado, validado e salvo quando alterado | Seguir o pedido do Artur, D39-D42 e os componentes/hook existentes | Biome passou em 10 arquivos; `npx tsc --noEmit` segue bloqueado por 5 erros das rotas não registradas na árvore gerada e o erro preexistente `#/xprints.json` em `src/scripts` |
| 30/11/2026 | Q24 pendente; aguardar confirmação. Opções: limitar Admin ao fluxo do CHAMA (aceitar/manter cancelamento pendente); também permitir concluir em andamento; ou permitir concluir e cancelar solicitações enviadas diretamente. Recomendação: seguir o CHAMA | As transições do CHAMA reservam cancelamento direto ao Solicitante, conclusão ao Entregador e ao Admin apenas a decisão do cancelamento pendente, enquanto o pedido atual pede ações administrativas adicionais | A escolha altera permissões, ações visíveis e possivelmente o contrato do serviço |
| 30/11/2026 | Q25 pendente; aguardar confirmação. Opções: administrar os três entregadores existentes (listar/editar nome e telefone) conforme o CHAMA, ou também cadastrar novos entregadores. Recomendação: manter apenas lista/edição | O CHAMA descreve tabela e edição; o serviço atual não tem operação de criação e a formulação "gestão/cadastro" pode indicar esse novo escopo | Cadastro novo exigiria alterar serviço, memória, hook e regras de ID/reset |
| 30/11/2026 | Q24 respondida (D43): seguir estritamente as transições e permissões do CHAMA; Admin só aceita ou mantém cancelamento pendente | Confirmação do Artur; não ampliar papéis definidos no fluxo | Sem cancelamento direto de `enviada` nem conclusão pelo Admin |
| 30/11/2026 | Q25 respondida (D44): a aba Entregadores lista e edita os registros existentes; não cadastra novos | Confirmação do Artur; corresponde à tela e às operações disponíveis no CHAMA | Sem alteração do serviço mockado ou do modelo para criação |
| 30/11/2026 | P8 implementada: `/admin` com métricas, filtros, busca, lista mais recente primeiro, painel de detalhe com telefones separados, linha do tempo e notificações; decisões de cancelamento restritas ao CHAMA (D43); aba de entregadores permite editar registros existentes (D44) e confirma a atualização com "Salvo" | Implementar a seção 8 do CHAMA sem ampliar as permissões confirmadas | Biome passou nos 11 arquivos; `npm run test` passou (5/5); `npx tsc --noEmit` aponta somente o erro preexistente `#/xprints.json` em `src/scripts/pages/PreviewPage/routes.ts` |
| 01/12/2026 | D45: o fluxo de Solicitante muda de pedido de contato para solicitação de entrega; coleta é fixa, destino único, veículo e modalidade são obrigatórios, preços são fixos, pagamento aparece como cadastrado, e o serviço gera o código | Manter os dados da entrega no modelo compartilhado para que Solicitante, Entregador e Admin leiam a mesma solicitação; o código só aparece no registro criado | Formulário, validação, modelo, serviço mockado, cartões e detalhe do Admin atualizados; removidos campo e consulta de duplicidade |
| 01/12/2026 | D46: a demonstração inicia sem solicitações nem notificações de exemplo; solicitações do Solicitante são ordenadas da mais recente para a mais antiga | Atender ao pedido de não exibir histórico inicial e destacar primeiro o pedido recém-criado | Estado inicial em memória e teste do serviço atualizados; lista vazia fica disponível nos três perfis |
| 01/12/2026 | D47: o telefone do Solicitante aceita entrada em dígitos, recebe máscara durante a digitação e continua validado no formato móvel `(DD) 9XXXX-XXXX` | Eliminar a necessidade de digitar pontuação sem mudar a validação de telefone já acordada em D33 | Máscara no formulário e validação no schema/serviço |
| 01/12/2026 | D48: usar os três logos fornecidos, centralizados no topo de cada perfil; modais do Entregador são portados para dentro do quadro do aparelho | Reutilizar um componente de logo e limitar visualmente os diálogos ao dispositivo de 390 px | Ativos em `public/images`; `DialogContent` e `AlertDialogContent` passam a aceitar o container de portal |
| 01/12/2026 | P10: refinar Solicitante, Entregador e Admin; restaurar mensagem, selecionar pagamento e explicitar cancelamentos pendentes; registrar Q26-Q28 | Ajustes explícitos do Artur; as três perguntas tratam de política operacional real ainda não coberta por Q05-Q09 nem decidida por D08/D09 | Atualizados contrato/modelo, formulário, badges e rolagem; Biome passou em 19 arquivos e testes do serviço em 7/7; TypeScript segue bloqueado somente pelo alias preexistente `#/xprints.json` em `src/scripts/pages/PreviewPage/routes.ts` |

---

## 10. Dia 3: modelo de dados, fluxo técnico e arquitetura (v0.3)

> Data das decisões abaixo: 26/11/2026. Esta seção complementa as seções 4 a 9. Onde houver diferença, vale a mais recente, e a mudança está no registro da seção 9.

### 10.1 Modelo de dados v1 (nomes em português, D10)

| Entidade | Campo | Tipo | Observação |
|---|---|---|---|
| **Solicitacao** | `id` | texto | gerado pelo serviço |
| | `codigoPedido` | texto | RN01: só referência, sem validação |
| | `mensagem` | texto | obrigatória, até 200 caracteres (G5, D18) |
| | `telefoneSolicitante` | texto | digitado a cada pedido (G2); aparece na notificação; RN07 |
| | `solicitanteId` | texto | loja de exemplo |
| | `entregadorId` | texto | definido pela regra do código (G1, D17) |
| | `status` | enum | `enviada`, `em_andamento`, `atendida`, `cancelada` |
| | `criadaEm`, `aceitaEm`, `atendidaEm`, `canceladaEm` | data/hora ou vazio | um carimbo por mudança; base das métricas |
| | `pedidoCancelamento` | objeto ou vazio | `justificativa`, `solicitadoEm`, `resultado` (`pendente`, `aceito`, `mantido`) |
| | `duplicidadeIgnorada` | booleano | o solicitante viu o aviso (G6) e seguiu |
| **Solicitante** (loja) | `id`, `nome`, `loja` | texto | operador de exemplo |
| | `enderecoLoja` | texto | **H08 (confirmada)**: vem do cadastro da loja, não é digitado; aparece só ao Entregador |
| **Entregador** | `id`, `nome` | texto | |
| | `telefoneEntregador` | texto | dado interno; o Admin edita (G3); RN07 |
| **Notificacao** | `id`, `solicitacaoId`, `canal`, `destinatario`, `texto`, `enviadaEm` | | `canal` = `push` ou `sms` (D08, D20) |

**Modelo atual da solicitação de entrega (D45, D49 e D50):** além dos dados comuns, `Solicitacao` guarda `mensagem` (obrigatória, até 200 caracteres), `enderecoEntrega`, `tipoVeiculo`, `modalidadeEntrega`, `valorEntrega` e `formaPagamento` (`Cartão cadastrado` ou `Pix`). O serviço gera `codigoPedido`; os valores de demonstração são fixos, enquanto o motor e a política real de preços aguardam Q27.

```mermaid
erDiagram
    SOLICITANTE ||--o{ SOLICITACAO : "cria"
    ENTREGADOR ||--o{ SOLICITACAO : "recebe (regra do codigo)"
    SOLICITACAO ||--o{ NOTIFICACAO : "gera (push e SMS)"
    SOLICITANTE {
        string id
        string nome
        string loja
        string enderecoLoja
    }
    ENTREGADOR {
        string id
        string nome
        string telefoneEntregador
    }
    SOLICITACAO {
        string id
        string codigoPedido
        string mensagem
        string telefoneSolicitante
        string status
        datetime criadaEm
        datetime aceitaEm
        datetime atendidaEm
        datetime canceladaEm
        object pedidoCancelamento
        boolean duplicidadeIgnorada
    }
    NOTIFICACAO {
        string id
        string canal
        string destinatario
        string texto
        datetime enviadaEm
    }
```

### 10.2 Quem vê cada campo (RN07 e RN09)

| Campo | Solicitante | Entregador | Admin |
|---|---|---|---|
| `telefoneSolicitante` | vê o seu | **vê** | vê |
| `telefoneEntregador` | **nunca** | vê o seu | **vê e edita** |
| nome do entregador | vê (D23) | vê o seu | vê |
| `enderecoLoja` (H08) | não precisa | **vê** | **não vê** |
| `codigoPedido`, `mensagem`, `status` | os seus | os seus | todos |
| `pedidoCancelamento` | cria | vê | **avalia** |

O serviço devolve a cada perfil um tipo diferente. O Solicitante nunca recebe `telefoneEntregador`. Esconder na tela não basta.

### 10.3 Estados e transições

```mermaid
stateDiagram-v2
    [*] --> enviada: Solicitante pede contato (RN03)
    enviada --> em_andamento: Entregador assume (D03)
    enviada --> cancelada: Solicitante cancela direto (D09)
    em_andamento --> atendida: Entregador conclui, com confirmação (P01, D22)
    em_andamento --> cancelada: Admin aceita pedido de cancelamento (D09)
    atendida --> [*]
    cancelada --> [*]
```

| De | Para | Quem pode | Dispara |
|---|---|---|---|
| (nada) | `enviada` | Solicitante | push simulado ao Entregador |
| `enviada` | `em_andamento` | Entregador | SMS simulado ao Solicitante |
| `enviada` | `cancelada` | Solicitante | nada (some da fila do Entregador) |
| `em_andamento` | `atendida` | Entregador | SMS simulado ao Solicitante |
| `em_andamento` | `cancelada` | Admin, ao aceitar o pedido de cancelamento | SMS ao Solicitante e aviso ao Entregador |
| `em_andamento` | `em_andamento` | Admin, ao "ligar e manter" | `resultado` vira `mantido` (D21); o Solicitante não pede de novo |
| `atendida`, `cancelada` | qualquer | ninguém | |

No máximo 2 SMS por solicitação (D08).

### 10.4 Fluxo ponta a ponta

```mermaid
sequenceDiagram
    actor SOL as Solicitante (desktop)
    participant SVC as Serviço mockado (memória)
    actor ENT as Entregador (app)
    actor ADM as Admin (desktop)
    SOL->>SVC: criarSolicitacao(codigo, mensagem, telefone)
    SVC->>SVC: registro enviada e regra do codigo escolhe o entregador
    SVC-->>ENT: push simulado (toast e registro)
    SVC-->>ADM: nova linha na lista
    ENT->>SVC: assumir(id)
    SVC-->>SOL: SMS simulado e status Em andamento
    ENT->>SVC: concluir(id)
    SVC-->>SOL: SMS simulado e status Atendida
    SOL->>SVC: pedirCancelamento(id, justificativa)
    SVC-->>ADM: pedido pendente
    ADM->>SVC: decidirCancelamento(id, aceitar ou manter)
```

### 10.5 Arquitetura do serviço mockado

Camadas: **tela → hook de consulta ou mutação (React Query) → serviço mockado → listas em memória**. Quando uma mutação dá certo, o hook invalida as consultas e as telas de qualquer perfil se atualizam (RN03).

| Função do serviço | Quem usa | O que faz |
|---|---|---|
| `verificarDuplicidade(codigoPedido)` | Solicitante | Avisa se há pedido aberto com o mesmo código (G6) |
| `criarSolicitacao(dados)` | Solicitante | Cria `enviada`, escolhe o entregador, gera push |
| `listarDoSolicitante(id)` | Solicitante | Sem `telefoneEntregador` |
| `cancelarEnviada(id)` | Solicitante | `enviada` para `cancelada` |
| `pedirCancelamento(id, justificativa)` | Solicitante | Só em `em_andamento` |
| `listarDoEntregador(id)` | Entregador | Com `telefoneSolicitante` e `enderecoLoja` |
| `assumir(id)`, `concluir(id)` | Entregador | Mudam o status e geram SMS |
| `listarParaAdmin(filtros)` | Admin | Tudo; filtros por status, código, entregador e solicitante |
| `decidirCancelamento(id, decisao)` | Admin | `aceitar` ou `manter` |
| `listarEntregadores()`, `atualizarEntregador(id, dados)` | Admin | G3; valida o formato do telefone |
| `listarNotificacoes(...)` | Admin | O que foi disparado e por qual canal |
| `reiniciarDemonstracao()` | Barra de demo | Volta aos dados de exemplo (D17) |

- **Resposta:** envelope `{ data, message, statusCode }`. Erro simulado vira `statusCode` 500, sem lançar exceção.
- **Latência:** de 300 a 800 ms por chamada; interruptor de erro na barra de demo.
- **Estado:** vive num módulo de memória; recarregar a página reinicia os dados (corte consciente: sem persistência).
- **Regra do código (D17):** último dígito numérico do código. 0 a 3 = Rafael; 4 a 6 = Camila; 7 a 9 = Diego; sem dígito = Rafael.

### 10.6 Telas, rótulos e estados

| Rota | Perfil | Conteúdo |
|---|---|---|
| `/` | todos | Entrada simulada com cadastro só visual (D19) |
| `/solicitante` | Solicitante (desktop) | Formulário (código, mensagem 0/200, telefone) e "Minhas solicitações" |
| `/entregador` | Entregador (quadro de 390 px) | Cartões com código, mensagem e telefone do solicitante após assumir; Assumir, Concluir e pedir cancelamento. O endereço fica oculto por D40 |
| `/admin` | Admin (desktop) | Aba Solicitações (tabela, filtros, painel de detalhes) e aba Entregadores (editar nome e telefone) |

| Status | Solicitante | Entregador | Admin |
|---|---|---|---|
| `enviada` | Aguardando entregador | Disponível | Enviada |
| `em_andamento` | Entregador vai retornar | Em atendimento | Em andamento |
| `atendida` | Contato feito | Concluída | Atendida |
| `cancelada` | Cancelada | Cancelada | Cancelada |

No Entregador, uma solicitação `em_andamento` com pedido de cancelamento pendente recebe o rótulo "Cancelamento pedido" (D42).

Wireframes completos e estados por tela estão em `.ai/CHAMA.md`.

### 10.7 Decisões do Dia 3

| ID | Data | Status | Decisão | Por quê | Alternativas descartadas | Impacto |
|---|---|---|---|---|---|---|
| D10 | 26/11/2026 | decidida | Campos em português, camelCase; valores de status sem acento; enums com valores explícitos | O rastro entre `regras.md` e código fica direto; compatível com o `GLOBAL.md` | Inglês; inglês com glossário | Todo o código |
| D11 | 26/11/2026 | decidida | Notificacao é entidade própria | Mostra o que foi disparado, por qual canal e para quem (RN03, RN04) | Só toast na tela | Modelo; detalhe do Admin |
| D12 | 26/11/2026 | decidida | Serviço separado com dados e regras; React Query faz o espelho para as telas; Zustand descartado | Padrão do template (`STANDARDS_1`): sem `useEffect` para buscar dados; sem dependência nova | Zustand; biblioteca de API falsa | Arquitetura |
| D13 | 26/11/2026 | decidida | App único com barra de demo (um perfil por vez); BroadcastChannel só como Could (fecha G9) | Garante RN03 e RN09 com menos risco em 15 min de uso | Três abas sincronizadas | R04 resolvido |
| D14 | 26/11/2026 | decidida | Critério de componentes: usar o DS do template (`src/components/ui`); novo componente só se faltar, via shadcn, registrado aqui; sem bibliotecas externas | O DS já tem 58 componentes; coerência com a WeFit | Liberdade para instalar; só o que existe | Telas |
| D15 | 26/11/2026 | decidida | Pastas espelham o `INTEGRATION.md` adaptado (`src/domain`, `src/main`, `src/presentation/hooks`), criando só o necessário; estrutura enxuta como contingência | Mostra leitura e adaptação do padrão do template | Enxuta desde o início | Estrutura |
| D16 | 26/11/2026 | decidida | Barra de demo numa rota de layout só dos 3 perfis; React Query e Toaster no `__root.tsx` | Home e preview ficam limpos; a barra mora num lugar só | Barra no `__root.tsx`; um componente em cada página | RN09, G4 |
| D17 | 26/11/2026 | decidida | Dados de exemplo (fecha G7): 1 loja, 3 entregadores (Rafael Lima, Camila Souza, Diego Alves), 3 solicitações iniciais em status variados, Entregador 1 sem nenhuma (mostra P03); botão "Reiniciar demonstração"; regra do código pelo último dígito | O Admin não abre vazio; o avaliador pode recomeçar; fácil de explicar | Começar vazio; 2 ou 5 entregadores | Dados; barra de demo |
| D18 | 26/11/2026 | decidida | Limite da mensagem: 200 caracteres | Cabe uma explicação curta; o contador fica útil | 140; 300 | Formulário |
| D19 | 26/11/2026 | decidida | Tela `/` com entrada simulada e cadastro só visual; se faltar tempo, vira redirecionamento direto | Cumpre D07; é o 3º item da ordem de corte | Cartões de perfil | Telas |
| D20 | 26/11/2026 | decidida | Push e SMS simulados: toast mais registro persistente (cartão no Entregador, histórico no detalhe do Admin) | O toast mostra o momento; o registro prova que a Notificacao é um dado real | Só toast; só registro | P04, D08 |
| D21 | 26/11/2026 | decidida | Se o Admin "liga e mantém", `resultado` = `mantido`; o Solicitante vê "Cancelamento não aceito" e não pede de novo | Simples; evita insistência | Pedir de novo; sem aviso | Q07 |
| D22 | 26/11/2026 | decidida | Tocar em "Concluir" abre uma confirmação (`alert-dialog`) | Reduz a Q01 (concluir por engano) | Sem confirmação | Tela do Entregador |
| D23 | 26/11/2026 | decidida | O Solicitante vê o **nome** do entregador, nunca o telefone | Dá contexto ao operador sem expor o dado interno (RN07) | Só o status | Q13 |
| D24 | 26/11/2026 | decidida | O protótipo será publicado (o avaliador precisa navegar). Hospedagem: Cloudflare Pages com upload da pasta `dist`; teste de publicação amanhã de manhã, antes das 2h; reserva: Netlify; plano B: README com instruções para rodar localmente | PDF pede uso real por até 15 min; não precisa conectar o repositório privado | Só tela compartilhada; GitHub Pages (repositório privado numa organização); Vercel Hobby (uso não comercial) | R02, R11 |
| D25 | 26/11/2026 | decidida | Cronograma: Dia 3 hoje; 2h de construção amanhã (27/11), depois revisão e ensaio | Construir descansado e ensaiar | Construir hoje à noite | Plano |
| D26 | 26/11/2026 | decidida | Instruções da IA em `.ai/CHAMA.md`, com uma linha no `CLAUDE.md` apontando para ele; rascunho fora do repositório, copiado no início do Dia 4 | Respeita o fluxo do template | Editar o `CLAUDE.md` direto | Uso de IA |
| D27 | 26/11/2026 | decidida | `package-lock.json` restaurado; `routeTree.gen.ts` é gerado e só entra em commit quando criarmos as rotas | Evitar commits acidentais antes do Dia 4 | Commit separado do lockfile | Git |
| D28 | 30/11/2026 | decidida | Preservar `Solicitante` e `Entregador` como entidades e nomear as projeções por perfil `SolicitacaoDoSolicitante`, `SolicitacaoDoEntregador` e `SolicitacaoDoAdmin` | Evita colisão entre nomes de entidades e projeções e permite expressar RN07 nos tipos | Reservar `Solicitante` e `Entregador` para projeções e renomear entidades para `LojaSolicitante` e `EntregadorDoDominio` | Modelos em `src/domain/models/` |
| D29 | 30/11/2026 | decidida | Usar objetos relacionados aninhados nas projeções por perfil e representar campos ainda sem valor com tipos nullable | Preserva a estrutura das entidades e expressa estados ainda não ocorridos | Campos achatados e propriedades opcionais | Tipos em `src/domain/models/` |
| D30 | 30/11/2026 | decidida | Dados iniciais: PED-1044/Camila/enviada, PED-0977/Diego/em_andamento e PED-1059/Diego/atendida; endereço `Endereço fictício da Loja Aurora` | Usa códigos que obedecem à regra do último dígito e mantém Rafael sem solicitações | Dados específicos fornecidos pelo Artur | Dados de demonstração e testes |
| D31 | 30/11/2026 | decidida | Retornar `statusCode` 409 para transição incompatível com o status atual | O conflito decorre do estado atual do recurso | 400 (requisição inválida) | Envelope de erro e teste de transição |
| D32 | 30/11/2026 | decidida | Expor `definirErroSimulado(ativado)` e desligar o erro simulado ao reiniciar a demonstração | Setter idempotente e estado inicial previsível | Alternar sem argumento e preservar o erro no reinício | Integração da barra de demo e reinício |
| D33 | 30/11/2026 | decidida | Validar telefone estritamente no formato `(DD) 9XXXX-XXXX` | Corresponde aos exemplos do Chama e evita ambiguidade de normalização | Aceitar números de 10/11 dígitos com pontuação opcional | Criação de solicitação e edição de entregadores |
| D34 | 30/11/2026 | decidida | Impedir que o Entregador conclua enquanto há pedido de cancelamento pendente | Evita deixar a avaliação do Admin sem uma transição válida | Permitir conclusão e resolver o pedido depois | Regras de transição e fila do Entregador |
| D35 | 30/11/2026 | decidida | Retornar `statusCode` 400 para dados inválidos e 404 para identificador inexistente | Distingue entrada inválida de recurso ausente, preservando 409 para conflito de estado | Retornar 400 para ambos | Envelope de erro e testes |
| D36 | 30/11/2026 | decidida | Nomear o objeto central de chaves de query `QueryKeys` | Segue o padrão PascalCase do GLOBAL/CHAMA; mantém nomes das chaves explícitos | Usar `QUERY_KEYS` do INTEGRATION | Constantes e hooks de consulta |
| D37 | 30/11/2026 | decidida | Exibir os controles da demonstração em uma faixa separada, claramente marcada como fora do produto | Cumpre o pedido atual e distingue a navegação de demo da experiência do Chama | Misturar os controles ao cabeçalho das páginas | Layout pathless compartilhado apenas por `/solicitante`, `/entregador` e `/admin` |
| D38 | 30/11/2026 | decidida | Verificar duplicidade ao sair do campo de código e apresentar o alerta antes do envio | Dá retorno sem disparar consultas a cada tecla | Verificar somente no envio; consultar em cada tecla | Formulário do Solicitante e consulta `verificarDuplicidade` |
| D39 | 30/11/2026 | decidida | No fluxo de assumir, pré-preencher o telefone do entregador, permitir edição, validá-lo estritamente e salvá-lo no perfil antes de assumir | Confirmação do Artur; o telefone pertence ao cadastro do entregador e o serviço existente valida o formato | Validar sem persistir; assumir sem solicitar telefone | Atualização via `atualizarEntregador`, visível ao Admin e reutilizada nas próximas operações |
| D40 | 30/11/2026 | decidida | Não mostrar `enderecoLoja` na tela `/entregador` | Instrução explícita do Artur para esta tela, em conflito com H08 | Mostrar o endereço como contexto do pedido | O cartão omite o endereço da loja |
| D41 | 30/11/2026 | decidida | Permitir que o Entregador peça cancelamento em solicitação em andamento, com justificativa | Instrução explícita do Artur para `/entregador`, ampliando o fluxo original do CHAMA | Restringir o pedido de cancelamento ao Solicitante | O serviço e o hook existentes registram o pedido para avaliação do Admin |
| D42 | 30/11/2026 | decidida | Usar os rótulos do Entregador pedidos nesta tarefa e mostrar "Cancelamento pedido" quando houver avaliação pendente | Torna os estados compreensíveis no perfil sem alterar os valores técnicos | Manter "Nova" e usar apenas o rótulo genérico de andamento | Apresentação dos estados nos cartões |
| D43 | 30/11/2026 | decidida | O Admin segue o CHAMA: pode aceitar ou manter pedido de cancelamento pendente; não cancela `enviada` diretamente nem conclui solicitação | Confirmação do Artur (Q24); respeita quem pode executar cada transição | Permitir ações de status adicionais ao Admin | Ações restritas à decisão de cancelamento |
| D44 | 30/11/2026 | decidida | A gestão de Entregadores lista e edita os registros existentes; não cria novos | Confirmação do Artur (Q25); coincide com o CHAMA | Adicionar cadastro de novos entregadores e ampliar serviço/memória/hooks | Aba de gestão usa `listarEntregadores` e `atualizarEntregador` |
| D45 | 01/12/2026 | decidida | O formulário do Solicitante cria entregas com coleta fixa, destino único, tipo de veículo, modalidade/preço, pagamento cadastrado e telefone; o serviço gera o código do pedido | Instrução explícita do Artur; substitui o fluxo de contato e o código informado manualmente | Manter código/mensagem manuais; múltiplos destinos; exigir escolha de pagamento | Modelo, serviço, formulário, listas de perfil e detalhe do Admin |
| D46 | 01/12/2026 | decidida | A memória inicia sem histórico de solicitações/notificações, e a lista do Solicitante ordena os pedidos mais recentes primeiro | Instrução explícita do Artur; deixa o estado vazio inicial visível e prioriza o pedido recém-criado | Manter dados de exemplo nos cartões iniciais | Memória mockada, teste e telas vazias |
| D47 | 01/12/2026 | decidida | O telefone é digitado em dígitos e formatado automaticamente, mantendo a validação de 11 dígitos móveis de D33 | Evita exigir pontuação no teclado sem relaxar a validação existente | Digitação manual da máscara; aceitar telefone fora da regra anterior | Campo do Solicitante e validação no serviço |
| D48 | 01/12/2026 | decidida | Centralizar o logo fornecido em cada perfil e renderizar os modais do Entregador dentro do quadro de 390 px | Instrução explícita do Artur; evita que os diálogos escapem do protótipo de celular | Reutilizar logo genérico; portal no `body` | Componente de logo, ativos e primitivas de diálogo |
| D49 | 01/12/2026 | decidida | No protótipo, oferecer "Cartão cadastrado" como pagamento padrão e "Pix" como alternativa, persistindo a escolha na solicitação | Nova instrução explícita do Artur; substitui a apresentação somente informativa de D45 | Exibir pagamento somente como texto fixo | Formulário, modelo, serviço e detalhe do Admin; regras reais de cobrança seguem pendentes em Q26 |
| D50 | 01/12/2026 | decidida | Restaurar `mensagem` obrigatória, texto livre limitado a 200 caracteres com contador, persistida e visível nos perfis | Restaura o dado exigido pelo fluxo original e solicitado pelo Artur | Remover mensagem na migração para entrega | Schema, formulário, serviço, modelo e cartões/detalhes |
| D51 | 01/12/2026 | decidida | Mostrar modalidades e preços somente após destino preenchido e veículo selecionado; manter telefone vazio com placeholder mascarado e aplicar máscara durante a digitação | Instrução explícita do Artur; deriva a visibilidade dos valores atuais do formulário | Exibir modalidade desde o início; pré-preencher número de telefone | Formulário do Solicitante, sem `useEffect` |
| D52 | 01/12/2026 | decidida | Aplicar cores semânticas compartilhadas aos status e exibir pedidos de cancelamento pendentes como pendentes de decisão no Admin; manter a decisão aceitar/manter | Torna estados e ação administrativa visíveis sem alterar as transições já definidas em D09/D43 | Mostrar apenas "Em andamento" e esconder a pendência na lista | Badge compartilhado, tabela/detalhe, invalidação de consultas e testes dos dois resultados |
| D53 | 01/12/2026 | decidida | Limitar a altura do quadro do Entregador com rolagem interna e garantir rolagem completa no painel lateral do Admin | Instrução explícita do Artur; impede que listas estiquem o aparelho ou cortem detalhes | Deixar a página ou painel crescer sem limite | Estilos do quadro, `SheetContent` e conteúdo do detalhe |
| D54 | 01/12/2026 | decidida | Alinhar logo e instruções de Solicitante/Admin à esquerda; manter o logo do Entregador centralizado dentro do quadro | Instrução explícita do Artur; preserva o layout próprio do perfil móvel | Centralizar logos e instruções nos três perfis | Cabeçalhos e componente compartilhado de logo |

Fechamento de lacunas: **G7** (dados de exemplo) por D17; **G9** (estado em memória e tempo real) por D13; **G1** detalhada por D17; **R04** resolvido por D13.

### 10.8 Hipóteses novas

| ID | Data | Status | Hipótese | Por quê | Alternativa | Impacto |
|---|---|---|---|---|---|---|
| H08 | 26/11/2026 | confirmada | O Solicitante não digita endereço: a loja é parceira e já cadastrada, então `enderecoLoja` vem do cadastro e aparece **somente ao Entregador**, como contexto (o Admin não vê) | Evita um campo desnecessário e ajuda o entregador a identificar a loja. Não há mapa nem rota (fora de escopo). Confirmada pelo Artur em 27/11/2026, com escopo só do Entregador | Solicitante digita o endereço; sem endereço; endereço também no Admin | Modelo; cartão do Entregador; Q12 |
| H09 | 26/11/2026 | proposta | Rótulos de status por perfil conforme a tabela da seção 10.6 (detalha H03) | Cada ator entende o status no seu contexto | Mesmo rótulo para todos | Textos |
| H10 | 26/11/2026 | proposta | `src/scripts/pages/PreviewPage` e `public/data/xprints.json` formam o painel de preview do template; no fim da construção acrescentamos as 3 rotas em `previews` | Pelo `PREVIEW.md` e pelo `routes.ts` | Não preencher | Tarefa final |
| H11 | 26/11/2026 | proposta | Em Cloudflare Pages, abrir `/admin` direto funciona sem configuração extra | Fonte de terceiros; a confirmar no teste de publicação | Regra de redirecionamento | R11 |

O endereço de entrega do **pedido** (do cliente final) não existe no Chama: o código do pedido é só referência (RN01) e não há base de pedidos.

### 10.9 Riscos novos

| ID | Risco | O que fazer |
|---|---|---|
| R09 | O `INTEGRATION.md` cita pastas, aliases e pacotes que não existem no template (`@main`, `@domain`, `@appswefit/...`, `useToastQuery`) | A IA verifica o que existe antes de usar; atalho `#/` |
| R10 | O padrão de um componente por pasta (`index.tsx`, `types.ts`, `styles.ts`) aumenta o número de arquivos | Plano das 2h com ordem de corte; contingência com estrutura enxuta |
| R11 | Publicação: rotas internas podem dar 404 e o `base` do Vite vem vazio por padrão | Parcialmente validado em 30/11/2026: build com `VITE_BASE_URL="/"` publicado em `https://testechama.artur-aos90.workers.dev` abriu `/` sem erro. Resta testar abertura direta de rota interna (ex.: `/admin`) após criar as rotas. |
| R12 | Commit acidental de `package-lock.json` ou `routeTree.gen.ts` | `git status` antes de cada commit |
| R13 | Limites e preços das hospedagens mudam | Conferir a página oficial no dia do teste |
| R15 | Rotas novas ainda não foram registradas em `src/routeTree.gen.ts` | Não executar geração que altere o arquivo; deixar o plugin TanStack atualizá-lo no fluxo normal |

### 10.10 Perguntas novas ao time de produto

| ID | Pergunta |
|---|---|
| Q11 | A WeFit tem preferência ou restrição de hospedagem para o protótipo? (mensagem enviada à recrutadora em 26/11) |
| Q12 | O endereço da loja vem do cadastro? Existe, no produto real, endereço de entrega do pedido a que o entregador tenha acesso? |
| Q13 | A operação aceita mostrar o nome do entregador à loja? (decidimos mostrar só o nome, nunca o telefone) |
| Q22 | Respondida em 30/11/2026 (D38): ao sair do campo de código. Em que momento verificar duplicidade: ao sair do campo, somente ao enviar o formulário ou enquanto digita? |
| Q23 | Respondida em 30/11/2026 (D39): pré-preencher, validar e persistir no cadastro. No fluxo de assumir, o telefone digitado deve atualizar o cadastro ou ser validado sem salvar? |
| Q24 | Respondida em 30/11/2026 (D43): seguir estritamente o CHAMA. Quais ações de status o Admin pode executar: somente aceitar/manter cancelamento pendente, também concluir em andamento, ou ainda cancelar diretamente solicitações enviadas? |
| Q25 | Respondida em 30/11/2026 (D44): listar/editar os entregadores existentes. "Gestão/cadastro" significa listar/editar os três existentes conforme o CHAMA ou também criar novos entregadores? |
| Q26 | Na operação real, quais formas de pagamento são aceitas (cartão corporativo/fatura ou Pix) e quando ocorre a cobrança? Em cancelamentos, quais valores são estornados ou retidos e em que momento? |
| Q27 | Qual motor calcula o preço real e quais critérios diferenciam Prioridade, Regular e Agrupado (distância, urgência, veículo/capacidade, janela ou combinação)? |
| Q28 | Quando o Entregador pede cancelamento durante o andamento, quais critérios objetivos orientam aceitar ou recusar? Como tratar/remunerar o deslocamento já realizado e o que acontece com a entrega se o pedido for mantido? |

### 10.11 Plano das 2h

| Bloco | Tempo | O que fazer |
|---|---|---|
| Estrutura | 0:00 a 0:15 | `regras.md` e `.ai/CHAMA.md` no repositório; `docs/ia-log.md`; leitura do `.ai`; providers; enums e tipos; rotas, layout e barra de demo |
| Núcleo | 0:15 a 1:15 | Serviço mockado, hooks; Solicitante, Entregador e Admin. **Marco 1 aos 0:45**: ciclo ponta a ponta |
| Refino | 1:15 a 1:40 | Estados de carregando, erro e vazio; textos instrucionais; cancelamento; acessibilidade; `xprints.json` |
| Teste e ensaio | 1:40 a 2:00 | `npm run check`, `npm run build`, roteiro do avaliador, commit final |

Ordem de corte (o primeiro sai primeiro): contador de novidades; atalho "Pendentes"; entrada simulada; SMS simulado; pedido de cancelamento com avaliação do Admin. Contingência: estrutura enxuta de pastas.

### 10.12 Pesquisa de hospedagem (26/11/2026, conferir antes de usar)

| Serviço | Resumo |
|---|---|
| GitHub Pages | Na conta pessoal gratuita só vale para repositórios públicos; site privado exige organização com Enterprise Cloud. Descartado |
| Vercel Hobby | Restrito a uso pessoal e não comercial. Evitado |
| Netlify Free | Plano gratuito permite arrastar a pasta do build; excedendo o limite mensal o site é suspenso; rotas internas pedem regra de redirecionamento (fonte de tutorial) |
| Cloudflare Pages Free | Upload direto da pasta (arrastar e soltar ou Wrangler); 500 builds por mês e 25 MiB por arquivo; apps de página única, segundo fonte de terceiros, não pedem configuração especial. **Escolhido** |
