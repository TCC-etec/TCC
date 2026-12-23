# Revisão de manutenção da API

## Resultados e relatos da equipe

- O serviço de cadastros delega aos serviços específicos, eliminando a implementação duplicada.
- A equipe informou que o teste de dados de pedidos de evento foi corrigido e passou. Registrar o resultado do comando e o commit junto à evidência.
- A equipe adicionou `PATCH /api/stock/products/:id` e `POST /api/stock/products/:id/reconciliations`. A edição altera nome ou unidade; a reconciliação registra a contagem física e a diferença no histórico.
- A persistência dos registros foi confirmada pela equipe no teste funcional informado. Manter os IDs fictícios, os resultados e a versão testada na evidência.

## Pendências

| Trabalho | Estado |
| --- | --- |
| Rollback de distribuição em banco isolado | A fazer |
| Desempenho com volume representativo | A planejar |
| Restauração de backup | A fazer |
| Estornos | Pendente de implementação |
| Auditoria de decisões e reconciliações no banco | Pendente de evidência integrada |

## Roteiro de rollback

1. Criar um banco de teste separado, com dados fictícios e migrations revisadas.
2. Registrar o saldo inicial de um produto e preparar uma entrega fictícia.
3. Em um teste de integração, simular uma falha depois da criação do movimento e antes da conclusão da entrega.
4. Consultar movimento, entrega e saldo após a falha. Nenhum registro parcial deve permanecer e o saldo deve ser igual ao inicial.
5. Registrar comando, ambiente, versão e resultado. O cenário exige um teste automatizado com falha simulada.

## Roteiro de restauração

Preparar uma cópia controlada em ambiente separado, restaurar os dados fictícios, comparar contagens e saldos e registrar o tempo decorrido. Confirmar a frequência e retenção com a equipe antes de definir a política operacional.

## Limites

Esta atualização registra os relatos da equipe. Não executa migrations, operações de escrita, restauração ou teste de rollback. A revisão de segurança permanece com o responsável específico.
