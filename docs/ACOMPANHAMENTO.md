# Acompanhamento do projeto

Referência para a equipe em 18/12/2026. Atualize esta página quando uma entrega, teste ou decisão mudar. Os documentos detalhados estão ligados ao final.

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
| Fluxo de contas e acesso | Em desenvolvimento | Há arquivos de rotas, controller, serviço e middleware. Conclusão e testes específicos não foram confirmados neste acompanhamento. |
| Provisionamento inicial das três contas | Pendente de confirmação | Não há evidência registrada de conclusão. |
| Cadastros de conferências, membros e famílias | Implementado, verificação integrada pendente | Rotas, serviço e validadores em `src/routes/registry.routes.ts`, `src/services/registry.service.ts` e `src/validators/registry.validator.ts`. Cinco testes de validação passaram. Veja [evidências](CADASTROS_E_EVIDENCIAS.md). |
| Visitas, eventos, calendários e aprovações | Parcialmente implementado | Rotas de consulta, pedidos, contagens e visitas presentes. Nove testes de validação passaram. Decisão e publicação pendentes; integração com banco não verificada nesta etapa. Veja [evidências](EVENTOS_E_VISITAS.md). |
| Produtos, estoque, reconciliação e distribuições | Pendente | Modelos no Prisma. Fluxos e testes de negócio pendentes. |
| Frontend Expo para app e web | Pendente neste repositório | Desenvolver primeiro no app e verificar os mesmos fluxos no navegador. |
| Preparar operação, backup, treinamento e entrega | Pendente | Registrar evidências antes da liberação. |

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
- **Com os responsáveis da instituição** — confirmar a rotina operacional de retenção de dados quando a política de operação for preparada. Os três administradores poderão receber mensagens pelo aplicativo; Joaquim notificará a equipe do projeto por e-mail quando necessário.

## Documentos relacionados

- [Decisões da instituição](DECISOES_INSTITUICAO.md)
- [Roteiro do projeto](ROTEIRO_PROJETO.md)
- [Plano técnico](PLANO_TECNICO.md)
- [Plano de execução e decisões de modelagem](PLANO_DE_EXECUCAO.md)
