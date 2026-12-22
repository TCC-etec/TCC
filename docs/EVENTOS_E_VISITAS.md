# Eventos e visitas

## Decisão de eventos

**Testes de aprovação e recusa — não executados.** Os testes de validação do pedido e as consultas feitas no Postman não comprovam publicação, recusa ou auditoria persistida. Registrar o resultado quando houver teste integrado do fluxo de decisão.

`src/services/event-decision.service.ts` contém a operação interna de aprovação e recusa. Uma aprovação cria ou altera o evento e registra a decisão e a auditoria na mesma transação. Uma recusa preserva o calendário publicado. O pedido só pode ser decidido uma vez.

O serviço ainda não está exposto por uma rota. A integração administrativa precisa ser concluída pela equipe responsável antes de disponibilizar a decisão pela API. Os testes atuais cobrem a validação dos dados do pedido, sem comprovar a transação no banco.

Pedidos de inclusão e alteração verificam se há evento ativo na mesma data e calendário. A publicação revalida a data. Ao alterar, o próprio evento é desconsiderado. Datas iguais em calendários diferentes continuam permitidas. Essa regra foi solicitada após a decisão institucional de verificar conflitos entre calendários externamente.

## Fluxos disponíveis no código

As rotas estão em `src/routes/activity.routes.ts`, os adaptadores HTTP em `src/controllers/activity.controller.ts` e as operações em `src/services/activity.service.ts`. Os formatos de entrada ficam em `src/validators/activity.validator.ts`.

| Método | Caminho | Uso |
| --- | --- | --- |
| GET | `/api/calendars` | Listar os três calendários |
| GET | `/api/events` | Consultar eventos publicados, com filtros opcionais `calendarKind`, `from` e `to` |
| GET | `/api/events/:id` | Consultar um evento publicado |
| POST | `/api/events/requests` | Solicitar inclusão de evento |
| POST | `/api/events/:id/update-requests` | Solicitar alteração com os dados completos propostos |
| PUT | `/api/events/:id/attendance` | Registrar ou corrigir a contagem por conferência |
| GET | `/api/families/:familyId/visits` | Consultar visitas da família |
| POST | `/api/families/:familyId/visits` | Registrar visita |

O filtro Vicentinos inclui eventos metropolitanos. Os pedidos ficam pendentes e não alteram o evento publicado. A decisão institucional exige um dos três responsáveis. O serviço interno de decisão existe e aguarda disponibilização pela API. A referência CRUD está em [Endpoints](API_ENDPOINTS.md).

Visitas registram a data informada, a descrição, o autor e o instante do cadastro. A criação da visita e a gravação de auditoria ocorrem na mesma transação. Pedidos e contagens também registram auditoria na transação. Dados pessoais não são copiados para o log.

A migration `20261218120000_seed_calendars` insere os três calendários de forma idempotente. Ainda não foi aplicada ao banco nesta etapa.

## Evidências e pendências

- `npm run typecheck` e `npm run build` passaram.
- `npm test` passou com 9 testes, incluindo 4 novos testes de validação de eventos, datas, contagens e visitas.
- A persistência e os fluxos HTTP com banco de teste ainda não foram verificados nesta etapa.
- Faltam o fluxo completo de decisão, a publicação após aprovação e a verificação integrada de auditoria e transações.
- Não foi feito commit ou push nesta etapa.
