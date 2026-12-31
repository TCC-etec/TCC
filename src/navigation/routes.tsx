import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import Login from '../screens/login/index';
import Dashboard from '../screens/dashboard/index';
import Estoque from '../screens/estoque/index';
import Usuario from '../screens/usuario/index';
import Eventos from '../screens/eventos/index';

export type RootStackParamList = {
    Login: undefined;
    MainTabs: undefined;
};

export type MainTabParamList = {
    Dashboard: undefined;
    Estoque: undefined;
    Usuario: undefined;
    Eventos: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.infoSecundary,
                tabBarInactiveTintColor: '#64748B',
            }}
        >

            <Tab.Screen
                name="Dashboard"
                component={Dashboard}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home-outline" size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="Estoque"
                component={Estoque}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="cube-outline" size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="Usuários"
                component={Usuario}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person-outline" size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="Eventos"
                component={Eventos}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="calendar-outline" size={size} color={color} />
                    ),
                }}
            />

        </Tab.Navigator>
    )

}

export function Routes() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="MainTabs" screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Login" component={Login} />
                <Stack.Screen name="MainTabs" component={MainTabs} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}