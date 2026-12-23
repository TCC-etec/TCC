const API_URL = 'http://SEU_IP:3000';

export async function buscarMovimentacoes(signal?: AbortSignal) {
    const resposta = await fetch(
        `${API_URL}/dashboard/movimentacoes`,
        { signal }
    );

    if (!resposta.ok) {
        throw new Error('Erro ao buscar movimentações');
    }

    const dados = await resposta.json();

    return dados;
}