# Revisão de manutenção da API

## Resultados e relatos da equipe

- O serviço de cadastros delega aos serviços específicos, eliminando a implementação duplicada.
- A equipe informou que o teste de dados de pedidos de evento foi corrigido e passou. Registrar o resultado do comando e o commit junto à evidência.
- A equipe adicionou `PATCH /api/stock/products/:id` e `POST /api/stock/products/:id/reconciliations`. A edição altera nome ou unidade; a reconciliação registra a contagem física e a diferença no histórico.
- A persistência dos registros foi confirmada pela equipe no teste funcional informado. Manter os IDs fictícios, os resultados e a versão testada na evidência.

## Pendências

| Trabalho | Estado |
| --- | --- |
| Rollback de distribuição em banco isolado | Pass informado; execução padrão ignora o teste sem configuração explícita |
| Desempenho com volume representativo | Carga manual passou conforme relato; registrar códigos e concorrência |
| Restauração de backup | Pass informado; registrar procedimento, tempo e versão |
| Estornos e reconciliações | Implementados; falta evidência integrada de saldo, auditoria e permissões em banco de teste |
| Auditoria de decisões e reconciliações no banco | Pendente de evidência integrada |
| Rate limiter e cache | Implementados e testados localmente |

## Revisão de rotas e dependências

A leitura dos arquivos de rotas confirmou que as rotas de negócio montadas pelo `registryRouter` passam pelo `authMiddleware`. Operações específicas também usam `checkRole`, incluindo cadastro de usuário, administração de cadastros, manutenção de estoque e decisão de pedidos de evento. Em `src/routes/activity.routes.ts`, a listagem de pedidos, a contagem de participantes e a decisão exigem o cargo `ADMIN`. Esta foi uma revisão estática das proteções no código; a equipe informou testes HTTP positivos de permissão e acesso por conferência. Registrar status, versão e estado persistido na evidência.

Após `npm audit fix --force`, o Prisma CLI ficou na versão 6.19.3, incompatível com `@prisma/client` e `@prisma/adapter-neon` 7.10.1. O CLI foi alinhado para 7.10.1. Para corrigir os alertas sem downgrade, foram adicionados overrides para `effect` 3.22.1 e `mysql2` 3.25.0, versões corrigidas compatíveis com o Prisma CLI instalado. A verificação posterior de `npm audit` retornou zero vulnerabilidades. `npm ls` confirmou as versões sobrescritas; `npx prisma -v`, `npm run typecheck` e `npm run build` passaram. A suíte de testes não foi executada nesta atualização.

O rate limiter e o cache foram implementados nesta etapa. Os testes locais passaram; consulte [configuração e limites](CONTAS_RATE_LIMIT_CACHE.md).

## Roteiro de rollback

1. Criar um banco de teste separado, com dados fictícios e migrations revisadas.
2. Registrar o saldo inicial de um produto e preparar uma entrega fictícia.
3. Em um teste de integração, simular uma falha depois da criação do movimento e antes da conclusão da entrega.
4. Consultar movimento, entrega e saldo após a falha. Nenhum registro parcial deve permanecer e o saldo deve ser igual ao inicial.
5. Registrar comando, ambiente, versão e resultado. O cenário exige um teste automatizado com falha simulada.

## Roteiro de restauração

Preparar uma cópia controlada em ambiente separado, restaurar os dados fictícios, comparar contagens e saldos e registrar o tempo decorrido. Confirmar a frequência e retenção com a equipe antes de definir a política operacional.

## Limites

Esta atualização registra os relatos da equipe. Não executa migrations, operações de escrita, restauração ou teste de rollback. A revisão de segurança permanece com o responsável específico.
