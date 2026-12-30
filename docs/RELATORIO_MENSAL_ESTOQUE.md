# Relatório mensal de estoque

## Consulta

`GET /api/stock/reports/monthly?year=2026`

O ano é opcional. O padrão é o ano atual em `America/Sao_Paulo`. O intervalo aceito vai de 1900 a 9998. A consulta retorna os 12 meses em ordem, incluindo meses sem movimentos.

Cada mês contém `month`, `entries`, `exits`, `donations` e `quantities`. Os três primeiros totais de movimento representam contagens de registros. Doações são um subconjunto das entradas. A seção `quantities` contém os totais por unidade KG, L, ML e UNIT como strings decimais.

Exemplo de um mês

```json
{
  "month": 3,
  "entries": 2,
  "exits": 1,
  "donations": 1,
  "quantities": {
    "KG": { "entries": "12.5", "exits": "4", "donations": "10" },
    "L": { "entries": "0", "exits": "0", "donations": "0" },
    "ML": { "entries": "0", "exits": "0", "donations": "0" },
    "UNIT": { "entries": "0", "exits": "0", "donations": "0" }
  }
}
```

O gráfico pode usar as contagens de entradas e saídas ou selecionar uma unidade para exibir quantidades. Ajustes de reconciliação ficam fora das séries de entrada e saída. Entregas de bolsas contam como saídas. A consulta utiliza o instante de registro no fuso indicado.

## Verificação

Movimentos estornados e suas compensações ficam fora das séries. Um estorno posterior pode alterar totais de meses anteriores. O histórico original continua preservado.

Os testes unitários cobrem meses vazios, unidades distintas, doações, ajustes e virada do ano. A equipe confirmou o funcionamento da consulta. A carga relatada passou, com média de 2,07 ms no GET do relatório; registrar volume, códigos e concorrência antes de extrapolar o resultado. Em volumes grandes, avaliar agregação no PostgreSQL com medições.

## Cache

O relatório é mantido em memória por até 15 segundos por ano consultado, com até 12 entradas. Gravações de estoque confirmadas invalidam o cache local. Em múltiplas instâncias, outra instância pode manter o resultado até a expiração. Veja [configuração](CONTAS_RATE_LIMIT_CACHE.md).
