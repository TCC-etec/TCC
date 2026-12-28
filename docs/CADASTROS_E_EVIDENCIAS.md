# Cadastros e evidências do TCC

## Entregas

As rotas de conferências, membros, cargos e famílias estão em `src/routes/registry.routes.ts`. Os formatos de entrada estão em `src/validators/registry.validator.ts`. A referência de métodos, caminhos e efeitos está em [Endpoints](API_ENDPOINTS.md).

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

A equipe informou resultado positivo dos testes HTTP de acesso familiar 1 a 8. A listagem de uma conta comum retorna 200 com famílias da própria conferência. Consulta, edição e arquivamento de família de outra conferência retornaram 404. O administrador consultou a família com 200. Visitas e saída destinada a família também respeitaram o escopo. Consulte [resultados](LACUNAS_REVISAO.md) para os detalhes e testes 9 a 11 planejados.

- Cinco testes de validação passaram com dados fictícios. Cobrem nome de conferência, campos de membro, período de cargo, integrantes e valores familiares e limites de paginação.
- A geração do Prisma, o build e a verificação de tipos passaram na revisão mais recente registrada em [Plano final](PLANO_FINAL_API.md). O erro de compilação citado em uma etapa anterior foi superado.
- Os fluxos de persistência dos novos cadastros e as respostas HTTP completas ainda precisam de verificação integrada em ambiente de desenvolvimento. Não foi executada migration nesta etapa.
- O workflow de backend passa a executar `npm test` além das verificações de tipos e build.

## Pendências

- Verificar os fluxos integrados com dados fictícios, inclusive vínculos, arquivamento e paginação.
- Registrar as evidências finais e atualizar a lista em [Acompanhamento](ACOMPANHAMENTO.md).
