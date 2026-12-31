import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ScrollView,
    Text,
    View,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import { styles } from './style';
import { Header } from '../../components/header';
import { SearchInput } from '../../components/searchInput/index';
import { Unidade } from '../../types/movimentacoes';

export type StatusItem = 'disponivel' | 'baixo' | 'critico';

export type ItemEstoque = {
    id: string | number;
    produto: string;
    quantidade: number;
    unidade?: Unidade;
    status: StatusItem;
};

type StatusFiltro = 'todos' | StatusItem;
type OrdemQuantidade = 'padrao' | 'menor' | 'maior';

const OPCOES_STATUS: { label: string; value: StatusFiltro }[] = [
    { label: 'Todos', value: 'todos' },
    { label: 'Disponível', value: 'disponivel' },
    { label: 'Baixo', value: 'baixo' },
    { label: 'Crítico', value: 'critico' },
];

const OPCOES_QUANTIDADE: { label: string; value: OrdemQuantidade }[] = [
    { label: 'Qtd: Padrão', value: 'padrao' },
    { label: 'Menor qtd.', value: 'menor' },
    { label: 'Maior qtd.', value: 'maior' },
];

export default function Estoque() {
    const [busca, setBusca] = useState('');
    const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('todos');
    const [ordemQuantidade, setOrdemQuantidade] = useState<OrdemQuantidade>('padrao');

    const [loadingBusca, setLoadingBusca] = useState(false);
    const [erroBusca, setErroBusca] = useState(false);

    const [itens, setItens] = useState<ItemEstoque[]>([]);

    function getStatusConfig(status: StatusItem) {
        switch (status) {
            case 'disponivel':
                return { label: 'Disponível', style: styles.statusDisponivel };
            case 'baixo':
                return { label: 'Baixo', style: styles.statusBaixo };
            case 'critico':
                return { label: 'Crítico', style: styles.statusCritico };
        }
    }

    useEffect(() => {
        const termo = busca.trim();
        const controller = new AbortController();

        const timer = setTimeout(() => {
            setErroBusca(false);
            setLoadingBusca(false);
        }, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [busca, statusFiltro, ordemQuantidade]);

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <Header title="Controle de estoque" initials="IA" />

            <ScrollView>
                <View style={styles.container}>

                    <Text style={styles.h2}>Acompanhe os itens e movimentações do estoque.</Text>

                    <View style={styles.searchInput}>

                        <SearchInput
                            value={busca}
                            onChangeText={setBusca}
                            placeholder="Buscar item no estoque..."
                        />

                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filtroRow}
                    >

                        {OPCOES_STATUS.map((opcao) => {
                            const ativo = statusFiltro === opcao.value;

                            return (
                                <Pressable
                                    key={opcao.value}
                                    onPress={() => setStatusFiltro(opcao.value)}
                                    style={[styles.chip, ativo && styles.chipAtivo]}
                                >

                                    <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                                        {opcao.label}
                                    </Text>

                                </Pressable>
                            );
                        })}

                    </ScrollView>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filtroRow}
                    >

                        {OPCOES_QUANTIDADE.map((opcao) => {
                            const ativo = ordemQuantidade === opcao.value;

                            return (
                                <Pressable
                                    key={opcao.value}
                                    onPress={() => setOrdemQuantidade(opcao.value)}
                                    style={[styles.chip, ativo && styles.chipAtivo]}
                                >

                                    <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                                        {opcao.label}
                                    </Text>

                                </Pressable>
                            );
                        })}

                    </ScrollView>

                    {loadingBusca && <ActivityIndicator size="small" />}
                    {erroBusca && <Text>Não foi possível atualizar os filtros.</Text>}

                    <View style={styles.article}>

                        <View style={styles.tabelaHeader}>

                            <Text style={[styles.tabelaTextHeader, styles.colProduto]}>PRODUTO</Text>
                            <Text style={[styles.tabelaTextHeader, styles.colQuantidade]}>QUANTIDADE</Text>
                            <Text style={[styles.tabelaTextHeader, styles.colStatus]}>STATUS</Text>

                        </View>

                        <View style={styles.listaCaixa}>

                            {itens.map((item) => {
                                const statusInfo = getStatusConfig(item.status);

                                return (
                                    <View key={item.id} style={styles.caixaItem}>

                                        <View style={styles.colProduto}>

                                            <Text style={styles.produtoTexto} numberOfLines={2}>
                                                {item.produto}
                                            </Text>

                                        </View>

                                        <View style={styles.colQuantidade}>

                                            <Text style={styles.quantidadeTexto}>
                                                {item.quantidade} {item.unidade ?? 'UNIT'}
                                            </Text>

                                        </View>

                                        <View style={styles.colStatus}>

                                            <Text style={[styles.statusTexto, statusInfo.style]}>
                                                {statusInfo.label}
                                            </Text>

                                        </View>

                                    </View>
                                );
                            })}

                        </View>

                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
}