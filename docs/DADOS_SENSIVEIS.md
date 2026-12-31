# Inventário de dados sensíveis e pessoais

Proposta de governança em 31/12/2026. A instituição ainda precisa validar finalidade, acesso, correção e retenção. Os campos abaixo vêm de `prisma/schema.prisma` e das rotas/serviços atuais. A existência de um campo no schema não significa que exista uma tela ou rota para ele.

## Regras comuns

- Usar somente dados sintéticos em desenvolvimento, testes, logs, Git e Notion.
- Retenção de dados pessoais e prazos de descarte: **a definir com a instituição** para todos os grupos abaixo. Arquivar preserva histórico e não equivale a excluir.
- Correções devem identificar o autor e preservar histórico quando necessário. A API registra ações de auditoria em vários fluxos; a política de correção e descarte ainda precisa ser validada.
- Acesso descrito corresponde ao código atual. Conferir com a instituição antes de inserir dados oficiais. ADMIN é o papel administrativo; USER é a conta comum.

| Campos | Finalidade proposta | Acesso atual | Correção | Retenção |
| --- | --- | --- | --- | --- |
| User.name, email | Identificar conta e permitir login | Autenticação e administração conforme rota | Cadastro administrativo; fluxo de edição de conta a definir | A definir |
| User.passwordHash | Verificar senha | Uso interno na autenticação; não expor em respostas | Troca de senha autenticada | A definir; nunca guardar senha em texto |
| User.role, isActive, memberId | Controlar acesso e vínculo institucional | Backend e administração | Desativação por ADMIN; demais mudanças exigem procedimento autorizado | A definir |
| Member.fullName, cpf | Identificar membro institucional | Contas autenticadas consultam membros | Edição de membro; confirmar processo institucional | A definir |
| Member.email, phone, address | Contato e endereço do membro | Contas autenticadas consultam membros | Edição de membro | A definir |
| Member.dateOfBirth | Calcular idade para movimentação | Contas autenticadas consultam membros; backend verifica idade | Edição de membro | A definir |
| Member.conferenceId, status; CouncilOfficeAssignment.office, startsOn, endsOn | Vínculo, situação e histórico de cargos | Consultas de membros autenticadas | Transferência e atribuição exigem ADMIN; encerramento conforme rota atual | A definir |
| Family.conferenceId, status, address | Identificar família e conferência responsável | ADMIN ou conta vinculada à mesma conferência ativa | Edição ou arquivamento dentro do escopo | A definir |
| Family.grossMonthlyIncome, isRenting, monthlyRent, monthlyWaterCost, monthlyElectricityCost, receivesGovernmentBenefit | Acompanhamento socioeconômico | Mesmo escopo da família | Edição da família mediante conferência institucional | A definir |
| Family.followUpPeriod, incomeResidenceVerified | Período negociado e estado da verificação manual | Mesmo escopo da família | Edição da família; sem upload de comprovantes | A definir |
| FamilyHouseholdMember.fullName, dateOfBirth | Identificar integrantes e calcular idade | Mesmo escopo da família | Lista enviada na edição substitui integrantes; avaliar preservação histórica | A definir |
| FamilyVisit.visitDate, description, familyId, createdByUserId, createdAt | Histórico de visitas e autoria | Mesmo escopo da família | Não há rota de edição de visita identificada; definir procedimento | A definir |
| Event.name, eventDate, location, theme, speaker, attendanceCount | Agenda e participação por conferência | Consultas autenticadas; pedidos e decisões administrativos | Alteração por pedido aprovado; contagem conforme rota | A definir |
| ApprovalRequest.requestedData, requestedByUserId, decidedByUserId, requestedAt, decidedAt, decisionNote | Rastrear pedido e decisão | Consulta administrativa | Decisão administrativa preserva histórico | A definir |
| StockMovement.createdByUserId, createdAt, destinatários, donationPlace, donationAuthorizedByMemberId, destinationDescription, reversalReason | Rastrear origem, destino e autoria | Rotas autenticadas; observar restrições de destino familiar na gravação | Estorno protegido preserva original | A definir |
| StockReconciliation.notes, StockAlert.resolutionNote e IDs de responsáveis | Registrar correção física e autoria | Operações administrativas e consultas autenticadas conforme rota | Reconciliação auditável | A definir |
| BagDistribution.performedByUserId, distributedAt, stockMovementId; Organization.name, contact | Rastrear entrega e organização | Consultas autenticadas conforme rotas | Preservar movimento e seguir processo de estorno | A definir |
| SystemAnnouncement.title, message, createdByUserId; AnnouncementRead.userId, readAt | Mensagens e leitura | Modelos no schema; não há rotas próprias identificadas | Fluxo ainda não identificado | A definir |
| AuditLog.actorId, action, entityType, entityId, details, createdAt; demais IDs e timestamps | Rastreabilidade de operações | Backend; não foi identificada rota pública de auditoria | Preservar registros; definir correção por registro complementar | A definir |

## Validação com a instituição

Registrar responsável, data, finalidade aprovada, acesso permitido, canal de correção, prazo e destino após o prazo para cada linha. Revisar especialmente dados de crianças, renda, contatos e campos de texto livre. Confirmar o alcance das consultas de membros e entregas antes da produção. Não inserir dados oficiais até a validação.
