# Eventos e visitas

## Fluxos disponíveis

As rotas estão em `src/routes/activity.routes.ts`, os controladores em `src/controllers/activity.controller.ts` e as regras em `src/services/activity.service.ts` e `src/services/event-decision.service.ts`. Os formatos de entrada ficam em `src/validators/activity.validator.ts`. Listagem de pedidos, decisão e contagem exigem `ADMIN`.

| Método | Caminho | Uso |
| --- | --- | --- |
| GET | `/api/calendars` | Listar os três calendários |
| GET | `/api/events` | Consultar eventos publicados com filtros |
| GET | `/api/events/:id` | Consultar evento e contagens |
| POST | `/api/events/requests` | Solicitar inclusão |
| POST | `/api/events/:id/update-requests` | Solicitar alteração |
| GET | `/api/events/requests` | Administrador lista pedidos por status e página |
| POST | `/api/events/requests/:id/decision` | Administrador aprova ou recusa com `decision` e `note` opcional |
| PUT | `/api/events/:id/attendance` | Administrador registra ou corrige a contagem por conferência |
| GET, POST | `/api/families/:familyId/visits` | Consultar ou registrar visitas conforme acesso à família |

O pedido não publica o evento. A aprovação cria ou altera o evento na mesma transação da decisão e da auditoria. A recusa preserva o calendário. A data é revalidada na publicação para evitar dois eventos ativos no mesmo calendário e dia. O filtro Vicentinos inclui o Metropolitano. A instituição verifica conflitos entre calendários externamente.

Visitas registram data, descrição, autor e instante de cadastro. Administradores acessam todas as famílias. Contas comuns acessam famílias da própria conferência ativa.

## Evidências

- A equipe informou resultado positivo para aprovação, recusa e publicação. O dia exato e a versão executada devem acompanhar a evidência no Notion.
- A coleção de negócio inclui cadastro e consulta de visitas. A equipe relatou execução positiva da coleção; registrar a evidência específica da visita.
- A equipe informou que consultar e registrar visitas de outra conferência retornou 404. Veja os [resultados](LACUNAS_REVISAO.md).
- O commit [9afdd2e](https://github.com/TCC-etec/TCC/commit/9afdd2e) contém a consulta de pedidos e o controle de acesso às famílias. A data do commit não comprova a data de execução.
