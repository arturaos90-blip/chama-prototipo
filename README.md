# Chama

Protótipo demonstrativo de **solicitação e acompanhamento de entregas** com três perfis (**Solicitante**, **Entregador** e **Admin**) e estado reativo em memória.

## Como acessar o protótipo

Com o servidor local rodando (`npm run dev`), acesse:

- **Início:** [http://localhost:3000](http://localhost:3000)
- **Solicitante:** [http://localhost:3000/solicitante](http://localhost:3000/solicitante)
- **Entregador:** [http://localhost:3000/entregador](http://localhost:3000/entregador)
- **Admin:** [http://localhost:3000/admin](http://localhost:3000/admin)

> A barra superior de demonstração fica fora da interface do produto para alternar entre os perfis, simular erro e **reiniciar a demonstração** (os dados vivem em memória durante a sessão).

## Visão geral dos perfis

- **Solicitante (`/solicitante`):** criação de entregas com coleta padrão na **Loja Aurora**, destino único, seleção de veículo (*Moto*, *Carro*, *Minivan*), modalidades e preços (*Prioridade*, *Regular*, *Agrupado* exibidos após destino e veículo), pagamento (*Cartão cadastrado* ou *Pix*), telefone com máscara automática `(DD) 9XXXX-XXXX` e mensagem obrigatória de até 200 caracteres, além da lista *"Minhas solicitações"* (ordenada da mais recente para a mais antiga).
- **Entregador (`/entregador`):** visão em quadro mobile de **390 px** com rolagem interna, alertas de chegada, modais contidos no aparelho para **Aceitar** (com confirmação/edição de telefone) e **Concluir** (bloqueado se houver cancelamento pendente), além de solicitação de cancelamento com justificativa.
- **Admin (`/admin`):** visão operacional com métricas, filtros e busca, badges com cores semânticas, painel lateral de detalhes com rolagem interna, avaliação de pedidos de cancelamento (*Aceitar* ou *Manter*) e edição de entregadores existentes.

## Requisitos

- Node.js 20.19 ou superior
- npm

## Executar localmente

```bash
npm install
npm run dev