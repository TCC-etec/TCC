import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { styles } from './style';
import { Header } from '../../components/header';
import { SearchInput } from '../../components/searchInput/index';

export default function Estoque() {

    const [busca, setBusca] = useState('');
    const [loadingBusca, setLoadingBusca] = useState(false);
    const [erroBusca, setErroBusca] = useState(false);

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
    }, [busca]);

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





                </View>

            </ScrollView>

        </SafeAreaView>

    )
}