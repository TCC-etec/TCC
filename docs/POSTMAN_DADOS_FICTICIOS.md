# Dados fictícios para testar a API

Importe [a coleção](postman/api-negocio.postman_collection.json) no Postman. Configure `baseUrl` para a porta local da API. Execute em desenvolvimento com uma conta de teste já disponibilizada pela equipe.

## Ordem de execução

1. Inicie a API e confirme `GET /api/health`.
2. Execute a coleção na ordem numérica pelo Collection Runner. A primeira requisição limpa os IDs anteriores e gera um identificador de execução e um CPF sintético de 11 dígitos. As respostas de cadastro preenchem os IDs usados nas próximas requisições.
3. Confira os corpos das respostas de visitas, movimentos e entregas. Os scripts da coleção verificam o status HTTP e capturam IDs.
4. Registre no Notion o resultado observado, data, ambiente e commit. Use somente dados fictícios nas evidências.

Se uma resposta tiver status diferente do esperado, o Runner interrompe a sequência. Confira a primeira requisição com falha e sua resposta. O console do Postman identifica a etapa. Confira a porta de `baseUrl` e a disponibilidade da API. As movimentações e entregas dependem de um membro adulto vinculado à conta de teste.

Após a correção, execute novamente a coleção desde a primeira requisição. As requisições criam registros fictícios no banco de desenvolvimento.

## Rotas que dependem de registros existentes

| Grupo | Dados necessários |
| --- | --- |
| Conferências | Cadastro inicial com nome único. Consultas, edição e arquivo usam o ID retornado. |
| Membros e cargos | ID da conferência. Cargo usa ID do membro e devolve o ID do vínculo. |
| Famílias e visitas | ID da conferência e, após cadastro, ID da família. |
| Eventos | Solicitação usa calendário e data livre. Alteração e contagem exigem um evento publicado existente. |
| Estoque | Produto cadastrado fornece o ID dos itens. Movimentações exigem membro adulto vinculado à conta de teste. |
| Bolsas | Modelo usa produtos existentes. Entrega usa modelo ou avulsos e um destinatário existente. |

## Complementos manuais

Para arquivar um produto, use `POST /api/stock/products/{{productId}}/archive` após terminar as movimentações. A edição está disponível em `PATCH /api/stock/products/{{productId}}` com ADMIN.

Para arquivar os cadastros, use `POST /api/families/{{familyId}}/archive`, `POST /api/members/{{memberId}}/archive` e, depois de arquivar os vínculos ativos, `POST /api/conferences/{{conferenceId}}/archive`.

Para solicitar alteração de evento publicado, use `POST /api/events/UUID_DO_EVENTO/update-requests` com os mesmos campos da requisição 16 e uma data disponível. Para contagem, use `PUT /api/events/UUID_DO_EVENTO/attendance` com `{"conferenceId":"UUID_DA_CONFERENCIA","memberCount":12}`.

O endpoint de decisão de evento está disponível em `POST /api/events/requests/:id/decision` e exige uma conta `ADMIN`. Esta coleção ainda não executa aprovação ou recusa; eventos publicados necessários aos testes complementares devem ser preparados pela equipe no ambiente de teste.
