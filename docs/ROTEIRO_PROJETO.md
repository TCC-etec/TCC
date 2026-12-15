# Roteiro de referência — SSVP Tech

Este é o resumo persistente do roteiro oficial do projeto. Use-o como referência de produto e prazo ao planejar, implementar, testar ou revisar alterações. O PDF original, versão 1.0 de 12/12/2026, está em `C:\Users\Fernando\Downloads\roteiro_ssvp_tech (1).pdf`.

## Objetivo e prazo

- Projeto: sistema interno de gestão da Sociedade de São Vicente de Paulo, unidade Jardim Paulista.
- Período definido: 15/12/2026 a 15/02/2027.
- Meta de 15/02/2027: Website e API prontos para uso institucional real, após validação e preparação operacional; aplicativo mobile encaminhado e demonstrável.
- Não tratar a entrega como apenas uma demonstração acadêmica: segurança, dados íntegros, testes, implantação, backup/restauração, treinamento e suporte fazem parte da entrega.
- É um sistema de uma instituição, não um SaaS multi-organização.

## Prioridade e limites do MVP

O Website e a API são a prioridade da entrada em produção. O mobile evolui em paralelo, usando a mesma API, sem atrasar a estabilidade da versão web. Website e mobile continuam como aplicações distintas; não migrar o Website para Expo/React Native Web neste prazo.

### Obrigatório

1. **Autenticação e permissões:** autenticar antes de acessar áreas restritas; validar autorização no backend em todas as operações protegidas.
2. **Membros:** cadastrar, consultar, editar e arquivar; associar cada membro a uma única conferência; representar participação no Conselho Particular como vínculo independente; permitir atribuir funções apenas a lideranças autorizadas.
3. **Famílias:** cadastrar, consultar, editar e arquivar; associar cada família a uma conferência responsável; guardar somente dados necessários ao contato e atendimento.
4. **Eventos:** cadastrar, consultar, editar e arquivar; atribuir um ou mais responsáveis conforme a validação institucional; cada responsável gerencia somente os eventos designados.
5. **Produtos e estoque:** cadastrar produtos, unidade de medida e saldo; registrar entradas e saídas com itens, quantidade, origem/finalidade, data e responsável; manter histórico.
6. **Bolsas:** manter modelos e composição sugerida; registrar a composição e as quantidades realmente entregues a uma família; efetuar a baixa de estoque uma única vez, na mesma transação da distribuição.
7. **Atas e auditoria:** anexar foto/documento à movimentação correspondente; registrar autor e data/hora das operações relevantes.

### Condicional ou fora do MVP

- Visitas/atendimentos vinculados a famílias são RF06 e só entram no MVP se a instituição confirmar a necessidade; caso contrário, ficam para evolução posterior.
- Não são requisitos mínimos: aplicativo mobile completo ou paridade com a Web, dashboards avançados, automações não essenciais, validade/lote de produtos, notificações push e integrações externas não necessárias ao fluxo básico.
- Não adicionar funcionalidades futuras sem validação institucional, salvo correção crítica ou necessidade operacional acordada.

## Stack e arquitetura acordadas

- **Backend/API:** Node.js 22+, Express 5 e TypeScript; autenticação, autorização, regras de negócio, validação, auditoria e integração com o banco.
- **Validação e segurança:** Zod e Helmet; complementar com CORS restrito a origens autorizadas, limitação de requisições e tratamento seguro de erros.
- **Persistência:** Prisma 7, PostgreSQL e Neon. URL pooled para o runtime e URL direta para migrations quando necessária, seguindo a configuração Neon/Prisma.
- **Website:** React 19, TypeScript, Vite e React Router 7; interface principal da primeira versão, com páginas, formulários, tabelas e consumo da API.
- **Mobile:** React Native, Expo e TypeScript; cliente complementar da mesma API.
- **Integração:** API REST central. Nenhum frontend acessa o banco diretamente. Validar payloads na API e nunca confiar em IDs, papéis ou quantidades enviados pelo cliente.
- **Arquivos:** guardar no banco metadados e referência segura; o binário pode ficar em armazenamento próprio. Anexos não podem ser públicos por URL aberta.
- **Estoque:** chaves estrangeiras, restrições e transações. Validar saldo dentro da operação transacional para evitar saldo negativo e inconsistência concorrente.
- **Branches existentes:** `Backend`, `Website`, `App-mobile` e `Main`. Fazer integrações frequentes, revisadas, com contratos acordados; a função de integração de `Main` deve ser alinhada pela equipe.

## Entidades conceituais para o modelo ER

A lista orienta a modelagem e não é um schema fechado. Validar o diagrama ER com a equipe e a instituição antes de expandir migrations. Não confundir conta de acesso com membro institucional.

- `User`: conta, credenciais e estado de acesso; pode corresponder a um `Member`, mas não é o cadastro institucional do membro.
- `Member`, `Conference`, `CouncilParticipation`: membro pertence a uma conferência; participação no Conselho é independente; manter histórico de funções.
- `RoleAssignment` / `PermissionGrant`: concessões explícitas com escopo, autor e datas/histórico; título institucional por si só não libera toda permissão.
- `Family`: dados mínimos e conferência responsável.
- `Event` / `EventResponsibility`: evento e atribuição de responsáveis.
- `Product`: produto, unidade e estado ativo/arquivado.
- `StockMovement` / `StockMovementItem`: tipo de movimento, data real, data do registro, autor, origem/finalidade e itens/quantidades.
- `StockBalance` é opcional se for necessário acelerar consulta; deve sempre ser reconciliável com o histórico de movimentações.
- `BagTemplate` / `BagTemplateItem`: modelo sugerido e composição.
- `BagDistribution` / `BagDistributionItem`: entrega efetiva, família, responsável e itens/quantidades reais.
- `Attachment`: metadados e referência segura para arquivos ligados às movimentações/entregas.
- `AuditLog`: alterações relevantes, permissões, funções, cadastros e operações.

### Estado do schema no repositório

O schema Prisma atual contém somente `User` e `UserRole`. A migration local `20261215120000_init` foi gerada antes da leitura deste roteiro e ainda não foi aplicada; tratá-la como proposta temporária, não como o modelo final nem como a primeira migration aprovada. Na Semana 2, validar o ER completo e então revisar/substituir a migration inicial em ambiente de desenvolvimento antes de qualquer aplicação.

## Regras obrigatórias de negócio e segurança

- **Conferências:** cada membro pertence a uma única conferência; participação no Conselho Particular é separada e pode coexistir com ela. Cada família tem uma conferência responsável.
- **Funções:** só presidente/secretário autorizado pode cadastrar membros e atribuir funções, conforme concessão explícita validada. O próprio membro não escolhe o cargo. Registrar quem concedeu/alterou.
- **Eventos:** acesso de gerenciamento é limitado à atribuição do evento.
- **Estoque:** somente pessoa com 18 anos ou mais **e** permissão explícita pode movimentar estoque. Ambas as condições devem ser verificadas pelo backend a cada operação. A idade vem de data de nascimento confiável.
- **Movimentos confirmados:** preservar o histórico. Corrigir com estorno ou lançamento compensatório autorizado, nunca apagando ou reescrevendo a movimentação original.
- **Saldo:** proibir saldo negativo; tratar concorrência dentro da transação. Distribuir uma bolsa deve baixar o estoque uma só vez por item.
- **Datas:** registrar separadamente a data real da operação e a data em que foi lançada quando forem diferentes.
- **Arquivamento:** membros, famílias, eventos e produtos relacionados ao histórico são arquivados/inativados, não apagados definitivamente.
- **Privacidade/LGPD:** minimizar dados; restringir dados familiares a quem precisa deles; definir finalidade, base legal, retenção, responsável e processo de correção com a instituição. Evitar diagnósticos de saúde quando uma observação objetiva for suficiente.
- **Credenciais e logs:** senha sempre com hash seguro; HTTPS em produção; segredos fora do código; nunca registrar senhas, tokens ou dados sensíveis desnecessários em logs.
- **Acesso a anexos:** validar formato/tamanho e autorização; atas e documentos devem ter acesso controlado.
- **Operação:** backup periódico e restauração testada antes da produção; ambiente de produção separado; treinamento, suporte e processo de incidentes definidos.

## Contratos REST sugeridos

Os nomes são sugestões; manter contratos documentados, validação e respostas consistentes.

- Auth: `POST /api/auth/login`, `GET /api/auth/me`, logout se a estratégia permitir revogação de sessão/token.
- Members: `/api/members`, rotas de detalhe/arquivamento e atribuições de função.
- Families: `/api/families`, rotas de detalhe e arquivamento.
- Events: `/api/events`, rotas de detalhe/arquivamento e responsáveis.
- Products: `/api/products`, rotas de detalhe/arquivamento.
- Stock: `/api/stock/movements`, detalhe da movimentação e `/api/stock/balance`.
- Bags: `/api/bag-templates`, `/api/bag-distributions` e detalhes da distribuição.
- Padronizar erros, paginação, ordenação e filtros. Usar códigos HTTP apropriados, por exemplo 200/201, 400, 401, 403, 404, 409, 422 e 500.

## Plano semanal e evidência mínima

As semanas são o piso de entrega; avaliar evidências e resultado integrado, não horas. Cada semana termina com funcionalidade demonstrável, migration aplicada, contrato documentado, teste executado, fluxo validado ou decisão registrada. Código não integrado e não testado não conta como concluído.

| Semana | Datas | Entrega mínima |
| --- | --- | --- |
| 1 | 15–21/12/2026 | Confirmar fluxos e permissões com a instituição; revisar as três branches; alinhar convenções de Git/PR; criar backlog priorizado; configurar ambiente e `.env.example`; apresentar entidades propostas e mapear telas; registrar dúvidas/aceite. |
| 2 | 22–28/12/2026 | Validar modelo ER de usuários, membros, conferências, Conselho, famílias, eventos e estoque; definir funções/permissões/histórico, unidades, movimentos, bolsas e anexos; criar schema e primeira migration em desenvolvimento; acordar contratos API, erros/paginação, rotas web, navegação mobile e docs ER/permissões. |
| 3 | 29/12/2026–04/01/2027 | API conectada ao banco de desenvolvimento e health check; autenticação básica e middleware inicial; Zod e erros padronizados em um recurso; Website autenticando e chamando endpoint protegido; estrutura dos módulos; mobile executável com comunicação iniciada; testes iniciais de auth/integração. |
| 4 | 05–11/01/2027 | CRUD/arquivamento de membros e famílias; conferência/Conselho corretos; permissões de cadastro e funções no backend; Website integrado; mobile com auth e pelo menos consulta/navegação se possível; testar vínculos e permissões. |
| 5 | 12–18/01/2027 | Eventos CRUD/arquivamento/responsáveis com escopo; produtos CRUD/arquivamento/unidades; telas Website; consultas mobile compatíveis; testes; revisão institucional de membros/famílias/eventos. |
| 6 | 19–25/01/2027 | Entradas/saídas; idade 18+ e concessão explícita no backend; transações e histórico com datas real/registro; Website estoque/histórico; anexos protegidos; testes de saldo, concorrência, autorização e anexos. |
| 7 | 26/01–01/02/2027 | Modelos de bolsa e itens sugeridos; distribuição por família com quantidades reais; uma única baixa atômica; fluxo completo Website e histórico; instituição valida entrada/retirada/entrega; mobile adicional conforme prioridade. |
| 8 | 02–08/02/2027 | Quatro módulos completos no Website; regressão e matriz de permissões positivos/negativos; corrigir bloqueios/risco de dados; backup e restauração testados; revisar anexos, secrets, CORS, HTTPS e logs; atualizar documentação; demonstrar estado mobile. |
| 9 | 09–15/02/2027 | Congelar escopo exceto correções críticas/pequenas; versão candidata e smoke tests em produção; conferir migrations, configuração, permissões, usuários e conectividade; backup final/restauração; treinar usuários-chave; registrar aceite/pendências; liberar Website se critérios operacionais e de segurança passarem; plano de suporte e backlog mobile. |

## Testes e critérios de aceite

Cobrir login válido/inválido, usuário inativo, sessão ausente/expirada; testes negativos de autorização; vínculos/conferências/Conselho; CRUD e arquivamento; responsabilidade por evento; unidades de estoque, entrada, saída e saldo insuficiente; distribuição real e não duplicada; anexos inválidos/grandes e acesso não autorizado; backup/restauração e smoke test de produção.

Só concluir funcionalidade quando estiver integrada à branch acordada, funcionar no fluxo real, validar dados, respeitar autorização no servidor, tratar erros de forma clara, preservar histórico, tiver testes pertinentes executados e tiver sido demonstrada a outro integrante ou responsável.

## Critérios de liberação em 15/02/2027

Não colocar dados oficiais em uso se falhar qualquer item crítico: autenticação/permissões testadas; nenhuma ação não autorizada; regra 18+ e permissão explícita no estoque; saldo e distribuição corretos sem duplicidade; histórico/anexos protegidos; backup e restauração testados; usuários-chave treinados e fluxos validados; responsável por suporte definido. Se um item crítico falhar, informar a instituição e corrigir antes do uso real.

## Decisões que continuam abertas

- Nomes oficiais dos cargos, atribuições e quem concede cada permissão.
- Se liderança pode designar qualquer membro como responsável por evento.
- Campos realmente necessários de membro/família e quem pode ver cada dado.
- Se visitas/atendimentos pertencem ao MVP.
- Se uma distribuição permite vários modelos/itens avulsos além de uma composição sugerida.
- Formatos/tamanho e quantidade de atas por movimento; regras de estorno e quem autoriza.
- Responsável institucional, administração inicial de usuários, suporte e conferência do saldo inicial.

## Identidade visual definida

- Paleta: `#F7F9F7`, `#1F2937`, `#0A8F3C`, `#E7F6EC`, `#0B5EA8`, `#0A4E2A`.
- Gradiente da marca: `#0A7A37` → `#139B45` → `#0D8D3D`.

## Mudança de escopo

Novas ideias entram no backlog posterior, salvo necessidade operacional crítica confirmada. Melhorias técnicas são bem-vindas quando preservam regras institucionais, integração, estabilidade, dados e prazo da versão web. Registre regras de negócio confirmadas e evidências no repositório.
