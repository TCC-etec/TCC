import { DadosMovimentacao } from '../types/movimentacoes';

// ==================================================
// MODO DE DESENVOLVIMENTO
// ==================================================

// true = utiliza dados fictícios
// false = utiliza dados do backend

const usar_dados_ficticios = true;

// ==================================================
// BACKEND
// ==================================================

// QUANDO O BACKEND ESTIVER PRONTO:
//
// 1. Altere USAR_DADOS_FICTICIOS para false.
// 2. Coloque o endereço real do backend.
// 3. Confirme a rota disponibilizada pelo backend.

const API_URL = 'http://SEU_IP:3000';

// ==================================================
// DADOS FICTÍCIOS
// ==================================================

const dadosFicticios: DadosMovimentacao = {
    year: 2026,
    timeZone: 'America/Sao_Paulo',

    months: Array.from({ length: 12 }, (_, index) => {

        const valores = [
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 0, exits: 0, donations: 0 },
            { entries: 8, exits: 8, donations: 3 },
        ];

        const quantidade = valores[index];

        return {
            month: index + 1,

            entries: quantidade.entries,
            exits: quantidade.exits,
            donations: quantidade.donations,

            quantities: {
                KG: {
                    entries: index === 11 ? '48' : '0',
                    exits: index === 11 ? '25.5' : '0',
                    donations: index === 11 ? '3.5' : '0',
                },

                L: {
                    entries: '0',
                    exits: '0',
                    donations: '0',
                },

                ML: {
                    entries: '0',
                    exits: '0',
                    donations: '0',
                },

                UNIT: {
                    entries: '0',
                    exits: '0',
                    donations: '0',
                },
            },
        };
    }),
};

// ==================================================
// FUNÇÃO QUE BUSCA AS MOVIMENTAÇÕES
// ==================================================

export async function buscarMovimentacoes(
    signal?: AbortSignal
): Promise<DadosMovimentacao> {

    // Utiliza os dados fictícios enquanto o backend
    // ainda está sendo desenvolvido.

    if (usar_dados_ficticios) {

        return new Promise((resolve, reject) => {

            const timeout = setTimeout(() => {
                resolve(dadosFicticios);
            }, 500);

            signal?.addEventListener('abort', () => {
                clearTimeout(timeout);

                reject(
                    new DOMException(
                        'Requisição cancelada',
                        'AbortError'
                    )
                );
            }, { once: true });

        });
    }

    // ==================================================
    // CONEXÃO REAL COM O BACKEND
    // ATIVAR QUANDO A API ESTIVER PRONTA
    // ==================================================

    const resposta = await fetch(
        `${API_URL}/dashboard/movimentacoes`,
        { signal }
    );

    if (!resposta.ok) {
        throw new Error('Erro ao buscar movimentações');
    }

    const dados: DadosMovimentacao = await resposta.json();

    return dados;
}