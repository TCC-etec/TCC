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
- `npm test` com 33 testes aprovados e um ignorado na execução padrão. O teste de rollback requer ativação explícita e banco isolado.
- `git diff --check` sem erros de espaços.
- Consulta anterior de relatório de 2026 no ambiente configurado, somente leitura, em cinco execuções. Tempos observados de 2290, 482, 477, 468 e 473 ms. A primeira pode incluir conexão. Não é teste de carga nem garantia de desempenho em produção.

## Ainda precisa de evidência ou decisão

| Item | Situação |
| --- | --- |
| Estorno e reconciliação | A equipe informou estorno positivo. Registrar evidência de saldo, auditoria e permissões. |
| Eventos | A equipe informou aprovação e recusa positivas. Registrar a versão e a evidência da publicação. |
| Distribuição | A equipe informou rollback positivo. Veja [captura](images/evidencia-rollback-distribuicao.png). |
| Desempenho | Medir com volume representativo e usuários simultâneos antes da entrega. |
| Backup | Pass informado para restauração do Neon em 2 minutos, com todos os dados preservados. Registrar versão, procedimento e destino isolado. |
| Dados pessoais | Validar com a instituição a finalidade, acesso, correção e retenção de cada campo. |
| Rate limiter e cache | Implementados e testados localmente. Veja [detalhes](CONTAS_RATE_LIMIT_CACHE.md). |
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
| 8. Saída destinada a família | Restrita à própria conferência, conforme relato | Pass informado e restrição confirmada pela equipe. A rota de saída é `POST /api/stock/exits`; anexar a execução correspondente. |
| 9. Movimentações simultâneas | Pass informado | Pass; registrar evidência dos saldos e operações |
| 10. Desempenho | GET relatório: 4309 requisições, média 2,07 ms. POST login: 4311 requisições, média 1,97 ms. A equipe informou que todas passaram e não observou 429. | Pass informado; a equipe confirmou registro de códigos HTTP, duração e concorrência |
| 11. Backup | Backup criado, conforme relato | Pass para criação; registrar evidência de restauração separadamente |

### Auditoria

- Eventos — Pass informado. Registrar versão e evidência de autoria, decisão e horário.
- Reconciliação — ToDo informado. Verificar autoria, ajuste de saldo e encerramento do alerta.
- A equipe informou consolidação das evidências de saldo, estornos, alertas e permissões. A autoria e o encerramento do alerta na reconciliação devem constar dessas evidências para fechar a auditoria específica.

Registrar data, versão testada e evidências HTTP no Notion. Para alterações negadas, conferir também se os registros permaneceram intactos.

## Limites e cache

A suíte local passou 33 testes e ignorou um teste de integração de banco. Os testes locais incluem 429 no login e invalidação do cache. A carga manual relatada não verificou o bloqueio por limite. Contadores e cache são locais ao processo. Veja [contas, limites e cache](CONTAS_RATE_LIMIT_CACHE.md).

Desativação administrativa, rejeição 401 do token anterior e 403 para conta comum tiveram Pass informado no Postman. A integração automatizada com banco isolado também teve Pass informado pela equipe.
