# Testes de estoque no Postman

Importe `docs/postman/estoque.postman_collection.json` em **Import**. Use o ambiente de desenvolvimento com dados fictícios e uma conta de teste já disponibilizada pela equipe, vinculada a um membro adulto. Configure `baseUrl` conforme a porta da API.

Execute as requisições na ordem numérica. A primeira gera um `runId` com o horário e salva o identificador do produto em `productId`. Os testes 05 a 10 pressupõem um produto novo e nenhuma movimentação concorrente.

| Etapa | Resultado esperado |
| --- | --- |
| 01 a 04 | Produto criado, consultado e editado, unidades listadas |
| 05 e 06 | Entradas de 2,5 e 1 unidade registradas com autor e horário |
| 07 | Saldo de 3,5 |
| 08 e 09 | Saída de 5 registrada, saldo de -1,5 |
| 10 e 11 | Alerta de saldo negativo e movimentos consultáveis |
| 12 a 14 | Dados inválidos rejeitados com 422 |
| 15 | Produto arquivado, preservando o histórico |

Para testar o limite de idade, a equipe precisa disponibilizar uma conta de teste vinculada a membro menor de 18 anos. Uma movimentação válida deve retornar `422` com `AGE_REQUIREMENT` e não gerar movimento. Uma conta sem membro vinculado também não pode movimentar.

Reconciliação e estorno estão disponíveis nas rotas administrativas descritas em [endpoints](API_ENDPOINTS.md). A coleção pode não incluir essas etapas. O fluxo manual e o Pass informado para auditoria estão em [testes](TESTES_API.md). Guarde apenas evidências com dados fictícios.
