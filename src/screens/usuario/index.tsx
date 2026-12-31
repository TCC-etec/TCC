import { useState, useEffect, useMemo } from 'react';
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

export type StatusUsuario = 'ativo' | 'pendente' | 'inativo';
type StatusFiltro = 'todos' | StatusUsuario;

export type Usuario = {
    id: string | number;
    nome: string;
    email: string;
    funcao: string;
    status: StatusUsuario;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

const OPCOES_STATUS: { label: string; value: StatusFiltro }[] = [
    { label: 'Todos', value: 'todos' },
    { label: 'Ativo', value: 'ativo' },
    { label: 'Pendente', value: 'pendente' },
    { label: 'Inativo', value: 'inativo' },
];

const CORES_AVATAR = ['#0B57A4', '#1E73BE', '#D6892B', '#3B5E8C', '#475569'];

function normalizar(texto: string) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function getIniciais(nome: string) {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

function getAvatarColor(id: string | number) {
    const chave = String(id);
    let soma = 0;

    for (let i = 0; i < chave.length; i++) {
        soma += chave.charCodeAt(i);
    }

    return CORES_AVATAR[soma % CORES_AVATAR.length];
}

export default function Usuarios() {

    const [busca, setBusca] = useState('');
    const [loadingBusca, setLoadingBusca] = useState(false);
    const [erroBusca, setErroBusca] = useState(false);

    const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('todos');
    const [buscaFuncao, setBuscaFuncao] = useState('');
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);


    useEffect(() => {
        const controller = new AbortController();

        const timer = setTimeout(async () => {
            if (!API_URL) {
                setLoadingBusca(false);
                return;
            }

            setErroBusca(false);
            setLoadingBusca(true);

            try {
                const params = new URLSearchParams();
                if (busca.trim()) params.set('busca', busca.trim());

                if (buscaFuncao.trim()) params.set('funcao', buscaFuncao.trim());

                if (statusFiltro !== 'todos') params.set('status', statusFiltro);

                const query = params.toString();
                const response = await fetch(

                    `${API_URL}/usuarios${query ? `?${query}` : ''}`,
                    {

                        signal: controller.signal,
                        headers: { Accept: 'application/json' },

                    }
                );

                if (!response.ok) {

                    throw new Error(`HTTP ${response.status}`);

                }

                const data: Usuario[] | { data?: Usuario[] } = await response.json();
                const lista = Array.isArray(data) ? data : data.data ?? [];

                if (!controller.signal.aborted) {

                    setUsuarios(lista);

                }
            } catch (err) {

                if ((err as Error).name !== 'AbortError' && !controller.signal.aborted) {

                    setErroBusca(true);

                }

            } finally {

                if (!controller.signal.aborted) {

                    setLoadingBusca(false);

                }
            }
        }, 350);

        return () => {

            clearTimeout(timer);
            controller.abort();

        };

    }, [busca, buscaFuncao, statusFiltro]);

    const usuariosFiltrados = useMemo(() => {
        const termoBusca = normalizar(busca);
        const termoFuncao = normalizar(buscaFuncao);

        return usuarios.filter((usuario) => {
            const bateBusca =
                !termoBusca ||
                normalizar(usuario.nome).includes(termoBusca) ||
                normalizar(usuario.email).includes(termoBusca);

            const bateFuncao =
                !termoFuncao || normalizar(usuario.funcao).includes(termoFuncao);

            const bateStatus =
                statusFiltro === 'todos' || usuario.status === statusFiltro;

            return bateBusca && bateFuncao && bateStatus;
        });
    }, [usuarios, busca, buscaFuncao, statusFiltro]);


    function getStatusConfig(status: StatusUsuario) {
        switch (status) {
            case 'ativo':
                return { label: 'Ativo', style: styles.statusDisponivel };

            case 'pendente':
                return { label: 'Pendente', style: styles.statusBaixo };

            case 'inativo':
                return { label: 'Inativo', style: styles.statusCritico };
        }
    }

    return (

        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <Header title="Usuários" initials="IA" />

            <ScrollView>

                <View style={styles.container}>

                    <Text style={styles.h2}>Gerencie os usuários do sistema.</Text>

                    <View style={styles.searchInput}>

                        <SearchInput
                            value={busca}
                            onChangeText={setBusca}
                            placeholder="Buscar por nome ou e-mail..."
                        />

                    </View>

                    <View style={styles.searchInput}>

                        <SearchInput
                            value={buscaFuncao}
                            onChangeText={setBuscaFuncao}
                            placeholder="Filtrar por função (ex.: DECOM, Tesoureiro)..."
                            iconName="briefcase-outline"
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

                    {loadingBusca && <ActivityIndicator size="small" />}

                    {erroBusca && (
                        <Text style={styles.quantidadeTexto}>
                            Não foi possível carregar os usuários.
                        </Text>
                    )}

                    <View style={styles.article}>

                        <View style={styles.listaCaixa}>

                            {!loadingBusca && !erroBusca && usuariosFiltrados.length === 0 ? (

                                <View style={styles.caixaItem}>

                                    <Text style={styles.quantidadeTexto}>
                                        Nenhum usuário encontrado para os filtros selecionados.
                                    </Text>

                                </View>

                            ) : (

                                usuariosFiltrados.map((usuario) => {
                                    const statusInfo = getStatusConfig(usuario.status);

                                    return (

                                        <View key={usuario.id} style={styles.caixaItem}>

                                            <View
                                                style={[
                                                    styles.avatar,
                                                    { backgroundColor: getAvatarColor(usuario.id) },
                                                ]}
                                            >

                                                <Text style={styles.avatarTexto}>
                                                    {getIniciais(usuario.nome)}
                                                </Text>

                                            </View>

                                            <View style={styles.colNome}>

                                                <Text style={styles.nomeTexto} numberOfLines={1}>
                                                    {usuario.nome}
                                                </Text>

                                                <Text style={styles.funcaoTexto} numberOfLines={1}>
                                                    {usuario.funcao}
                                                </Text>

                                            </View>

                                            <Text style={[styles.statusTexto, statusInfo.style]}>
                                                {statusInfo.label}
                                            </Text>

                                        </View>

                                    );
                                })

                            )}

                        </View>

                    </View>

                </View>

            </ScrollView>

        </SafeAreaView>

    );

}