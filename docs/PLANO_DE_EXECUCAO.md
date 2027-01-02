# Plano de execução — SSVP Tech

## Organização das plataformas

App e web compartilham a base Expo, React Native e TypeScript. A estrutura prevista usa Expo Router em `app`, componentes em `src/components`, chamadas HTTP com `fetch` em `src/services` e recursos compartilhados em `src/theme`, `src/types` e `src/hooks`. Validar exportação web, navegação por teclado, formulários e telas pequenas. Avaliar testes de interface quando as telas forem implementadas.

O backend organiza rotas, controladores, serviços, validadores, middlewares e acesso Prisma em `src`. Consulte [inventário](INVENTARIO_API.md) para comandos e migrations e [testes](TESTES_API.md) para resultados.

Plano sem datas de entrega. Consulte [Acompanhamento](ACOMPANHAMENTO.md) para tarefas e testes, [Decisões](DECISOES_INSTITUICAO.md) para regras institucionais e [Roteiro](ROTEIRO_PROJETO.md) para o escopo.

## Princípios de implementação

- API é a única fronteira de acesso ao PostgreSQL/Neon. O frontend Expo consome a mesma API no app e na web.
- Desenvolver primeiro o app e gerar a versão web com Expo e React Native Web. Compartilhar telas, funcionalidades e serviços, adaptando a apresentação quando a plataforma exigir.
- Implementar regras de autorização no backend, com validação de entrada, trilha de auditoria e histórico preservado.
- Preferir dependências já previstas na stack; adicionar uma biblioteca somente quando uma necessidade concreta não puder ser atendida com a base existente.
- Não aplicar migration de domínio até revisar o modelo ER e resolver as decisões que alteram campos, restrições ou permissões.
- Nenhum commit ou push automático: mudanças permanecem revisáveis no working tree até decisão da equipe.

## Stack planejada e onde usar

| Área | Tecnologia | Uso |
| --- | --- | --- |
| API | Node.js, TypeScript, Express | Rotas REST, regras, autenticação/autorização e integração de domínio |
| Banco | PostgreSQL no Neon, Prisma | Persistência e migrations versionadas com `DATABASE_URL` |
| Validação | Zod | Validar payloads e parâmetros na fronteira da API |
| Segurança HTTP | Helmet, CORS restrito e rate limit quando justificado | Cabeçalhos seguros, origens permitidas e proteção de endpoints de acesso |
| App e web | React Native, Expo, React Native Web, TypeScript, Expo Router | Mesmas funcionalidades e base de código. Desenvolver no app e exportar para navegador com Expo. |
| Testes | Ferramentas nativas do stack escolhidas após inspeção dos manifests | Testes unitários de regras, integração API/banco e fluxos críticos; evitar instalar ferramentas duplicadas |

Não incluir serviço de arquivos, upload, push notification ou analytics no MVP sem nova decisão institucional.

## Schema relacional proposto

Esta seção registra as decisões de modelagem. O schema de domínio está em `prisma/schema.prisma` e possui uma migration em `prisma/migrations/20261216184752_create_new_schema`. Consulte o acompanhamento para o estado das verificações.

### Entidades e relações

| Entidade | Campos/relações principais | Motivo da decisão |
| --- | --- | --- |
| `User` | `id`, nome, e-mail único, hash de senha, ativo, `memberId` opcional/único, papel administrativo, timestamps | Conta de login é diferente do cadastro institucional. O vínculo opcional evita duplicar membro e permite às três contas iniciais existirem antes ou sem um cadastro de membro correspondente. As contas iniciais de Joaquim, Regina e Maura recebem o papel administrativo no seed; novos usuários são criados por eles. |
| `Conference` | `id`, nome único, estado ativo, timestamps | Representa conferências e permite filtrar membros, famílias e presenças em eventos. |
| `Member` | nome, CPF único, e-mail, telefone, endereço, data de nascimento, `conferenceId`, estado, `createdByUserId`, timestamps | Cadastro institucional feito sem criar conta de acesso automaticamente. `dateOfBirth` é fonte para validar 18 anos; não criar um campo de idade que fica desatualizado. |
| `CouncilOfficeAssignment` | `memberId`, cargo, início/fim, atribuído por `User` | Mantém histórico de cargos do Conselho sem transformar cada título em autorização de acesso. A autorização protegida continua reservada aos três usuários responsáveis iniciais. |
| `Family` | `conferenceId`, endereço, renda bruta, mora de aluguel, valor do aluguel, água, energia, benefício governamental, período de acompanhamento negociado, `incomeResidenceVerified`, estado/arquivamento, timestamps e autores | Os campos acordados são obrigatórios. Valor do aluguel é obrigatório quando mora de aluguel; quando não mora, deve ser representado de forma coerente (por exemplo, zero). A verificação é um booleano, sem anexar comprovantes. |
| `FamilyHouseholdMember` | `familyId`, nome, data de nascimento, timestamps | Armazena cada integrante do domicílio. A idade exibida deve ser calculada a partir da data de nascimento para não ficar incorreta com o tempo, embora seja mostrada no formulário. |
| `FamilyVisit` | `familyId`, data da visita, descrição, `createdByUserId`, `createdAt` | Mantém o histórico de atendimentos com autoria; visitas fazem parte do MVP e não dependem de anexo. |
| `Calendar` | nome/tipo único: Vicentinos, Metropolitano ou Central | Guarda os três calendários numa tabela consultável e permite associar eventos sem duplicar estruturas. |
| `Event` | `calendarId`, nome, data, local, tema, palestrante, estado, criado/alterado por, timestamps | Apenas eventos aprovados aparecem como publicados no calendário. A colisão externa é avaliada por pessoas; não implementar bloqueio automático. |
| `ApprovalRequest` | ação/recurso, `requestedByUserId`, `requestedAt`, detalhes do pedido (`Json`), estado pendente/aprovado/recusado, `decidedByUserId`, `decidedAt`, justificativa e `eventId` opcional | Registra quem pediu, quando, o que pediu e quem decidiu. A solicitação de evento permanece separada do evento publicado até a aprovação. Validar o conteúdo JSON por tipo de ação no backend com Zod. Não usar esta tabela para estoque rotineiro. |
| `EventAttendanceCount` | `eventId`, `conferenceId`, quantidade, `createdByUserId`, `createdAt`, `updatedAt` | Permite registrar sem aprovação quantos membros de cada conferência irão ao evento. Restrição única por evento/conferência evita contagens duplicadas. |
| `Organization` | nome, contato opcional, estado ativo | Representa organizações que recebem doações. Família ou organização será o destinatário de uma saída. |
| `Product` | nome, unidade (`KG`, `L`, `ML`, unidade), estado ativo, timestamps | Centraliza o catálogo e as unidades. Quantidade é decimal, nunca `Float`, para evitar erros de precisão. |
| `StockMovement` | tipo (`ENTRY`, `EXIT`, `ADJUSTMENT` interno), forma de entrada (`COLLECTION`, `DONATION`), destino da saída, responsável, `createdAt` automático, motivo/correlação de estorno | Entrada e saída rotineiras não pedem aprovação. Ajuste é reservado à reconciliação dos responsáveis. Estorno é um lançamento compensatório autorizado, preservando o movimento original. O instante é armazenado como timestamp com timezone e não é digitado pelo cliente. |
| `StockMovementItem` | `movementId`, `productId`, quantidade decimal positiva | Um movimento pode conter mais de um produto; cada item e saldo correspondente são gravados numa transação. A quantidade positiva combinada ao tipo de movimento evita valores com sinal ambíguo. |
| `StockAlert` | `productId`, saldo/divergência observada, estado aberto/resolvido, origem do alerta, criado/resolvido por, timestamps | Mantém alerta persistente quando o saldo ficar negativo ou uma conferência identificar diferença. Um dos três responsáveis registra ajuste e resolução; o histórico não é apagado. O sistema pode criar aviso interno para todos os usuários ativos, sem push no MVP. |
| `BagTemplate` / `BagTemplateItem` | nome/estado do modelo e itens/quantidades sugeridos | Mantém composição reutilizável, sem obrigar que a distribuição real siga o modelo exatamente. |
| `BagDistribution` | destinatário (família ou organização), responsável, movimento de saída associado, data/hora | Registra a entrega real e associa a baixa de estoque para impedir dupla dedução. Uma distribuição pode combinar modelo e itens avulsos. |
| `BagDistributionItem` | distribuição, produto/quantidade efetivamente entregue, item de modelo opcional e item de movimento associado | Permite comparar sugestão e entrega real, sem duplicar a quantidade do estoque. |
| `AuditLog` | ator, ação, entidade/tipo e id, instante, dados de contexto antes/depois minimizados | Registra ações protegidas, aprovações, estornos, reconciliações e alterações relevantes. Não guardar senhas, tokens ou cópias desnecessárias de dados pessoais. |

### Regras de integridade e decisões de modelagem

- Armazenar datas/hora como instante (`timestamptz` no PostgreSQL/`DateTime` no Prisma) gerado no servidor no momento do registro. O backend usa `new Date()` e a interface apresenta no fuso `America/Sao_Paulo`; evitar montar datas locais com `new Date('YYYY-MM-DD')`, que pode deslocar o dia por interpretação UTC. Para um evento que só tem data, usar coluna `date` separada; não inventar horário.
- Usar `Decimal` para renda, custos, quantidades e saldos; definir precisão/escala coerente com kg/L/ml e validar limites no backend. Usar chaves estrangeiras e índices para conferência, estado, datas e pesquisa por nome/CPF.
- No MVP, calcular o saldo como soma do ledger de movimentos e ajustes dentro das transações; não manter uma cópia `StockBalance` até haver necessidade medida. Se for necessária cache de saldo, atualizá-la atomicamente e reconciliá-la com o ledger.
- Contas iniciais administrativas são provisionadas por seed seguro a partir de credenciais fornecidas fora do repositório. Não colocar senha ou hash fixo no código versionado. A aplicação não deve permitir que um usuário comum promova a própria conta.
- Dados de cadastro institucional e contas são fluxos diferentes: usuário ativo pode cadastrar registro de membro/família sem aprovação; somente os três responsáveis iniciais criam/ativam conta de login e decidem pedidos de evento.
- Saldo negativo é permitido. Cada entrada/saída atualiza o histórico de movimentos e pode gerar alerta dentro da mesma transação. A reconciliação física cria ajuste auditável autorizado, registra quantidade encontrada e responsável, encerra o alerta e comunica os usuários no sistema. Cancelar operação cria movimento compensatório (nunca apagar nem reescrever o original) e é restrito aos três responsáveis.
- O tipo `ADJUSTMENT` é interno para reconciliação, não uma terceira opção para movimentação rotineira de usuário; a interface normal continua classificando operações como entrada ou saída.
- Pedido protegido deve ser validado e registrado como `ApprovalRequest`; aprovação e efeito de negócio devem ser atômicos. Para criar/alterar evento, só publicar o evento após aprovação. Registro de presença, cadastro de membro/família, visita e entrada/saída rotineiras não passam por fila de aprovação.
- Fazer validação condicional: se `isRenting = true`, valor do aluguel obrigatório; destino de saída obrigatório; forma de entrada obrigatória; usuário ativo e data de nascimento válida para quem movimenta estoque, com idade mínima de 18 anos.
- Restringir exclusão física de registros que tenham histórico. Usar estados de arquivamento/soft delete onde necessário e manter movimentações/auditoria imutáveis.

### Modelo enxuto para iniciar o backend

Não é necessário construir todos os módulos de uma vez. A primeira migration de domínio pode começar por `User`, `Conference`, `Member`, `Family`, `FamilyHouseholdMember`, `FamilyVisit` e `AuditLog`, depois acrescentar pedidos/eventos e, em seguida, estoque/distribuições. A ordem reduz dependências e permite testar cada API antes de existir qualquer frontend. Validar o relacionamento `User.memberId` e os campos familiares na implementação antes de gerar migrations.

## Como testar o backend sem o frontend

Sim, o backend pode começar agora. A API é testada enviando requisições HTTP diretamente, sem website ou app. Postman é uma interface gráfica para montar requisições e ver status, cabeçalhos e JSON de resposta; não é preciso dominar o produto todo.

Para execução local, a aplicação valida estas variáveis: `PORT` (padrão 3000), `NODE_ENV`, `DATABASE_URL` (conexão Neon usada pelo runtime e pelos comandos do Prisma) e `CORS_ORIGINS` (origens Web/mobile separadas por vírgula). Não versionar o valor de conexão.

1. Subir API e banco de desenvolvimento, validar `GET /api/health`.
2. Criar no Postman uma collection `SSVP Tech API` e environment local com `baseUrl` (ex.: `http://localhost:3000/api`) e depois `token`.
3. Cadastrar requests com método, URL e JSON em **Body → raw → JSON**; validar código HTTP, corpo e efeitos esperados no banco.
4. Testar validações, autenticação e permissões: entrada válida, campo obrigatório ausente, sem token, usuário comum tentando aprovar evento e responsável aprovando pedido.
5. Salvar collection e environment sem credenciais reais, URLs secretas ou dados reais de famílias. Usar apenas registros fictícios no desenvolvimento.

Postman é adequado para exploração manual e compartilhamento de exemplos. Os testes repetíveis que protegem o projeto também devem entrar no test runner automatizado da API; não depender só de cliques manuais. Quando as primeiras rotas existirem, preparar uma collection guiada e praticar junto com o usuário passo a passo.

## Etapas, dependências e evidências

### 1. Fechamento de requisitos e fluxos

Mapear os fluxos: cadastro/ativação pelos três responsáveis iniciais; autorização para ações protegidas; membro/conferência; cadastro familiar obrigatório; três calendários e aprovação de eventos; visita; entrada/retirada direta; registro de participantes em eventos; distribuição e manutenção de saldo. O sistema é restrito a usuários cadastrados. Produzir matriz de operações e diagrama de navegação.

**Concluída quando:** requisitos aprovados pela equipe, pendências de alto impacto resolvidas ou registradas como provisórias, e fluxos web/mobile descritos.

### 2. Modelo de dados e primeira migration de domínio

Desenhar ER para User, Member (incluindo data de nascimento para validação de idade), Conference, participação no Conselho e funções administrativas, Family com todos os campos obrigatórios e período negociado, Visit, Event e os três calendários, solicitação/aprovação de alterações de evento, Product, StockMovement e itens, templates e distribuições, alertas de divergência/auditoria. Solicitação de evento registra solicitante, instante, conteúdo, decisão, aprovador e instante da decisão. Movimento guarda autor, tipo, quantidade e instante automático; saída inclui destino; entrada inclui arrecadação ou doação. Persistir instante completo e apresentar data/hora no fuso da instituição. Definir índices, unicidade, arquivamento e estratégia de auditoria. Conferir migration existente antes de substituir ou expandir.

**Concluída quando:** modelo revisado, regras de integridade justificadas, schema validado e migration aplicada somente no ambiente de desenvolvimento conectado ao banco correto.

### 3. Fundação técnica e controle de acesso

Implementar configuração de ambiente e segredos, health check, conexão de banco, tratamento consistente de erros, validação, autenticação e middleware de autorização. Provisionar inicialmente Joaquim, Regina e Maura; restringir a eles a administração de usuários e a decisão de solicitações de evento. Usuários cadastrados terão permissões gerais para as operações cotidianas acordadas.

**Concluída quando:** endpoints protegidos rejeitam acesso ausente/inválido, permissões negativas estão cobertas e nenhum segredo fica no repositório.

### 4. Cadastros e famílias

Implementar conferências, membros e seus dados essenciais, vínculos do Conselho/funções e famílias com todos os campos indispensáveis obrigatórios no cadastro. Incluir pesquisa, paginação, arquivamento e auditoria. Todo o sistema exige conta ativa; criação de cadastro institucional não cria automaticamente uma conta de login.

**Concluída quando:** validações e permissões cobrem criação, consulta, atualização e arquivamento, sem exposição pública ou exclusão acidental.

### 5. Eventos e visitas

Implementar os três calendários (Vicentinos, Metropolitano e Central) e um fluxo para solicitar inclusão/alteração de eventos. Somente os responsáveis iniciais aprovam e efetivam alterações no calendário; guardar quem pediu, quando, detalhes, decisão e quem decidiu/quando. Registro da quantidade de participantes por conferência não exige aprovação. A colisão Vicentinos/Metropolitano é verificada externamente; não automatizar bloqueio. Implementar visita familiar com data do atendimento separada do timestamp de registro, descrição e autor; anexos não fazem parte desta etapa.

**Concluída quando:** regras de conflito e escopo passam nos testes, e visitas mantêm autoria e histórico.

### 6. Produtos, movimentos e saldo

Implementar unidades kg/L/ml, valores fracionários, entrada/saída, quantidade, autor e instante automático do registro; saídas exigem destino e entradas exigem arrecadação ou doação. Separar data/hora corretamente na interface usando o instante gerado com `Date` e fuso da instituição. Usuários ativos registram movimentos sem aprovação prévia; estornos/cancelamentos ficam restritos aos três responsáveis iniciais. Permitir saldo negativo e gerar alerta persistente com autor, horário e referência ao movimento. Um responsável verifica estoque físico, corrige o digital, encerra o alerta e comunica a importância do registro. Garantir transação e trilha de auditoria para correção e encerramento.

**Concluída quando:** testes verificam concorrência, precisão decimal, saldo negativo, alerta auditável e correção por operação autorizada sem apagar o original.

### 7. Modelos de bolsa e distribuição

Implementar composição sugerida, itens avulsos e destinatário que possa ser família ou outra organização. Registrar quantidades efetivamente distribuídas e responsável. Toda retirada/doação registra quantidade e para quem foi; não há limite de doação. Usar referência de doação grande acima de 10 kg para alimentos por peso e acima de 5 L para líquidos. Baixar cada item uma única vez dentro da transação de confirmação.

**Concluída quando:** testes cobrem distribuição parcial, itens avulsos, modelos, falhas intermediárias e prevenção de duplicidade.

### 8. Clientes, operação e entrega

Conectar o frontend Expo aos contratos estáveis da API. Desenvolver primeiro no app, exportar para web e verificar a equivalência dos fluxos. Revisar acessibilidade e mensagens operacionais, configurar ambientes, revisar usuários iniciais, preparar backup e restauração, manual e treinamento. A frequência trimestral solicitada será avaliada contra risco e capacidade de recuperação. Joaquim, Regina e Maura poderão receber mensagens pelo aplicativo. Joaquim notificará a equipe do projeto quando necessário.

**Concluída quando:** equipe conclui regressão, segurança, restauração de backup, fluxo operacional completo e treinamento; só então planejar a liberação para uso real.

## Verificações da equipe

- **Regras:** testes unitários para permissões, conflito de calendário, transições de arquivamento, cálculo de saldo e composição de distribuição.
- **API e banco:** integração para autenticação, acesso indevido, constraints, transações, histórico e erros de conexão.
- **Web e mobile:** fluxos essenciais ponta a ponta com contas de diferentes permissões; verificar respostas para indisponibilidade e validação.
- **Estoque:** movimentos concorrentes, frações, saldo negativo, criação/consulta de alerta e trilha de auditoria.
- **Privacidade e segurança:** revisão de campos mínimos, autorização em servidor, segredos, logs, CORS, HTTPS em produção e exposição de dados familiares.
- **Operação:** migration em ambiente controlado, backup, restauração documentada e smoke test de produção antes de dados oficiais.

A instituição não será responsável pelos testes de homologação. A equipe mantém evidências dos testes e corrige bloqueios antes da entrega. Os três administradores poderão receber mensagens pelo aplicativo. Joaquim notificará a equipe do projeto quando necessário.

## Critério para considerar o projeto pronto

O sistema só está pronto quando os fluxos acordados funcionarem nos clientes previstos, as permissões forem validadas, os dados e o histórico forem consistentes, os testes críticos passarem, o backup puder ser restaurado, os usuários-chave forem treinados e houver suporte definido. Não existe data limite de entrega acordada.
