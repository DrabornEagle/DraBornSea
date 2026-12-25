import { registerRootComponent } from 'expo'
import { StatusBar } from 'expo-status-bar'
import * as Location from 'expo-location'
import React, { useRef, useEffect } from 'react'
import { BackHandler, Linking } from 'react-native'
import { WebView } from 'react-native-webview'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
const origin = 'http://127.0.0.1:8088/'
function Preview() {
  const view = useRef(null)
  useEffect(() => {
    const event = BackHandler.addEventListener('hardwareBackPress', () => {
      view.current?.injectJavaScript(
        'if(!window.seaBack?.())window.ReactNativeWebView.postMessage("exit");true;',
      )
      return true
    })
    return () => event.remove()
  }, [])
  async function message({ nativeEvent: e }) {
    if (!e.url.startsWith(origin)) return
    if (e.data === 'exit') return BackHandler.exitApp()
    if (e.data !== 'location') return
    let result = null
    try {
      const permission = await Location.requestForegroundPermissionsAsync()
      if (permission.granted) {
        const { coords } = await Location.getCurrentPositionAsync()
        result = { lat: coords.latitude, lng: coords.longitude }
      }
    } catch {}
    view.current?.injectJavaScript('window.seaPosition?.(' + JSON.stringify(result) + ');true;')
  }
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <StatusBar style="dark" />
        <WebView
          ref={view}
          style={{ flex: 1 }}
          source={{ uri: origin }}
          onMessage={message}
          domStorageEnabled
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={({ url }) => {
            if (url.startsWith(origin)) return true
            if (/^(https:\/\/|mailto:|tel:)/.test(url)) Linking.openURL(url).catch(() => {})
            return false
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
registerRootComponent(Preview)
