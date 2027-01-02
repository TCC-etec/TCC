# Testes e evidências da API

Referência para a documentação técnica e o TCC. Os resultados manuais abaixo foram informados pela equipe. Os testes automatizados são identificados pelos arquivos executáveis. Um commit de implementação não comprova a data da execução.

## Execução local

```powershell
npm run db:generate
npm run typecheck
npm test
npm run build
```

Na revisão atual passaram 35 testes, com 1 integração ignorada por padrão. Typecheck e build passaram. Os testes unitários usam dados sintéticos ou simulações. O CI executa geração, tipos, testes e build.

| Área | Arquivos | Cobertura |
| --- | --- | --- |
| Cadastros | registry.validator.test.ts | Conferência, membro, cargo, família e paginação |
| Escopo | family-access.test.ts | Conta comum, administrador e vínculo inativo |
| Eventos e visitas | activity.test.ts, event-date.test.ts, event-decision.test.ts | Datas, pedidos, presença e validação de visita |
| Estoque | stock.test.ts, stock-balance.test.ts, stock-reconciliation.test.ts, stock-reversal.test.ts | Idade, destinos, frações, saldo, ajuste e estorno |
| Relatório | stock-monthly-report.test.ts, report-cache.test.ts | Unidades, meses, fuso, cache e invalidação |
| Bolsas | bag.test.ts | Destinatário e consolidação de itens |
| Proteções HTTP | rate-limit.test.ts, trust-proxy.test.ts | Resposta 429 e tratamento de IP encaminhado |
| Transação | distribution-rollback.integration.test.ts | Rollback de entrega e movimento em banco isolado |

## Resultados funcionais informados

| Cenário | Resultado | Evidência ou limite |
| --- | --- | --- |
| Login, token ausente, inválido ou expirado | Pass | Bloqueio informado; 401 conforme contrato |
| Conta desativada e token anterior | Pass | 401 no Postman informado |
| Conta comum tenta administrar conta | Pass | 403 informado |
| Proteção de conta ADMIN | Pass | Código prevê 409; resposta específica não anexada |
| Listagem de famílias | Pass | 200 apenas para conferência da conta comum |
| Consultar, editar ou arquivar família alheia | Pass | 404 informado |
| Administrador consulta família | Pass | 200 informado |
| Consultar ou registrar visita fora do escopo | Pass | 404 informado |
| Saída destinada a família de outra conferência | Pass | Restrição confirmada; rota de saída `POST /api/stock/exits` |
| Pedidos de eventos | Pass | Aprovação, recusa e auditoria informadas; consultar publicação e decisão |
| Movimentação de estoque | Pass | Entradas, saídas, saldo negativo e alertas informados; regra de idade coberta em testes unitários |
| Movimentações simultâneas | Pass | Resultado informado pela equipe |
| Estorno | Pass | Compensação e histórico informados |
| Auditoria de reconciliação | Pass | Autoria, saldo anterior, contagem, diferença e encerramento de alerta verificados conforme relato |
| Bolsas | Pass | Modelo e itens avulsos, entrega e baixa única informados |
| Rollback de distribuição | Pass | Integração isolada informada; [captura](images/evidencia-rollback-distribuicao.png) |
| Desempenho | Pass | GET relatório 4309 requisições, média 2,07 ms; POST login 4311, média 1,97 ms. Sem 429 nessa carga. Não comprova capacidade de produção |
| Backup Neon | Pass | Restauração informada em 2 minutos, dados preservados. Ver [procedimento e limites](BACKUP_RECUPERACAO.md) |

### Limites da evidência

- A saída restrita por conferência foi confirmada pela equipe. O registro antigo citava `/stock/exists`; a rota de gravação atual é `/api/stock/exits`.
- A proteção de ADMIN foi informada como Pass. O código prevê 409 para outra conta ADMIN; a resposta específica deve ser anexada se ainda não estiver na evidência.
- O teste de integração passou conforme relato da equipe e foi ignorado na execução local padrão acima. A restauração de backup é uma verificação operacional independente.
- O teste de carga relatado não observou 429. O teste automatizado de login verifica esse bloqueio separadamente.

As evidências foram informadas como consolidadas no Notion. Registrar data real, ambiente, commit executado, status e evidência sintética em cada execução futura. Não inferir data de teste pela data do commit.

## Reproduzir com Postman

Use banco de desenvolvimento com dados fictícios e configure `baseUrl`. Faça login em `POST /api/auth/login` e configure Bearer Token. Importe as coleções em `docs/postman/`. Para estoque e reconciliação, use conta vinculada a membro adulto; para manutenção, use ADMIN.

O seed de teste requer `ENABLE_TEST_SEED=1` e `TEST_SEED_PASSWORD` com pelo menos 12 caracteres e até 72 bytes. Execute `npm run db:seed:test` somente em desenvolvimento. As contas são `admin.teste@example.invalid` e `membro.teste@example.invalid`. O seed não altera senhas ou cargos existentes. Remova as variáveis da sessão depois.

### Reconciliação

1. Crie produto em `POST /api/stock/products` com `{"name":"Arroz fictício auditoria","unit":"KG"}`. Guarde o ID.
2. Registre `POST /api/stock/entries` com `entryMethod: COLLECTION` e `items` contendo o ID e quantidade 10.
3. Registre `POST /api/stock/exits` com `destinationType: OTHER`, `destinationDescription` fictícia e quantidade 15 do produto.
4. Consulte `GET /api/stock/products/:id/balance` e `GET /api/stock/alerts`. Espere saldo -5 e alerta OPEN.
5. Envie `POST /api/stock/products/:id/reconciliations` com `{"physical":3,"notes":"Contagem fictícia"}`. Espere 201, diferença +8 e saldo 3.
6. Confira alerta RESOLVED e autor/horário. No Prisma Studio (`npm run db:studio`), confira StockReconciliation, StockReconciliationItem e AuditLog com ação RECONCILE. Com USER, espere 403 e nenhuma alteração.

### Integração de banco

Confirme no painel que `TEST_DATABASE_URL` aponta para um banco isolado com dados sintéticos e migrations aplicadas. A diferença entre URLs não garante isolamento.

```powershell
$env:RUN_DB_INTEGRATION = "1"
npx tsx --test tests/distribution-rollback.integration.test.ts
Remove-Item Env:RUN_DB_INTEGRATION
```

O teste deve passar sem skipped. Nunca execute esse teste em produção.

## Referências de implementação

O Prisma CLI foi alinhado à versão 7.10.1 do cliente e adaptador. Os overrides de `effect` e `mysql2` estão em `package.json`. A revisão anterior informou `npm audit` sem vulnerabilidades. A configuração de proxy exige validar a topologia da hospedagem; veja [limites](CONTAS_RATE_LIMIT_CACHE.md).

- [Endpoints](API_ENDPOINTS.md) e [inventário](INVENTARIO_API.md).
- [0555438](https://github.com/TCC-etec/TCC/commit/0555438) contas, limites e cache.
- [9afdd2e](https://github.com/TCC-etec/TCC/commit/9afdd2e) escopo familiar.
- [9445295](https://github.com/TCC-etec/TCC/commit/9445295) reconciliação e produto.
