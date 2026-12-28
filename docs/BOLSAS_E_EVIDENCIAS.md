# Bolsas e entregas

Consulte [Endpoints](API_ENDPOINTS.md) para as operações CRUD, entradas e efeitos de cada rota.

## Rotas

| Método | Caminho | Operação |
| --- | --- | --- |
| GET, POST | `/api/bags/templates` | Listar e cadastrar modelos |
| GET, PATCH | `/api/bags/templates/:id` | Consultar e editar modelo |
| POST | `/api/bags/templates/:id/archive` | Arquivar modelo |
| POST | `/api/bags/distributions` | Registrar entrega |
| GET | `/api/bags/distributions` | Consultar até 100 entregas recentes |
| GET | `/api/bags/distributions/:id` | Consultar uma entrega |

Modelos contêm produtos e quantidades sugeridas. A entrega aceita um modelo, itens avulsos ou ambos e um único destinatário, indicado por `familyId`, `memberId` ou `organizationId`.

Produtos repetidos entre modelo e avulsos são consolidados em uma única linha de saída. A entrega, a saída, os alertas de saldo negativo e a auditoria são gravados na mesma transação. A data e o responsável são registrados no servidor. A regra de idade do estoque também se aplica à entrega.

Ao editar a composição, itens retirados são desativados para preservar vínculos históricos. A migration `20261220120000_bag_member_recipient` adiciona o destinatário membro e a marca de atividade dos itens. A migration não foi aplicada ao banco nesta etapa.

## Exemplo de entrega

```json
{
  "templateId": "UUID_DO_MODELO",
  "familyId": "UUID_DA_FAMILIA",
  "extraItems": [{ "productId": "UUID_DO_PRODUTO", "quantity": 0.5 }]
}
```

Substitua os identificadores por registros fictícios existentes no ambiente de desenvolvimento.

## Evidências

- `npm run db:generate`, `npm run typecheck`, `npm test` e `npm run build` passaram.
- Os 17 testes incluem validação de modelos, destinatário único e consolidação de quantidades.
- A equipe informou resultado positivo no teste de rollback em banco isolado. A evidência está em [captura do teste](images/evidencia-rollback-distribuicao.png). O arquivo de teste é `tests/distribution-rollback.integration.test.ts`.
- A consulta de entregas informa o vínculo de estorno do movimento. Destinos familiares exigem acesso à conferência, exceto para administradores.
