# Eventos e visitas

## Decisão de eventos

**Testes integrados de aprovação e recusa — pendentes.** Os testes de validação do pedido e as consultas feitas no Postman não comprovam publicação, recusa ou auditoria persistida. Registrar o resultado quando houver teste integrado do fluxo de decisão.

`src/services/event-decision.service.ts` contém a operação interna de aprovação e recusa. Uma aprovação cria ou altera o evento e registra a decisão e a auditoria na mesma transação. Uma recusa preserva o calendário publicado. O pedido só pode ser decidido uma vez.

O serviço está exposto por `POST /api/events/requests/:id/decision`. A rota exige `checkRole("ADMIN")`. Os testes documentados cobrem validação, mas ainda não comprovam a transação de decisão no banco.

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
| GET | `/api/events/requests` | Listar pedidos; exige `ADMIN` |
| POST | `/api/events/requests/:id/decision` | Aprovar ou recusar pedido; exige `ADMIN` |
| PUT | `/api/events/:id/attendance` | Registrar ou corrigir a contagem por conferência |
| GET | `/api/families/:familyId/visits` | Consultar visitas da família |
| POST | `/api/families/:familyId/visits` | Registrar visita |

O filtro Vicentinos inclui eventos metropolitanos. Os pedidos ficam pendentes e não alteram o evento publicado. A decisão, a listagem administrativa e a contagem de participantes exigem uma conta com `ADMIN`. A aprovação, publicação e auditoria ainda precisam de evidência integrada no banco. A referência está em [Endpoints](API_ENDPOINTS.md).

Visitas registram a data informada, a descrição, o autor e o instante do cadastro. A criação da visita e a gravação de auditoria ocorrem na mesma transação. Pedidos e contagens também registram auditoria na transação. Dados pessoais não são copiados para o log.

A migration `20261218120000_seed_calendars` insere os três calendários de forma idempotente. Ainda não foi aplicada ao banco nesta etapa.

## Evidências e pendências

- `npm run typecheck` e `npm run build` passaram.
- `npm test` passou com 9 testes, incluindo 4 novos testes de validação de eventos, datas, contagens e visitas.
- A persistência e os fluxos HTTP com banco de teste ainda não foram verificados nesta etapa.
- Faltam os testes integrados de decisão, publicação após aprovação, recusa, auditoria e transações.
- Não foi feito commit ou push nesta etapa.
