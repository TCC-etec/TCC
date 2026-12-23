import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './style';
import { Header } from '../../components/header';
import { buscarMovimentacoes } from '../../services/dashboardServices';

type Indicadores = {
    residuosColetadosKg: number;
    itensEstoque: number;
    usuariosAtivos: number;
    eventosFuturos: number;
    alertasEstoque: number;
};

export default function Dashboard() {
    const [indicadores, setIndicadores] = useState<Indicadores | null>(null);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(false);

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
                                <Text style={styles.value}>{valorColetados}</Text>

                            </View>

                            <Text style={styles.h3}>Resíduos coletados</Text>

                        </View>

                        <View style={styles.estoque}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>

                                <Ionicons name="ellipse" style={styles.circle} />
                                <Text style={styles.value02}>{valorEstoque}</Text>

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
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}