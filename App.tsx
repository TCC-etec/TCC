import { StatusBar } from 'react-native'
import { Routes } from './src/navigation/routes'
import { StyleSheet, Text, View } from 'react-native'

export default function App() {
  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Routes />
    </>
  )
}

