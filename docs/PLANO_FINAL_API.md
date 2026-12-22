# Plano final da primeira versão da API

## Verificação desta etapa

`npm run db:generate`, `npm run typecheck`, `npm test` e `npm run build` passaram nesta sequência de trabalho. A suíte executou 21 testes unitários. Os resultados manuais anteriores de bolsas e estoque foram informados pela equipe e devem manter suas evidências no Notion.

O cálculo de saldo agora é compartilhado pela consulta e pela reconciliação. Foram adicionados testes de entradas, saídas e ajustes com sinal. A consolidação de bolsas rejeita quantidades acima da capacidade da coluna antes da gravação.

Os testes automatizados desta etapa cobrem validações e cálculos. Não foi executada regressão HTTP completa ou teste de persistência nesta etapa. A revisão de segurança requer responsável específico e permanece pendente.

## Ordem das próximas entregas

O serviço interno de decisão de eventos foi implementado nesta etapa. A integração administrativa, a rota e os testes de persistência continuam pendentes.

1. Concluir a decisão de eventos, publicação após aprovação e registro de decisão. O quórum institucional é uma das três contas responsáveis. Encaminhar a verificação dos controles de acesso à equipe responsável.
2. Disponibilizar a reconciliação e os estornos previstos, preservando movimentos e registros de auditoria. A lógica interna de reconciliação existe, sem rota disponível.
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
