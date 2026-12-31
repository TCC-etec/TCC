# Backup e recuperação

## Estado

A instituição solicitou backup trimestral. A equipe informou criação de backup e restauração positiva em etapas anteriores. Não foram encontrados nesta revisão uma cópia local identificada, um procedimento completo de restauração ou medidas de perda e tempo. O teste de rollback da distribuição em banco isolado, também informado como Pass, não é um teste de restauração de backup.

Existe configuração de `TEST_DATABASE_URL` distinta de `DATABASE_URL`. Isso não comprova isolamento físico ou lógico. Nenhuma restauração foi executada nesta revisão. Não houve alteração de banco.

## Avaliação da frequência

Uma cópia apenas a cada trimestre pode deixar quase três meses de alterações sem recuperação se não houver outra proteção. Confirmar no painel do Neon o plano contratado, a janela de recuperação e os recursos efetivamente habilitados. Definir com a instituição

- RPO — perda máxima aceitável de dados, em tempo.
- RTO — tempo máximo aceitável até o serviço voltar.
- Retenção — por quanto tempo manter cópias, acesso autorizado e descarte.
- Frequência de cópia e verificação compatível com RPO/RTO. O acompanhamento trimestral pode coexistir com cópias mais frequentes após aprovação.

## Restauração controlada

1. Identificar a cópia autorizada, data, versão da aplicação e migrations. Confirmar que ela contém apenas dados sintéticos para este ensaio.
2. Criar um destino isolado no Neon e conferir no painel projeto, branch e banco. Não usar produção. Não confiar apenas na diferença entre URLs.
3. Seguir o procedimento de restauração do tipo de cópia e do plano contratado. Guardar credenciais fora do Git e não executar reset no banco de origem.
4. Medir o tempo desde o início da recuperação até a API conseguir consultar o destino. Conferir migrations, contagens e registros sintéticos, saldos e fluxos críticos.
5. Registrar data, versão, origem e destino identificados sem credenciais, procedimento, duração, integridade, resultado e responsável. Comparar com RPO/RTO aprovados.

## Evidência a completar

| Campo | Estado |
| --- | --- |
| Cópia, data e versão | A registrar |
| Destino isolado confirmado | A registrar |
| Procedimento e integridade | Pass anterior informado; detalhes a registrar |
| RPO, RTO e retenção aprovados | A definir |
| Tempo medido e responsável | A registrar |
