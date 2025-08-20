import React, { useMemo, useState } from 'react'
import { useAuthenticationStatus, useSignOut } from '@nhost/react'
import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink, split } from '@apollo/client'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { setContext } from '@apollo/client/link/context'
import { createClient as createWsClient } from 'graphql-ws'

import Login from './components/Login.jsx'
import ChatList from './components/ChatList.jsx'
import ChatWindow from './components/ChatWindow.jsx'

export default function App({ nhost }) {
  const { isAuthenticated } = useAuthenticationStatus()
  const [activeChatId, setActiveChatId] = useState(null)

  const { signOut } = useSignOut()

  const apollo = useMemo(() => {
    const httpLink = createHttpLink({
      uri: nhost.graphql.getUrl()
    })

    const authLink = setContext(async (_, { headers }) => {
      const token = await nhost.auth.getAccessToken()
      return {
        headers: {
          ...headers,
          authorization: token ? `Bearer ${token}` : ''
        }
      }
    })

    const wsLink = new GraphQLWsLink(createWsClient({
      url: nhost.graphql.getWsUrl(),
      connectionParams: async () => {
        const token = await nhost.auth.getAccessToken()
        return {
          headers: {
            authorization: token ? `Bearer ${token}` : ''
          }
        }
      }
    }))

    const splitLink = split(
      ({ query }) => {
        const def = getMainDefinition(query)
        return def.kind === 'OperationDefinition' && def.operation === 'subscription'
      },
      wsLink,
      authLink.concat(httpLink)
    )

    return new ApolloClient({
      link: splitLink,
      cache: new InMemoryCache()
    })
  }, [nhost])

  if (!isAuthenticated) return <Login />

  return (
    <ApolloProvider client={apollo}>
      <div className="container">
        <div className="header">
          <div className="title">Subspace Chatbot</div>
          <div>
            <button className="btn secondary" onClick={() => setActiveChatId(null)}>New Chat</button>
            <button className="btn" style={{marginLeft:8}} onClick={signOut}>Sign out</button>
          </div>
        </div>
        <div className="row">
          <div className="col">
            <div className="card">
              <ChatList onSelect={setActiveChatId} activeChatId={activeChatId} />
            </div>
          </div>
          <div className="col" style={{flex:2}}>
            <div className="card">
              <ChatWindow chatId={activeChatId} />
            </div>
          </div>
        </div>
      </div>
    </ApolloProvider>
  )
}
