# Plano final da primeira versão da API

## Situação em 24/12/2026

O commit [9afdd2e](https://github.com/TCC-etec/TCC/commit/9afdd2e) reúne decisão e consulta de eventos, estornos, relatório mensal e controle de acesso familiar por conferência. A equipe informou resultados positivos de estornos, decisões de eventos, rollback e restauração. A captura de [rollback](images/evidencia-rollback-distribuicao.png) mostra o teste de distribuição aprovado.

Na última execução local, typecheck e build passaram, com 33 testes aprovados e um teste de integração ignorado por padrão. A execução de integração exige banco isolado e ativação explícita.

### Próximas verificações

1. Consolidar as evidências dos [testes](LACUNAS_REVISAO.md). A equipe informou aprovação dos testes 1 a 10 e criação de backup no teste 11. A carga do teste 10 não observou 429; o bloqueio por limite é coberto por teste automatizado separado.
2. Registrar data, versão, procedimento e tempo da restauração de backup e dos testes manuais.
3. Registrar os códigos HTTP e erros da carga medida para caracterizar o resultado. A auditoria de eventos passou conforme relato; a auditoria de reconciliação continua pendente.
4. Confirmar com a instituição retenção, correção e remoção de dados. Preparar treinamento e operação antes de usar dados oficiais.

As seções seguintes preservam o planejamento anterior para histórico.

## Verificação desta etapa

`npm run db:generate`, `npm run typecheck`, `npm test` e `npm run build` passaram nesta sequência de trabalho. A suíte executou 21 testes unitários. Os resultados manuais anteriores de bolsas e estoque foram informados pela equipe e devem manter suas evidências no Notion.

O cálculo de saldo agora é compartilhado pela consulta e pela reconciliação. Foram adicionados testes de entradas, saídas e ajustes com sinal. A consolidação de bolsas rejeita quantidades acima da capacidade da coluna antes da gravação.

Os testes automatizados desta etapa cobrem validações e cálculos. Não foi executada regressão HTTP completa ou teste de persistência nesta etapa. A revisão de segurança requer responsável específico e permanece pendente.

## Ordem das próximas entregas

O serviço interno e as rotas administrativas de decisão de eventos estão implementados. As rotas de listagem de pedidos e decisão exigem `ADMIN`. Os testes integrados de aprovação, recusa, persistência e auditoria continuam pendentes.

1. Testar a decisão de eventos com contas distintas, verificar publicação após aprovação, recusa, registro da decisão e auditoria. A rota exige `ADMIN`.
2. Verificar em banco de teste a reconciliação disponível em `POST /api/stock/products/:id/reconciliations` e os estornos implementados, preservando movimentos e auditoria.
3. Conferir a auditoria dos fluxos restantes e a consistência entre movimentos, entregas e alertas.
4. Executar integração em banco isolado com dados fictícios. Cobrir rollback de entrega com falha simulada, concorrência de saldo e persistência. Registrar versões e resultados.
5. Completar a referência de endpoints e exemplos conforme os fluxos finais. Atualizar o acompanhamento e o material do TCC.
6. Definir retenção, frequência de backup, perda máxima tolerada e tempo de recuperação. Executar restauração isolada e registrar evidência. Preparar treinamento e suporte com a instituição.
7. Revisar os critérios de entrega e consolidar as evidências antes de liberar dados oficiais.

## Referências

- [Endpoints](API_ENDPOINTS.md)
- [Acompanhamento](ACOMPANHAMENTO.md)
- [Eventos e visitas](EVENTOS_E_VISITAS.md)
- [Estoque](ESTOQUE_E_EVIDENCIAS.md)
- [Bolsas](BOLSAS_E_EVIDENCIAS.md)

## Atualização da revisão de segurança

A revisão estática das rotas confirmou autenticação nas rotas de negócio e verificações `checkRole("ADMIN")` nas operações administrativas, inclusive na decisão de eventos. Isso registra a proteção encontrada no código; não substitui os testes HTTP e de persistência que continuam planejados.

O rate limiter e o cache estão implementados e cobertos por testes locais. Veja [configuração](CONTAS_RATE_LIMIT_CACHE.md). Após `npm audit fix --force`, o Prisma CLI foi alinhado a 7.10.1, mesma versão do cliente e adaptador instalados. Overrides para `effect` 3.22.1 e `mysql2` 3.25.0 fizeram `npm audit` retornar zero vulnerabilidades. `npx prisma -v`, typecheck e build passaram; a suíte de testes não foi executada nesta atualização.
