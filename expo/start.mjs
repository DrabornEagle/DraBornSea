import { serve } from '../scripts/serve.mjs'
import { spawn } from 'node:child_process'
const web = serve()
web.on('listening', () => {
  const metro = spawn(
    process.execPath,
    ['node_modules/expo/bin/cli', 'start', '--localhost', '--port', '8081', '-c'],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        EXPO_NO_TELEMETRY: '1',
        EXPO_OFFLINE: '1',
        REACT_NATIVE_PACKAGER_HOSTNAME: '127.0.0.1',
      },
    },
  )
  metro.on('exit', (code) => {
    web.close()
    process.exit(code ?? 0)
  })
})
