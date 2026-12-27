
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ActivityIndicator,
    Pressable,
    ScrollView,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { buscarMovimentacoes } from '../../services/dashboardServices';
import {
    DadosMovimentacao,
    Unidade,
} from '../../types/movimentacoes';

import styles from '../graficoEstoque/style';

const nomesMeses = [
    'Jan', 'Fev', 'Mar', 'Abr',
    'Mai', 'Jun', 'Jul', 'Ago',
    'Set', 'Out', 'Nov', 'Dez',
];

export default function GraficoEstoque() {
    const [dados, setDados] = useState<DadosMovimentacao | null>(null);
    const [unidade, setUnidade] = useState<Unidade>('KG');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function carregarDados() {
            try {
                setCarregando(true);
                setErro('');

                const resposta = await buscarMovimentacoes(
                    controller.signal
                );

                setDados(resposta);
            } catch (error: unknown) {
                if (
                    error instanceof Error &&
                    error.name !== 'AbortError'
                ) {
                    setErro(
                        'Não foi possível carregar as movimentações.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarDados();

        return () => controller.abort();
    }, []);

    if (carregando) {
        return (
            <View style={styles.centralizado}>
                <ActivityIndicator
                    size="large"
                    color="#2563eb"
                />
                <Text>Carregando estoque...</Text>
            </View>
        );
    }

    if (erro || !dados) {
        return (
            <View style={styles.centralizado}>
                <Text style={styles.erro}>
                    {erro || 'Nenhum dado disponível.'}
                </Text>
            </View>
        );
    }

    const entradas = dados.months.map(item => ({
        value: Number(item.quantities[unidade].entries),
        label: nomesMeses[item.month - 1],
    }));

    const saidas = dados.months.map(item => ({
        value: Number(item.quantities[unidade].exits),
        label: nomesMeses[item.month - 1],
    }));

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>
                Movimentação do Estoque
            </Text>

            <Text style={styles.subtitulo}>
                Entradas e saídas de produtos em {dados.year}
            </Text>

            <View style={styles.unidades}>
                {(['KG', 'L', 'ML', 'UNIT'] as Unidade[]).map(item => (
                    <Pressable
                        key={item}
                        onPress={() => setUnidade(item)}
                        style={[
                            styles.botaoUnidade,
                            unidade === item && styles.unidadeAtiva,
                        ]}
                    >
                        <Text
                            style={[
                                styles.textoUnidade,
                                unidade === item && styles.textoAtivo,
                            ]}
                        >
                            {item}
                        </Text>
                    </Pressable>
                ))}
            </View>

            <View style={styles.legenda}>
                <Text style={styles.entrada}>
                    ● Entrada
                </Text>

                <Text style={styles.saida}>
                    ● Saída
                </Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
            >
                <LineChart
                    data={entradas}
                    data2={saidas}
                    color="#2563eb"
                    color2="#93c5fd"
                    thickness={2}
                    thickness2={2}
                    curved
                    hideDataPoints
                    hideRules
                    height={180}
                    spacing={35}
                    initialSpacing={15}
                    endSpacing={15}
                    noOfSections={4}
                    yAxisTextStyle={styles.textoEixo}
                    xAxisLabelTextStyle={styles.textoEixo}
                    formatYLabel={value => String(Number(value))}
                />
            </ScrollView>
        </View>
    );
}
