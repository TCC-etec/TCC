# Roteiro de referência — SSVP Tech

Este é o resumo persistente do roteiro oficial e das decisões posteriores da instituição. Use-o junto de `docs/DECISOES_INSTITUICAO.md` e `docs/PLANO_DE_EXECUCAO.md`. As respostas mais recentes da instituição prevalecem quando alteram o PDF original, versão 1.0 de 12/12/2026, disponível em `C:\Users\Fernando\Downloads\roteiro_ssvp_tech (1).pdf`.

## Atualização validada em 16/12/2026

- Não há data de entrega definida. A equipe vai priorizar qualidade e concluir por etapas verificáveis.
- Anexos e upload de documentos foram retirados do MVP. Não construir armazenamento de arquivos nesta fase.
- Visitas/atendimentos entram no MVP. Cada visita registra família, data e descrição.
- A instituição orientou que o saldo de estoque possa ficar negativo. Se houver divergência, gerar alerta de manutenção; um responsável verifica o estoque físico, corrige o registro, encerra o alerta e avisa todos sobre a importância do registro correto. Saldo negativo acontecerá apenas quando houver conflito de dados, ou seja, quando alguém marcar uma movimentação de retirada do estoque com um valor maior do que tinha registrado, após a correção, o dado negativo irá sumir
- O software (Website e app) é para usuários cadastrados. Registros operacionais listados abaixo não exigem aprovação; ações protegidas exigem aprovação dos três responsáveis iniciais (Joaquim, Regina e Maura).
- Cadastro de membro: CPF, e-mail, telefone, endereço e data de nascimento, usada para verificar idade mínima de 18 anos em movimentações.
- Cargos do Conselho: Presidente, Vice-presidente, 1º/2º Tesoureiro, 1º/2º Secretário, Responsável pela Comissão de Jovens, Presidente da CCA, Presidente da DECOM, Responsável pela Escola de Capacitação Frederico Ozanam, Diretor de patrimônio e Diretor de eventos. As permissões por cargo serão mapeadas antes da implementação.
- Todos os campos definidos para o cadastro familiar são obrigatórios, inclusive o período de acompanhamento negociado com a família e o estado de verificação de renda/residência.
- Distribuições podem atender famílias ou outras organizações e combinar modelo de bolsa com itens avulsos.
- O sistema exibe os calendários Vicentinos, Metropolitano e Central. Colisões entre eventos vicentinos e metropolitanos são verificadas externamente, sem bloqueio automático. Solicitações de inclusão/alteração de eventos são aprovadas pelos três responsáveis antes da gravação.
- Os testes e a homologação serão conduzidos pela equipe do projeto. A instituição receberá a versão pronta para uso; Joaquim Inocêncio Coelho, Regina e Maura conduzirão o treinamento.
- Backup solicitado: a cada três meses, acompanhado por Joaquim Inocêncio Coelho. A equipe deve avaliar se a frequência é suficiente para os dados operacionais antes de configurar produção.

## Objetivo e prazo

- Projeto: sistema interno de gestão da Sociedade de São Vicente de Paulo, unidade Jardim Paulista.
- Sem data de entrega definida. A liberação ocorrerá quando a equipe concluir os critérios de qualidade, operação, treinamento e suporte.
- O frontend será desenvolvido primeiro como aplicativo com Expo e React Native. A versão web será gerada com suporte do Expo para web, compartilhando telas e regras de interface.
- Tratar a entrega como software para uso real: segurança, dados íntegros, testes internos, implantação, backup/restauração, treinamento e suporte fazem parte do trabalho.
- É um sistema de uma instituição, não um SaaS multi-organização.

## Prioridade e limites do MVP

O aplicativo é desenvolvido primeiro. A partir da mesma base Expo, a versão web será preparada para navegador. As duas plataformas terão as mesmas funcionalidades e consumirão a mesma API. Ajustes de apresentação específicos de plataforma serão feitos quando necessários.

### Obrigatório

1. **Autenticação e permissões:** autenticar antes de acessar áreas restritas; validar autorização no backend em todas as operações protegidas.
2. **Membros:** cadastrar, consultar, editar e arquivar; guardar CPF, e-mail, telefone, endereço e data de nascimento; associar cada membro a uma única conferência; representar participação no Conselho Particular como vínculo independente; os três responsáveis iniciais cadastram usuários e concedem acesso.
3. **Famílias:** cadastrar, consultar, editar e arquivar; associar cada família a uma conferência responsável; guardar somente dados necessários ao contato e atendimento.
4. **Eventos e calendários:** solicitações de inclusão/alteração precisam de aprovação dos três responsáveis iniciais e registram solicitante, instante, detalhes e decisão. Registro de quantos membros irão ao evento é direto; exibir os três calendários sem bloqueio automático de conflito externo.
5. **Produtos e estoque:** usuários ativos registram diretamente produtos e unidades fracionárias, entradas e saídas; registrar responsável, tipo, quantidade e instante automático. Saídas exigem destino; entradas exigem arrecadação ou doação. Manter histórico e alertar quando o saldo ficar negativo.
6. **Bolsas e doações:** manter modelos e composição sugerida; permitir itens avulsos; distribuir a famílias ou outras organizações; efetuar uma única baixa por item, na mesma transação.
7. **Visitas e auditoria:** registrar família, data, descrição, autor e horário. Não incluir anexos/upload no MVP.

### Condicional ou fora do MVP

- Não são requisitos mínimos: dashboards avançados, automações não essenciais, validade/lote de produtos, notificações push e integrações externas não necessárias ao fluxo básico. As funcionalidades do frontend devem estar disponíveis no app e na web.
- Anexos digitais e armazenamento de arquivos estão fora do MVP.
- Não adicionar funcionalidades futuras sem validação institucional, salvo correção crítica ou necessidade operacional acordada.

## Stack e arquitetura acordadas

- **Backend/API:** Node.js 22+, Express 5 e TypeScript; autenticação, autorização, regras de negócio, validação, auditoria e integração com o banco.
- **Validação e segurança:** Zod e Helmet; complementar com CORS restrito a origens autorizadas, limitação de requisições e tratamento seguro de erros.
- **Persistência:** Prisma 7, PostgreSQL e Neon. URL pooled para o runtime e URL direta para migrations quando necessária, seguindo a configuração Neon/Prisma.
- **Frontend:** React Native, Expo, TypeScript e Expo Router. Desenvolver o app primeiro e gerar a versão web com Expo e React Native Web a partir da mesma base de telas, formulários e serviços.
- **Integração:** API REST central. Nenhum frontend acessa o banco diretamente. Validar payloads na API e nunca confiar em IDs, papéis ou quantidades enviados pelo cliente.
- **Arquivos:** anexos e upload estão fora do MVP; não implementar armazenamento de arquivos nesta fase.
- **Estoque:** chaves estrangeiras, restrições e transações. Permitir saldo negativo conforme orientação vigente e registrar autor, horário e alerta persistente para divergências. Gerar instante com `Date` no backend e exibir data/hora no fuso local sem deslocamentos indevidos.
- **Branches existentes:** `Backend`, `Website`, `App-mobile` e `Main`. Fazer integrações frequentes, revisadas, com contratos acordados; a função de integração de `Main` deve ser alinhada pela equipe.

## Entidades conceituais para o modelo ER

A lista orienta a modelagem e não é um schema fechado. Validar o diagrama ER com a equipe e a instituição antes de expandir migrations. Não confundir conta de acesso com membro institucional.

- `User`: conta, credenciais e estado de acesso; pode corresponder a um `Member`, mas não é o cadastro institucional do membro.
- `Member`, `Conference`, `CouncilParticipation`: membro pertence a uma conferência; participação no Conselho é independente; manter histórico de funções.
- `RoleAssignment` / `PermissionGrant`: concessões explícitas com escopo, autor e datas/histórico; título institucional por si só não libera toda permissão.
- `Family`: dados mínimos e conferência responsável.
- `Event` / `EventResponsibility`: evento e atribuição de responsáveis.
- `Product`: produto, unidade e estado ativo/arquivado.
- `StockMovement` / `StockMovementItem`: tipo, quantidade, instante de registro gerado pelo sistema, autor, destino obrigatório na saída e forma de entrada (arrecadação/doação); estoque não requer aprovação prévia individual.
- `StockBalance` é opcional se for necessário acelerar consulta; deve sempre ser reconciliável com o histórico de movimentações.
- `BagTemplate` / `BagTemplateItem`: modelo sugerido e composição.
- `BagDistribution` / `BagDistributionItem`: entrega efetiva, família, responsável e itens/quantidades reais.
- `AuditLog`: alterações relevantes, permissões, funções, cadastros e operações.

### Estado do schema no repositório

O schema Prisma atual contém somente `User` e `UserRole`. A migration local `20261215120000_init` foi gerada antes da leitura deste roteiro e ainda não foi aplicada; tratá-la como proposta temporária, não como o modelo final nem como a primeira migration aprovada. Na Semana 2, validar o ER completo e então revisar/substituir a migration inicial em ambiente de desenvolvimento antes de qualquer aplicação.

## Regras obrigatórias de negócio e segurança

- **Conferências:** cada membro pertence a uma única conferência; participação no Conselho Particular é separada e pode coexistir com ela. Cada família tem uma conferência responsável.
- **Funções:** só presidente/secretário autorizado pode cadastrar membros e atribuir funções, conforme concessão explícita validada. O próprio membro não escolhe o cargo. Registrar quem concedeu/alterou.
- **Eventos:** acesso de gerenciamento é limitado à atribuição do evento.
- **Estoque:** a pessoa precisa ter 18 anos ou mais; o backend valida automaticamente pela data de nascimento do membro. Movimentação rotineira não exige aprovação prévia dos responsáveis.
- **Movimentos confirmados:** preservar o histórico. Corrigir com estorno ou lançamento compensatório autorizado, nunca apagando ou reescrevendo a movimentação original.
- **Saldo:** permitir saldo negativo conforme orientação institucional vigente; alertar usuários e registrar quem gerou a divergência e quando. Um dos três responsáveis verifica o estoque físico, corrige o registro digital, encerra o alerta e comunica todos sobre a importância do registro correto. Somente os responsáveis podem cancelar/estornar entradas e saídas. Distribuir uma bolsa deve baixar o estoque uma só vez por item.
- **Datas de movimentação:** usar o instante atual no momento do registro, gerado no backend com `Date`; não permitir data retroativa manual. Armazenar instante com fuso de forma consistente e apresentar data/hora no fuso da instituição.
- **Arquivamento:** membros, famílias, eventos e produtos relacionados ao histórico são arquivados/inativados, não apagados definitivamente.
- **Privacidade/LGPD:** minimizar dados; restringir todo o sistema a usuários com conta ativa e nunca expor dados familiares publicamente. Definir finalidade, base legal, retenção, responsável e processo de correção com a instituição. Evitar diagnósticos de saúde quando uma observação objetiva for suficiente.
- **Credenciais e logs:** senha sempre com hash seguro; HTTPS em produção; segredos fora do código; nunca registrar senhas, tokens ou dados sensíveis desnecessários em logs.
- **Operação:** backup periódico e restauração testada antes da produção; ambiente de produção separado; treinamento, suporte e processo de incidentes definidos. A instituição solicitou backup trimestral; avaliar a frequência para dados operacionais antes de configurar produção.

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

## Sequência de execução e evidência mínima

Não há calendário ou data de entrega acordados. Avançar por etapas, com revisão e validação interna antes de iniciar a seguinte. As entregas são critérios de progresso, não prazos.

1. **Preparação:** consolidar decisões, mapear fluxos e perfis, revisar branches e convenções, conferir ambientes e registrar riscos/dependências.
2. **Modelagem:** fechar entidades e relações, permissões, dados mínimos, retenção e regras de auditoria; validar ER antes de ampliar migrations.
3. **Base técnica:** concluir configuração segura da API e banco, autenticação, autorização, validação, erros, logs e clientes Web/mobile conectados à API.
4. **Cadastros institucionais:** implementar membros, conferências, participação no Conselho e famílias, com arquivamento, dados essenciais e acesso familiar autenticado.
5. **Eventos e visitas:** implementar eventos, responsáveis e visualização dos três calendários; colisões Vicentinos/Metropolitano são verificadas externamente, sem bloqueio automático; registrar visitas com autor, horário, data e descrição.
6. **Estoque e distribuições:** implementar produtos/unidades fracionárias, entradas e saídas, saldo negativo com alerta auditável, modelos e itens avulsos, distribuição a famílias ou organizações e baixa atômica.
7. **Qualidade e operação:** executar testes internos, revisar segurança/permissões, preparar backup e restauração, implantação, dados iniciais, treinamento e suporte.
8. **Liberação:** liberar somente quando os critérios de segurança, integridade, operação e treinamento forem atendidos; registrar pendências e plano de suporte.

Cada etapa concluída deve ter evidência verificável: fluxo funcionando, revisão de permissões, documentação/contrato atualizado e testes pertinentes executados pela equipe do projeto. A instituição receberá o software pronto para uso; não será responsável pela homologação.

## Testes e critérios de aceite

Cobrir login válido/inválido, usuário inativo, sessão ausente/expirada; testes negativos de autorização; vínculos/conferências/Conselho; CRUD e arquivamento; responsabilidade por evento e conflito na mesma data; unidades fracionárias, entrada, saída, saldo negativo e alerta persistente; distribuição real e não duplicada; visitas/auditoria; backup/restauração e smoke test de produção.

Só concluir funcionalidade quando estiver integrada à branch acordada, funcionar no fluxo real, validar dados, respeitar autorização no servidor, tratar erros de forma clara, preservar histórico, tiver testes pertinentes executados e tiver sido demonstrada a outro integrante ou responsável.

## Critérios de liberação

Não colocar dados oficiais em uso se falhar qualquer item crítico: autenticação e ações protegidas testadas; regra 18+ do estoque; saldo e distribuição corretos sem duplicidade; histórico protegido; backup e restauração testados; usuários-chave treinados; responsável por suporte definido. Se um item crítico falhar, corrigir antes do uso real. A data será definida após a conclusão desses critérios.

## Decisões que continuam abertas

- Critérios de retenção dos dados familiares podem ser definidos na política operacional; não bloqueiam o schema inicial.

## Identidade visual definida

- Paleta: `#F7F9F7`, `#1F2937`, `#0A8F3C`, `#E7F6EC`, `#0B5EA8`, `#0A4E2A`.
- Gradiente da marca: `#0A7A37` → `#139B45` → `#0D8D3D`.

## Mudança de escopo

Novas ideias entram no backlog posterior, salvo necessidade operacional crítica confirmada. Melhorias técnicas são bem-vindas quando preservam regras institucionais, integração, estabilidade, dados e prazo da versão web. Registre regras de negócio confirmadas e evidências no repositório.
