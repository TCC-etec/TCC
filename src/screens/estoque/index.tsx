import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './style';
import { Header } from '../../components/header';
import { buscarMovimentacoes } from '../../services/dashboardServices';
import graficoEstoque from '../../components/graficoEstoque/index';
import GraficoEstoque from '../../components/graficoEstoque/index';

type Indicadores = {
    residuosColetadosKg: number;
    itensEstoque: number;
    usuariosAtivos: number;
    eventosFuturos: number;
    alertasEstoque: number;
};

type AtividadeRecente = {
    id: string | number;
    titulo: string;
    data: string;
};

type UltimoCadastro = {
    id: string | number;
    nome: string;
    subtitulo?: string;
    data: string;
};

export default function Dashboard() {
    const [indicadores, setIndicadores] = useState<Indicadores | null>(null);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(false);

    const [atividades, setAtividades] = useState<AtividadeRecente[]>([]);
    const [cadastros, setCadastros] = useState<UltimoCadastro[]>([]);
    const [loadingListas, setLoadingListas] = useState(true);
    const [erroListas, setErroListas] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function carregarIndicadores() {
            try {
                setLoading(true);
                setErro(false);


                const apiUrl =
                    (globalThis as { process?: { env?: Record<string, string | undefined> } })
                        .process?.env?.EXPO_PUBLIC_API_URL ?? '';

                if (!apiUrl) {
                    throw new Error('EXPO_PUBLIC_API_URL não configurada');
                }

                const response = await fetch(`${apiUrl}/dashboard/indicadores`, {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error('Falha na requisição');
                }

                const data: Indicadores = await response.json();
                setIndicadores(data);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setErro(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        carregarIndicadores();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function carregarListas() {
            try {
                setLoadingListas(true);
                setErroListas(false);

                const apiUrl =
                    (globalThis as { process?: { env?: Record<string, string | undefined> } })
                        .process?.env?.EXPO_PUBLIC_API_URL ?? '';

                if (!apiUrl) {
                    throw new Error('EXPO_PUBLIC_API_URL não configurada');
                }

                const [resAtividades, resCadastros] = await Promise.allSettled([
                    fetch(`${apiUrl}/dashboard/atividades-recentes`, { signal: controller.signal }),
                    fetch(`${apiUrl}/dashboard/ultimos-cadastros`, { signal: controller.signal }),
                ]);

                if (resAtividades.status === 'fulfilled' && resAtividades.value.ok) {
                    const dataAtividades: unknown = await resAtividades.value.json();
                    if (Array.isArray(dataAtividades) && !controller.signal.aborted) {
                        setAtividades(dataAtividades as AtividadeRecente[]);
                    }
                }

                if (resCadastros.status === 'fulfilled' && resCadastros.value.ok) {
                    const dataCadastros: unknown = await resCadastros.value.json();
                    if (Array.isArray(dataCadastros) && !controller.signal.aborted) {
                        setCadastros(dataCadastros as UltimoCadastro[]);
                    }
                }

                const atividadesFalhou =
                    resAtividades.status === 'rejected' || !resAtividades.value.ok;
                const cadastrosFalhou =
                    resCadastros.status === 'rejected' || !resCadastros.value.ok;

                if (atividadesFalhou && cadastrosFalhou) {
                    throw new Error('Falha ao carregar listas');
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setErroListas(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingListas(false);
                }
            }
        }

        carregarListas();
        return () => controller.abort();
    }, []);

    const valorColetados = loading
        ? '...'
        : erro || !indicadores
            ? '--'
            : `${indicadores.residuosColetadosKg.toLocaleString('pt-BR')} kg`;

    const valorEstoque = loading
        ? '...'
        : erro || !indicadores
            ? '--'
            : `${indicadores.itensEstoque.toLocaleString('pt-BR')} pç`;

    const valorUsuarios = loading
        ? '...'
        : erro || !indicadores
            ? '--'
            : indicadores.usuariosAtivos.toLocaleString('pt-BR');

    const valorEventos = loading
        ? '...'
        : erro || !indicadores
            ? '--'
            : indicadores.eventosFuturos.toLocaleString('pt-BR');

    const valorAlertas = loading
        ? '...'
        : erro || !indicadores
            ? '--'
            : indicadores.alertasEstoque.toLocaleString('pt-BR');

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <Header title="Dashboard" initials="IA" />

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>

                <View style={styles.container}>
                    <Text style={styles.h2}>Indicadores</Text>

                    <View style={styles.article}>

                        <View style={styles.coletados}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circle} />
                                <Text style={styles.value}>{valorColetados} Kg</Text>

                            </View>

                            <Text style={styles.h3}>Resíduos coletados</Text>

                        </View>

                        <View style={styles.estoque}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circle} />
                                <Text style={styles.value02}>{valorEstoque} Pç</Text>

                            </View>

                            <Text style={styles.h3}>Itens no estoque</Text>

                        </View>

                        <View style={styles.usuariosAtivos}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circle} />
                                <Text style={styles.value}>{valorUsuarios}</Text>

                            </View>

                            <Text style={styles.h3}>Usuários ativos</Text>

                        </View>

                        <View style={styles.eventosFuturos}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circle} />
                                <Text style={styles.value02}>{valorEventos}</Text>

                            </View>

                            <Text style={styles.h3}>Eventos futuros</Text>

                        </View>

                        <View style={styles.alertasEstoque}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circleAlertas} />
                                <Text style={styles.value03}>{valorAlertas}</Text>

                            </View>

                            <Text style={styles.h3}>Alertas de estoque</Text>

                        </View>

                        <View>

                            <GraficoEstoque />

                        </View>

                        <View style={styles.infoAdicionais}>

                            <View style={styles.atividadesRecente}>
                                <Text style={styles.h2}>Atividades recentes</Text>

                                {loadingListas ? (
                                    <ActivityIndicator />
                                ) : erroListas && atividades.length === 0 ? (
                                    <Text>Não foi possível carregar</Text>
                                ) : atividades.length === 0 ? (
                                    <Text>Nenhuma atividade recente</Text>
                                ) : (
                                    atividades.map((item) => (
                                        <View key={item.id}>
                                            <Text>{item.titulo}</Text>
                                            <Text>{new Date(item.data).toLocaleDateString('pt-BR')}</Text>
                                        </View>
                                    ))
                                )}

                            </View>

                            <View style={styles.ultimosCadastros}>
                                <Text style={styles.h2}>Últimos cadastros</Text>

                                {loadingListas ? (
                                    <ActivityIndicator />
                                ) : erroListas && cadastros.length === 0 ? (
                                    <Text>Não foi possível carregar</Text>
                                ) : cadastros.length === 0 ? (
                                    <Text>Nenhum cadastro recente</Text>
                                ) : (
                                    cadastros.map((item) => (
                                        <View key={item.id}>
                                            <Text>{item.nome}</Text>
                                            {item.subtitulo ? <Text>{item.subtitulo}</Text> : null}
                                            <Text>{new Date(item.data).toLocaleDateString('pt-BR')}</Text>
                                        </View>
                                    ))
                                )}

                            </View>

                        </View>

                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}