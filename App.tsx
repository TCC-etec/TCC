import { StatusBar } from 'react-native'
import Login from './src/screens/login/index'
import { StyleSheet, Text, View } from 'react-native'

export default function App() {
  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Login />
    </>
  )
}

