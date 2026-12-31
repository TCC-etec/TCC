# Guia de verificação da API

## Contas fictícias do seed

O seed cria `admin.teste@example.invalid` (ADMIN) e `membro.teste@example.invalid` (USER), vinculados a membros adultos da conferência de teste. Use somente um banco de desenvolvimento. Em PowerShell, configure a senha localmente e execute

```powershell
$env:ENABLE_TEST_SEED = "1"
$env:TEST_SEED_PASSWORD = Read-Host "Senha de teste com 12 a 72 bytes"
npm run db:seed:test
Remove-Item Env:ENABLE_TEST_SEED, Env:TEST_SEED_PASSWORD
```

O seed exige as variáveis normais da API. Contas existentes não têm senha, cargo ou estado alterados. Se houver conflito de CPF ou vínculo, o seed interrompe a transação. Não envie credenciais ao Git.

## O que foi entregue

- Estorno de entrada ou saída por movimento compensatório, sem apagar o original. Exige administrador, motivo e membro adulto vinculado à conta. Ajustes de reconciliação não podem ser estornados por essa rota.
- A consulta de pedidos de eventos é paginada e reservada a administradores. A decisão existente continua na rota de decisão. A rota fixa de consulta precede a rota de evento por ID.
- Contas desativadas deixam de usar tokens já emitidos. Conflitos de transações serializáveis recebem HTTP 409.
- O relatório mensal desconsidera o movimento estornado e sua compensação. Um estorno posterior pode alterar o total de um mês anterior.
- A consulta de uma distribuição mostra o vínculo de estorno do movimento de estoque, quando houver. O registro da entrega é preservado.

## Como verificar no Postman

Use somente dados fictícios em ambiente de desenvolvimento.

1. Entre com uma conta de administrador vinculada a um membro adulto e obtenha o token pelo login. Configure Authorization como Bearer Token no Postman.
2. Consulte `GET /api/stock/movements` e copie o ID de uma entrada ou saída fictícia.
3. Envie `POST /api/stock/movements/:id/reversal` com `{"reason":"Correção de teste"}`. Espere 201 e um novo movimento ligado ao original.
4. Repita a solicitação. Espere 409. Confira o saldo do produto e os registros de auditoria. Uma saída estornada devolve a quantidade ao saldo.
5. Com uma conta comum, repita a operação. Espere 403 e confira que o saldo não mudou.
6. Consulte `GET /api/events/requests?status=PENDING&page=1&limit=20` com administrador. Sem permissão, espere 403. Uma lista vazia é válida quando não há pedidos pendentes.

## O que é um rollback

Uma distribuição grava a entrega e a saída de estoque. Se uma etapa falhar, o banco deve desfazer todas as gravações daquela transação. O teste de integração em `tests/distribution-rollback.integration.test.ts` provoca uma falha sintética depois das gravações e verifica se os registros desapareceram. Sem banco isolado ele fica ignorado e não comprova o comportamento do banco.

### Preparar banco isolado no Neon

1. No painel do Neon, crie uma branch de banco exclusiva para testes. Uma branch é uma cópia ou ambiente separado do banco. Não use uma branch com dados pessoais reais. Prefira partir de uma base vazia com o schema aplicado.
2. Copie a URL de conexão dessa branch. Confira projeto, branch e banco no painel. Guarde a URL em segredo no seu arquivo `.env`, que não deve ser enviado ao Git.
3. Configure `TEST_DATABASE_URL` com a URL de teste e mantenha `DATABASE_URL` com a URL normal de desenvolvimento. A aplicação também requer as variáveis habituais do ambiente. A comparação das URLs é uma proteção adicional e não prova que os bancos são distintos.
4. Antes de aplicar migrations, confira manualmente o destino. Para aplicar as migrations existentes somente ao banco de teste, use uma sessão PowerShell separada e a URL de teste na variável DATABASE_URL, depois execute `npx prisma migrate deploy`. Feche essa sessão ao terminar. Não execute reset.
5. Na sessão normal do projeto, execute os comandos abaixo. O teste usa TEST_DATABASE_URL para as gravações sintéticas e exige ativação explícita.

```powershell
$env:RUN_DB_INTEGRATION = "1"
npx tsx --test tests/distribution-rollback.integration.test.ts
Remove-Item Env:RUN_DB_INTEGRATION
```

Espere um teste aprovado, sem indicação de skipped. Não compartilhe URLs nem senhas na evidência. Registre data, commit e resultado.

## Medir o relatório

```powershell
npx tsx scripts/benchmark-stock-report.ts 2026
```

O comando faz cinco consultas de leitura e mostra o tempo em milissegundos. A primeira pode incluir a inicialização da conexão. Uma medição isolada não representa muitos usuários simultâneos nem uma base grande. Para isso, prepare dados sintéticos em ambiente de teste e repita a medição com volume representativo.

## Backup e recuperação

Backup é uma cópia recuperável dos dados. Restaurar significa abrir essa cópia em outro banco e verificar se a aplicação consegue ler os registros esperados.

1. Verifique com a equipe e a instituição quanto tempo de dados se aceita perder e quanto tempo a aplicação pode ficar fora do ar. Esses limites são chamados RPO e RTO.
2. Confira no Neon a retenção e as opções de recuperação disponíveis no plano contratado. O pedido trimestral ainda precisa ser comparado com esses limites.
3. Em ambiente isolado, restaure uma cópia autorizada e confirme a versão das migrations, a leitura de registros sintéticos e os fluxos críticos. Cronometre a recuperação.
4. Registre o procedimento, o resultado e a data sem incluir credenciais ou dados pessoais.

## Decisões da instituição

A instituição precisa confirmar retenção, correção e remoção de dados pessoais e os responsáveis pela operação. A equipe deve validar esses pontos antes de inserir dados reais. O código não determina sozinho esses prazos.

## Revisão de dependências e proteções de rota

O comando `npm audit fix --force` alterou o Prisma CLI para 6.19.3, enquanto `@prisma/client` e `@prisma/adapter-neon` estavam em 7.10.1. O CLI foi alinhado a 7.10.1. Overrides no `package.json` fixam as dependências transitivas `effect` em 3.22.1 e `mysql2` em 3.25.0, eliminando os alertas sem alterar a versão principal do Prisma. A verificação seguinte de `npm audit` retornou zero vulnerabilidades. `npx prisma -v`, `npm run typecheck` e `npm run build` passaram. A suíte de testes não foi executada nesta correção.

A revisão estática confirmou autenticação nas rotas de negócio e `checkRole("ADMIN")` nas rotas administrativas de decisão/listagem de pedidos de evento, contagem de participantes, manutenção de estoque e outras operações protegidas. Ainda falta registrar testes HTTP com usuários de cargos diferentes. Rate limiter e cache estão implementados. Os testes locais cobrem bloqueio 429 no login e invalidação de cache. Veja [configuração](CONTAS_RATE_LIMIT_CACHE.md).

## Desativação de conta

Em desenvolvimento, entre com ADMIN e envie `POST /api/auth/users/:id/deactivate` para uma conta USER fictícia. Confirme a desativação e use o token anterior dessa conta em `GET /api/auth/me`. Espere 401. Com uma conta comum tentando desativar outra, espere 403. Uma conta ADMIN não pode ser desativada por essa rota. A equipe informou Pass para desativação, 401 e 403 no Postman. Consulte a auditoria e preserve a evidência da execução.
