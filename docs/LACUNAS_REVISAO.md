# Revisão das lacunas da API

## Concluído no código

- Relatório mensal por unidade e fuso de São Paulo. O usuário confirmou que a consulta funciona.
- Estorno protegido com compensação e histórico, sem excluir movimentos. O relatório exclui pares estornados.
- Consulta paginada de pedidos de eventos para administradores, antes da rota de evento por ID.
- Bloqueio de contas desativadas mesmo com token anterior.
- Validação dos limites de reconciliação e da idade nas operações de movimentação.
- Tratamento de conflito de transação e indicação de estorno nas consultas de entregas.
- Teste de integração de rollback de distribuição preparado, com ativação explícita para banco isolado.

## Verificações executadas

- `npm run typecheck` e `npm run build` concluídos.
- `npm test` com 27 testes aprovados e um ignorado por falta de banco isolado configurado para o teste.
- `git diff --check` sem erros de espaços.
- Consulta de relatório de 2026 no ambiente configurado, somente leitura, em cinco execuções. Tempos observados de 2290, 482, 477, 468 e 473 ms. A primeira pode incluir conexão. Não é teste de carga nem garantia de desempenho em produção.

## Ainda precisa de evidência ou decisão

| Item | Situação |
| --- | --- |
| Estorno e reconciliação | Código implementado. Conferir saldo, auditoria e permissões com dados sintéticos no banco de teste. |
| Eventos | Conferir inclusão, aprovação, recusa e alteração com contas distintas. Confirmar que só o aprovado aparece no calendário. |
| Distribuição | Executar o teste de rollback em banco isolado. O teste foi preparado e ainda não foi executado contra banco. |
| Desempenho | Medir com volume representativo e usuários simultâneos antes da entrega. |
| Backup | Criar cópia e restaurar em ambiente isolado. Medir tempo e conferir integridade. |
| Dados pessoais | Validar com a instituição a finalidade, acesso, correção e retenção de cada campo. |

O passo a passo está em [Guia de verificação](GUIA_PENDENCIAS_API.md). Nenhuma migration foi criada ou aplicada nesta etapa.

## Controle de acesso por conferência

- Implementado o filtro de famílias por conferência para contas comuns, com acesso global para administradores. Visitas e destinação de estoque a famílias usam a mesma verificação.
- Os testes unitários usam um banco simulado. A verificação HTTP com duas conferências e contas distintas ainda deve ser registrada.
- O responsável pelo projeto informou resultado positivo no teste de permissão administrativa. Os status HTTP e a evidência de estado não foram fornecidos nesta etapa.

### ToDo — testes HTTP de acesso a famílias

Status: Planned. Os testes unitários simulados não substituem a verificação no Postman com duas conferências fictícias.

| Cenário | Resultado esperado |
| --- | --- |
| Conta comum da conferência A lista famílias | 200, somente famílias da conferência A |
| Conta comum de A consulta família de B | 404, sem dados pessoais |
| Conta comum de A edita família de B | 404, registro permanece intacto |
| Conta comum de A tenta arquivar família de B | 404, família permanece ativa |
| Administrador consulta família de B | 200 |

Preparar duas conferências, uma família fictícia em cada e uma conta comum vinculada a membro ativo da conferência A. Conferir o estado da família B com o administrador após as tentativas. Registrar data, commit, ambiente, status HTTP e evidência sem dados pessoais após executar.
