# Acompanhamento do projeto

Referência atualizada em 24/12/2026. Atualize esta página quando uma entrega, teste ou decisão mudar.

## Lista ToDo

Os estados abaixo refletem os arquivos disponíveis e as verificações já registradas na conversa. Uma implementação presente pode ainda precisar de testes. Nenhum teste foi executado para atualizar esta página.

| Trabalho | Estado | Teste ou evidência |
| --- | --- | --- |
| Definir escopo e arquitetura | Definido | Decisões registradas nos documentos do projeto. |
| Configurar Express e iniciar API | Implementado | Build e verificação de tipos passaram anteriormente. |
| Validar variáveis de ambiente | Implementado | Valores inválidos de porta e URL foram rejeitados em verificação anterior. |
| Configurar Prisma e Neon | Implementado | Health respondeu 200 em verificação anterior. Leitura e escrita transacionais passaram com reversão do registro de teste. |
| Implementar `GET /api/health` | Implementado | Resposta 200 confirmada anteriormente. |
| Tratar erros globais e validar corpos com Zod | Implementado | Respostas de erro e validação foram verificadas anteriormente. |
| Modelar banco e criar migration de domínio | Implementado | Schema validado e status de migrations atualizado em verificação anterior. Revisão do ER com a equipe depende de registro da equipe. |
| Fluxo de contas e acesso | Implementado | Login, cadastro administrativo, token, verificação de cargo e conta ativa. A equipe informou teste positivo de permissão administrativa. Registrar evidência HTTP e versão no Notion. |
| Provisionamento inicial das três contas | Pendente de confirmação | Não há evidência registrada de conclusão. |
| Cadastros de conferências, membros e famílias | Implementado | A equipe informou aprovação dos testes HTTP 1 a 8 de acesso familiar, visitas e destino de estoque. Veja [evidências](CADASTROS_E_EVIDENCIAS.md) e [resultados](LACUNAS_REVISAO.md). |
| Visitas, eventos, calendários e aprovações | Implementado | A equipe informou aprovação e recusa positivas. Decisão via API e auditoria na transação. Veja [evidências](EVENTOS_E_VISITAS.md). |
| Produtos e estoque | Implementado | Edição, reconciliação, estorno e relatório mensal disponíveis. A equipe informou estorno e consulta mensal positivos. Veja [estoque](ESTOQUE_E_EVIDENCIAS.md). |
| Concorrência e desempenho | Pass informado | Testes 9 e 10 aprovados conforme relato. A equipe informou registro de códigos HTTP, duração e concorrência. |
| Auditoria | Em andamento | Auditoria de eventos aprovada conforme relato. A consolidação das evidências de estoque, estornos, alertas e permissões foi informada como concluída. |
| Modelos e distribuições de bolsas | Implementado | A equipe informou testes HTTP positivos e rollback em banco isolado, incluindo nova confirmação da integração automatizada. Veja [bolsas](BOLSAS_E_EVIDENCIAS.md). |
| Referência e preparação final da API | Em andamento | Typecheck, build e 33 testes passaram na execução local desta revisão, com um teste de banco ignorado. Veja [endpoints](API_ENDPOINTS.md) e [plano final](PLANO_FINAL_API.md). |
| Desativação de contas | Implementado | Pass informado no Postman para desativação, rejeição 401 do token anterior e 403 para conta comum. |
| Rate limiter e cache | Implementado | Limites por IP com express-rate-limit e cache local de relatórios com lru-cache. Veja [configuração e limites](CONTAS_RATE_LIMIT_CACHE.md). |
| Dependências do Prisma CLI | Resolvido conforme revisão da equipe | CLI alinhado a 7.10.1, overrides de `effect` 3.22.1 e `mysql2` 3.25.0. Veja [revisão](REVISAO_API.md). |
| Frontend Expo para app e web | Pendente neste repositório | Desenvolver primeiro no app e verificar os mesmos fluxos no navegador. |
| Preparar operação, backup, treinamento e entrega | Em andamento | A equipe informou restauração positiva. Registrar procedimento, tempo e versão; retenção e treinamento dependem de confirmação. |

## Decisões e discussões

### Definido

- O frontend usa Expo e React Native como base única. O app é desenvolvido primeiro e a versão web usa React Native Web. As funcionalidades são compartilhadas e a apresentação pode se adaptar à plataforma.
- A API central usa Node.js, Express, TypeScript, Prisma e PostgreSQL no Neon. A configuração atual usa `DATABASE_URL` no runtime e no Prisma CLI.
- O sistema é para usuários cadastrados. Joaquim, Regina e Maura administram contas e ações protegidas. Os registros operacionais acordados seguem sem aprovação prévia.
- Eventos publicados passam por aprovação. A quantidade de participantes por conferência é registrada diretamente. Os três calendários são consultáveis e os conflitos externos são conferidos pela instituição.
- O estoque permite saldo negativo e gera alerta. Um responsável confere o estoque físico, corrige o registro e encerra o alerta. Estornos ficam com os responsáveis.
- Famílias e visitas fazem parte do MVP. Os campos familiares acordados são obrigatórios. A comprovação é registrada por estado booleano e anexos digitais ficam fora do MVP.
- Não há data de entrega definida. A equipe realiza a homologação e a instituição recebe o software pronto.

### Em aberto

- **Equipe do projeto** — registrar a revisão conjunta do ER e as evidências de conclusão dos módulos e testes pendentes.
- **Equipe do projeto** — definir os detalhes de implantação, recuperação e treinamento antes da entrega.
- **Com os responsáveis da instituição** — confirmar a rotina operacional de retenção de dados quando a política de operação for preparada. Os três administradores poderão receber mensagens pelo aplicativo; Joaquim notificará a equipe do projeto quando necessário.

## Documentos relacionados

- [Decisões da instituição](DECISOES_INSTITUICAO.md)
- [Roteiro do projeto](ROTEIRO_PROJETO.md)
- [Plano técnico](PLANO_TECNICO.md)
- [Plano de execução e decisões de modelagem](PLANO_DE_EXECUCAO.md)
