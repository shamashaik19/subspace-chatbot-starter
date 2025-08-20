import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { NhostClient } from '@nhost/nhost-js'
import { NhostReactProvider } from '@nhost/react'

const nhost = new NhostClient({
  backendUrl: import.meta.env.VITE_NHOST_BACKEND_URL
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <NhostReactProvider nhost={nhost}>
      <App nhost={nhost} />
    </NhostReactProvider>
  </React.StrictMode>,
)
