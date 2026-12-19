# Cadastros e evidências do TCC

## Entregas

As rotas de conferências, membros, cargos e famílias estão em `src/routes/registry.routes.ts`. As regras estão em `src/services/registry.service.ts` e os formatos de entrada em `src/validators/registry.validator.ts`.

| Recurso | Operações |
| --- | --- |
| Conferências | Listar, consultar, cadastrar, editar e arquivar |
| Membros | Listar, consultar, cadastrar, editar, arquivar e vincular a uma conferência |
| Cargos do Conselho | Registrar vínculo com período e encerrar vínculo vigente |
| Famílias | Listar, consultar, cadastrar com integrantes, editar e arquivar |
| Pesquisa | `search`, `page`, `limit` e `includeArchived` nas listagens. Membros e famílias aceitam `conferenceId` |

## Decisões para a documentação final

- Cada membro pertence a uma conferência. O cadastro de membro não cria uma conta de acesso.
- O histórico de cargos mantém início e fim. Períodos sobrepostos do mesmo cargo para o mesmo membro são recusados.
- Famílias mantêm integrantes em tabela própria. A idade pode ser calculada pela data de nascimento.
- O cadastro familiar e seus integrantes são gravados na mesma transação.
- Arquivar preserva o histórico. Conferências com membros ou famílias ativos não podem ser arquivadas até resolver os vínculos.
- Alterações de cadastro são registradas em `AuditLog` com autor, ação e identificador. Dados pessoais não são copiados para o log.
- Listagens têm limite de 100 registros por página e ordenação estável. A pesquisa usa nome e CPF para membros, e endereço ou nome de integrante para famílias.

## Verificações

- Cinco testes de validação passaram com dados fictícios. Cobrem nome de conferência, campos de membro, período de cargo, integrantes e valores familiares e limites de paginação.
- O build e a verificação de tipos encontram um erro preexistente em `src/app.ts` pela ausência de `CORS_ORIGINS` no tipo de ambiente. A compilação completa permanece pendente.
- Os fluxos de persistência dos novos cadastros e as respostas HTTP completas ainda precisam de verificação integrada em ambiente de desenvolvimento. Não foi executada migration nesta etapa.
- O workflow de backend passa a executar `npm test` além das verificações de tipos e build.

## Pendências

- Corrigir a incompatibilidade de configuração que impede a compilação.
- Verificar os fluxos integrados com dados fictícios, inclusive vínculos, arquivamento e paginação.
- Registrar as evidências finais e atualizar a lista em [Acompanhamento](ACOMPANHAMENTO.md).
