# Estoque e evidências

Consulte [Endpoints](API_ENDPOINTS.md) para a classificação CRUD e os efeitos de cada rota.

## Rotas implementadas

As rotas ficam em `src/routes/stock.routes.ts`, os controladores em `src/controllers/stock.controller.ts`, as regras e consultas em `src/services/stock.service.ts` e a validação em `src/validators/stock.validator.ts`.

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/stock/units` | Listar unidades fixas KG, L, ML e UNIT |
| GET, POST | `/api/stock/products` | Listar e cadastrar produtos |
| GET, PATCH | `/api/stock/products/:id` | Consultar e editar produto |
| POST | `/api/stock/products/:id/archive` | Arquivar produto |
| POST | `/api/stock/products/:id/reconciliations` | Registrar contagem física e ajuste com `physical` e `notes` |
| GET | `/api/stock/products/:id/balance` | Consultar saldo |
| GET | `/api/stock/movements` | Consultar até 100 movimentos recentes |
| POST | `/api/stock/entries` | Registrar entrada |
| POST | `/api/stock/exits` | Registrar saída |
| GET | `/api/stock/alerts` | Consultar até 100 alertas recentes |
| POST | `/api/stock/movements/:id/reversal` | Estornar movimento com motivo e permissão administrativa |
| GET | `/api/stock/reports/monthly` | Consultar relatório mensal por ano e unidade |

As unidades são um enum do schema. O cadastro de produtos escolhe uma unidade existente. A unidade não pode mudar após a primeira movimentação para preservar o significado do histórico.

Quantidades usam até três casas decimais. A entrada por doação exige local de origem. A saída exige um destino compatível com o tipo informado. O horário é gerado no servidor. A idade é calculada pela data de nascimento do membro vinculado à conta. O saldo é calculado a partir dos movimentos, permitindo valor negativo. Um novo saldo negativo abre alerta se não houver outro alerta negativo aberto para o produto. Movimento, alerta e auditoria são gravados na mesma transação.

## Pendências

- A equipe informou estorno positivo e consulta mensal funcionando. A reconciliação registra contagem, ajuste e encerramento de alertas.
- Concorrência de saldo aprovada conforme relato; a equipe informou consolidação das evidências de saldo e alertas.
- Confirmar com a equipe como provisionar unidades administrativas e registrar evidências da operação completa.
- Contas administrativas podem reconciliar e estornar; movimentações rotineiras continuam diretas para membros adultos.
- A equipe informou consolidação das evidências de saldo, estornos, alertas e permissões. Auditoria de reconciliação — Pass informado após o fluxo de verificação.
- Restrição de saída de estoque por conferência — Pass informado. A rota é `POST /api/stock/exits`. Registrar a evidência HTTP correspondente.

## Verificações

Os testes automatizados de validação usam dados fictícios. O build e a verificação de tipos passaram. A persistência não foi testada nesta etapa.

O teste de desempenho inicial informado pela equipe para 2026 registrou 2700, 442, 469, 464 e 463 ms. A média das últimas quatro consultas foi 459,5 ms. A medição não representa teste de carga. Consulte [Relatório mensal](RELATORIO_MENSAL_ESTOQUE.md).
