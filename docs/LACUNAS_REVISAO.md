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
- `npm test` com 30 testes aprovados e um ignorado na execução padrão. O teste de rollback requer ativação explícita e banco isolado.
- `git diff --check` sem erros de espaços.
- Consulta de relatório de 2026 no ambiente configurado, somente leitura, em cinco execuções. Tempos observados de 2290, 482, 477, 468 e 473 ms. A primeira pode incluir conexão. Não é teste de carga nem garantia de desempenho em produção.

## Ainda precisa de evidência ou decisão

| Item | Situação |
| --- | --- |
| Estorno e reconciliação | A equipe informou estorno positivo. Registrar evidência de saldo, auditoria e permissões. |
| Eventos | A equipe informou aprovação e recusa positivas. Registrar a versão e a evidência da publicação. |
| Distribuição | A equipe informou rollback positivo. Veja [captura](images/evidencia-rollback-distribuicao.png). |
| Desempenho | Medir com volume representativo e usuários simultâneos antes da entrega. |
| Backup | A equipe informou restauração positiva. Registrar tempo, versão, procedimento e conferência de integridade. |
| Dados pessoais | Validar com a instituição a finalidade, acesso, correção e retenção de cada campo. |
| Rate limiter e cache | Planejados; implementação e testes ainda não iniciados. |
| Dependências do Prisma CLI | CLI alinhado a 7.10.1, overrides de `effect` 3.22.1 e `mysql2` 3.25.0. A equipe informou `npm audit` sem vulnerabilidades. |

O passo a passo está em [Guia de verificação](GUIA_PENDENCIAS_API.md). Nenhuma migration foi criada ou aplicada nesta etapa.

## Controle de acesso por conferência

- Implementado o filtro de famílias por conferência para contas comuns, com acesso global para administradores. Visitas e destinação de estoque a famílias usam a mesma verificação.
- Os testes unitários usam um banco simulado. A equipe informou os resultados HTTP abaixo; data, versão e evidências individuais ainda devem ser registradas.
- O responsável pelo projeto informou resultado positivo no teste de permissão administrativa. Os status HTTP e a evidência de estado não foram fornecidos nesta etapa.

### Testes HTTP de acesso a famílias — resultados informados pela equipe

| Teste | Resultado informado | Situação |
| --- | --- | --- |
| 1. Listar famílias da própria conferência | 200, somente famílias da conferência do usuário | Pass informado |
| 2. Consultar família de outra conferência | 404 | Pass informado |
| 3. Editar família de outra conferência | 404 | Pass informado |
| 4. Arquivar família de outra conferência | 404 | Pass informado |
| 5. Administrador consulta família | 200 | Pass informado |
| 6. Consultar visitas de outra família | 404 | Pass informado |
| 7. Registrar visita em outra família | 404 | Pass informado |
| 8. Saída destinada a família | Restrita à própria conferência, conforme relato | Pass informado; rota relatada `POST /api/stock/exists` diverge da rota implementada `POST /api/stock/exits`. Confirmar caminho e status HTTP da execução. |
| 9, 10 e 11 | Planejados | Planned; registrar o cenário e a evidência individual ao executar |

Registrar data, versão testada e evidências HTTP no Notion. Para alterações negadas, conferir também se os registros permaneceram intactos.
