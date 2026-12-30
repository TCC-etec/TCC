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

function normalizar(texto: string) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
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

                </View>

            </ScrollView>



        </SafeAreaView>

    )

}