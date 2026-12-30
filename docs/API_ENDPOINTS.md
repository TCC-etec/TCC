# Referência dos endpoints de negócio

A base local depende da porta configurada. Os caminhos abaixo incluem o prefixo `/api`. Use identificadores e dados fictícios em desenvolvimento. Os formatos completos estão em `src/validators/`.

## Como ler a referência

| Operação | Significado |
| --- | --- |
| Create | Cria um registro. Geralmente usa POST. |
| Read | Consulta registros. Geralmente usa GET. |
| Update | Altera um registro. Usa PATCH ou PUT conforme a rota. |
| Arquivamento | Desativa o registro preservando o histórico. Usa POST nas rotas de arquivo. |
| Ação de negócio | Executa uma operação específica, como solicitar alteração ou registrar uma entrega. |

As rotas de arquivamento não excluem fisicamente os registros. Os códigos de resposta dependem da validade dos dados e da existência dos registros.

## Autenticação e contas

| Método e caminho | Operação | Efeito e entrada |
| --- | --- | --- |
| POST `/api/auth/login` | Autenticação | Recebe `email` e `password` e emite token. |
| POST `/api/auth/register` | Create | ADMIN cadastra conta de acesso. |
| GET `/api/auth/me` | Read | Consulta a conta autenticada. |
| PATCH `/api/auth/change-password` | Update | Altera a senha da conta autenticada. |
| POST `/api/auth/users/:id/deactivate` | Ação de negócio | ADMIN desativa uma conta USER e registra auditoria. Contas ADMIN são protegidas. |

A API limita requisições por IP. O login tem limite próprio para tentativas malsucedidas. Consulte [limites e cache](CONTAS_RATE_LIMIT_CACHE.md).

## Disponibilidade e cadastros

| Método e caminho | Operação | Efeito e entrada |
| --- | --- | --- |
| GET `/api/health` | Read | Consulta a disponibilidade da API e do banco. |
| GET `/api/conferences` | Read | Lista conferências com pesquisa e paginação. |
| GET `/api/conferences/:id` | Read | Consulta uma conferência pelo UUID. |
| POST `/api/conferences` | Create | Cadastra uma conferência com `name`. |
| PATCH `/api/conferences/:id` | Update | Altera o nome da conferência. |
| POST `/api/conferences/:id/archive` | Arquivamento | Desativa a conferência quando não há membros ou famílias ativos vinculados. |
| GET `/api/members` | Read | Lista membros institucionais. Aceita `conferenceId`. |
| GET `/api/members/:id` | Read | Consulta o membro e seus vínculos de cargos. |
| POST `/api/members` | Create | Cadastra membro institucional com seus dados e `conferenceId`. |
| PATCH `/api/members/:id` | Update | Atualiza os campos enviados do membro. |
| POST `/api/members/:id/archive` | Arquivamento | Arquiva o membro institucional. |
| POST `/api/members/:id/offices` | Create | Vincula um cargo ao membro com `office`, `startsOn` e `endsOn` opcional. |
| PATCH `/api/members/:id/offices/:officeId/end` | Update | Encerra o vínculo indicado com `endsOn`. |
| GET `/api/families` | Read | Lista famílias e integrantes. Aceita `conferenceId`. |
| GET `/api/families/:id` | Read | Consulta uma família e seus integrantes. |
| POST `/api/families` | Create | Cadastra a família, os dados de acompanhamento e `householdMembers`. |
| PATCH `/api/families/:id` | Update | Altera os campos enviados. Uma nova lista de integrantes substitui a anterior. |
| POST `/api/families/:id/archive` | Arquivamento | Arquiva a família preservando seu histórico. |

Nas rotas de famílias e visitas, administradores acessam todas as conferências. Contas comuns precisam de membro e conferência ativos e só acessam famílias da própria conferência. Um ID fora desse escopo recebe 404, como um ID inexistente. A listagem aplica o mesmo filtro no servidor. A regra também impede transferir uma família para outra conferência por uma conta comum.

As listagens de cadastros aceitam `search`, `page`, `limit` e `includeArchived`.

## Calendários, eventos e visitas

| Método e caminho | Operação | Efeito e entrada |
| --- | --- | --- |
| GET `/api/calendars` | Read | Lista os três tipos de calendário. |
| GET `/api/events` | Read | Lista eventos publicados. Aceita `calendarKind`, `from` e `to`. |
| GET `/api/events/:id` | Read | Consulta um evento publicado e suas contagens. |
| POST `/api/events/requests` | Ação de negócio | Cria um pedido de inclusão. Envie `calendarKind`, `name`, `eventDate`, `location`, `theme` e `speaker`. |
| POST `/api/events/:id/update-requests` | Ação de negócio | Solicita alteração de um evento existente com os dados completos propostos. A solicitação fica pendente. |
| PUT `/api/events/:id/attendance` | Update | Registra ou corrige `memberCount` para a conferência indicada por `conferenceId`. |
| GET `/api/families/:familyId/visits` | Read | Lista as visitas da família indicada. |
| POST `/api/families/:familyId/visits` | Create | Registra visita com `visitDate` e `description`; autor e instante são registrados pelo servidor. |

O filtro Vicentinos inclui eventos metropolitanos. Administradores consultam pedidos em `GET /api/events/requests` e decidem em `POST /api/events/requests/:id/decision` com `decision` igual a `APPROVED` ou `REJECTED` e `note` opcional. A contagem de participantes também exige `ADMIN`. A verificação de data considera eventos ativos do mesmo calendário.

## Estoque

O estorno usa `POST /api/stock/movements/:id/reversal` com `reason`. A consulta de pedidos de eventos aceita `status`, `page` e `limit`.

O relatório mensal está disponível em `GET /api/stock/reports/monthly?year=2026`. Consulte [Relatório mensal](RELATORIO_MENSAL_ESTOQUE.md) para o formato e as regras de agregação.

| Método e caminho | Operação | Efeito e entrada |
| --- | --- | --- |
| GET `/api/stock/units` | Read | Lista unidades fixas disponíveis. |
| GET `/api/stock/products` | Read | Lista produtos cadastrados. |
| GET `/api/stock/products/:id` | Read | Consulta os dados do produto. |
| POST `/api/stock/products` | Create | Cadastra produto com `name` e `unit`. |
| POST `/api/stock/products/:id/archive` | Arquivamento | Desativa o produto preservando os movimentos. |
| PATCH `/api/stock/products/:id` | Update | Altera nome ou unidade. A unidade não pode mudar após movimentações. |
| POST `/api/stock/products/:id/reconciliations` | Ação de negócio | Registra a contagem física com `physical` e `notes`, ajusta o saldo e encerra alertas abertos. |
| GET `/api/stock/products/:id/balance` | Read | Calcula o saldo a partir dos movimentos do produto. |
| GET `/api/stock/movements` | Read | Consulta até 100 movimentos recentes. |
| POST `/api/stock/entries` | Create | Registra entrada com `entryMethod` e `items`; doação exige `donationPlace`. |
| POST `/api/stock/exits` | Create | Registra saída com `destinationType`, destino correspondente e `items`. |
| GET `/api/stock/alerts` | Read | Consulta até 100 alertas recentes. |
| POST `/api/stock/movements/:id/reversal` | Ação de negócio | Administrador registra compensação com `reason`. |
| GET `/api/stock/reports/monthly` | Read | Consulta totais mensais por unidade, com `year` opcional. |

Cada item contém `productId` e `quantity`. Uma saída pode gerar saldo negativo e abrir alerta. Estornos preservam o movimento original.

## Bolsas e entregas

| Método e caminho | Operação | Efeito e entrada |
| --- | --- | --- |
| GET `/api/bags/templates` | Read | Lista modelos e seus itens ativos. |
| GET `/api/bags/templates/:id` | Read | Consulta um modelo. |
| POST `/api/bags/templates` | Create | Cadastra `name` e `items` com produto e quantidade sugerida. |
| PATCH `/api/bags/templates/:id` | Update | Altera nome ou composição, preservando vínculos históricos. |
| POST `/api/bags/templates/:id/archive` | Arquivamento | Desativa o modelo. |
| POST `/api/bags/distributions` | Ação de negócio | Registra entrega e uma saída de estoque. Aceita `templateId`, `extraItems` e um destinatário. |
| GET `/api/bags/distributions` | Read | Consulta até 100 entregas recentes com seus movimentos. |
| GET `/api/bags/distributions/:id` | Read | Consulta uma entrega e seus itens. |

Informe exatamente um entre `familyId`, `memberId` e `organizationId`. Produtos repetidos entre modelo e avulsos são consolidados em uma única linha de saída.

## Organização do código

As rotas associam método e caminho aos controladores em `src/controllers/`. Os serviços em `src/services/` executam as operações de negócio e as consultas Prisma. Os validadores em `src/validators/` descrevem os campos de entrada. Consulte os documentos de cada módulo para decisões e evidências de testes.
