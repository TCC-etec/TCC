# Inventário reproduzível da API

Referência em 31/12/2026. Base de código local revisada a partir de [0555438](https://github.com/TCC-etec/TCC/commit/0555438a0ff5d2ba20556ace68006c4cbb65a026). Alterações locais de documentação podem não estar nesse commit. A leitura de código comprova a existência de definições, não a implantação ou o funcionamento em produção.

## Reproduzir

Na raiz do repositório:

```powershell
git status -sb
git log -5 --format="%h %ad %s" --date=short
node scripts/inventory.mjs
npm run typecheck
npm test
npm run build
```

O script lê os manifests, o schema, os diretórios de migrations e as declarações estáticas de rotas. Não conecta ao banco. O prefixo considera a montagem em `src/app.ts` e `src/routes/registry.routes.ts`. Revise o script se a montagem mudar. Consulte [endpoints](API_ENDPOINTS.md) para os contratos e [evidências](LACUNAS_REVISAO.md) para resultados relatados.

## Estrutura e comandos

- `src/app.ts` e `src/server.ts` iniciam a API. `routes`, `controllers`, `services`, `middlewares`, `validators` e `helpers` separam HTTP, regras e validação.
- `src/db` configura Prisma/Neon; `src/config` valida ambiente. `prisma/schema.prisma` define o modelo, `prisma/migrations` guarda o histórico e `prisma/seed.ts` contém um seed de teste condicionado.
- `tests` contém testes de regras, middleware e cache. A integração de rollback exige `RUN_DB_INTEGRATION=1` e `TEST_DATABASE_URL` isolada. A equipe informou Pass nessa execução. O teste é ignorado por padrão.
- `.github/workflows/backend-ci.yml` instala com npm ci, gera o cliente, verifica tipos, testa e compila em push para Backend e PR para Main.

| Comando | Finalidade |
| --- | --- |
| npm run dev | Servidor com recarga |
| npm run build / npm start | Compilar / iniciar o compilado |
| npm run typecheck / npm test | Verificar tipos / executar suíte |
| npm run db:generate | Gerar cliente Prisma |
| npm run db:migrate | Criar e aplicar migration de desenvolvimento; conferir o banco antes |
| npm run db:seed:test | Seed sintético com ativação e senha externas; exige registros preparatórios |
| npm run db:studio | Abrir interface do Prisma para o banco configurado |

## Migrations versionadas

- `20261215120000_init`
- `20261216184752_create_new_schema`
- `20261218120000_seed_calendars`
- `20261220120000_bag_member_recipient`

Para verificar aplicação no banco correto, confira o destino e use `npx prisma migrate status`. A presença dos arquivos não comprova o estado do banco.

## Rotas e limites

O inventário gerado lista método, caminho e arquivo. Abrange saúde, autenticação, conferências, membros, famílias, visitas, calendários, pedidos de eventos, estoque, relatórios e bolsas. A autenticação é montada no registry para as rotas de negócio. As permissões específicas variam por operação e devem ser verificadas no código.

Há modelos de avisos e organizações no schema. Não foram encontradas rotas próprias de administração desses modelos no inventário. O frontend Expo não está neste repositório. A política de retenção e a rotina de recuperação ainda dependem de decisão operacional. Veja [dados sensíveis](DADOS_SENSIVEIS.md) e [backup](BACKUP_RECUPERACAO.md).

## Histórico relacionado

- [0555438](https://github.com/TCC-etec/TCC/commit/0555438a0ff5d2ba20556ace68006c4cbb65a026) desativação, limites e cache.
- [9afdd2e](https://github.com/TCC-etec/TCC/commit/9afdd2e) acesso familiar por conferência.
- [9445295](https://github.com/TCC-etec/TCC/commit/9445295) reconciliação e atualização de produtos.
- [Histórico da branch](https://github.com/TCC-etec/TCC/commits/Backend/). Nenhum PR específico foi confirmado nesta revisão.
