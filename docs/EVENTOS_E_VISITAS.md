# Eventos e visitas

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

O filtro Vicentinos inclui eventos metropolitanos. Os pedidos ficam pendentes e não alteram o evento publicado. A decisão institucional exige um dos três responsáveis. O fluxo de decisão e sua disponibilização permanecem pendentes nesta entrega.

Visitas registram a data informada, a descrição, o autor e o instante do cadastro. A criação da visita e a gravação de auditoria ocorrem na mesma transação. Pedidos e contagens também registram auditoria na transação. Dados pessoais não são copiados para o log.

A migration `20261218120000_seed_calendars` insere os três calendários de forma idempotente. Ainda não foi aplicada ao banco nesta etapa.

## Evidências e pendências

- `npm run typecheck` e `npm run build` passaram.
- `npm test` passou com 9 testes, incluindo 4 novos testes de validação de eventos, datas, contagens e visitas.
- A persistência e os fluxos HTTP com banco de teste ainda não foram verificados nesta etapa.
- Faltam o fluxo completo de decisão, a publicação após aprovação e a verificação integrada de auditoria e transações.
- Não foi feito commit ou push nesta etapa.
