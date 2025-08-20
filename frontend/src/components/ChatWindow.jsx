import React, { useEffect, useState } from 'react'
import { useQuery, useSubscription, useMutation } from '@apollo/client'
import { GET_MESSAGES } from '../graphql/queries'
import { MESSAGES_SUBSCRIPTION } from '../graphql/subscriptions'
import { SEND_MESSAGE } from '../graphql/mutations'

export default function ChatWindow({ chatId }) {
  const [content, setContent] = useState('')

  const { data: listData, loading: listLoading } = useQuery(GET_MESSAGES, {
    variables: { chat_id: chatId },
    skip: !chatId
  })

  const { data: subData } = useSubscription(MESSAGES_SUBSCRIPTION, {
    variables: { chat_id: chatId },
    skip: !chatId
  })

  const [sendMessage, { loading: sending }] = useMutation(SEND_MESSAGE)

  const messages = subData?.messages ?? listData?.messages ?? []

  useEffect(() => {
    const el = document.querySelector('.messages')
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])

  const onSend = async () => {
    if (!content.trim() || !chatId) return
    try {
      await sendMessage({ variables: { chat_id: chatId, content } })
      setContent('')
    } catch (e) {
      alert(e.message)
    }
  }

  if (!chatId) return <div>Select or create a chat to start.</div>
  if (listLoading) return <div>Loading...</div>

  return (
    <div>
      <div className="messages">
        {messages.map(m => (
          <div key={m.id} className={"bubble " + (m.sender === 'user' ? 'user' : 'bot')}>
            <div className="muted">{m.sender}</div>
            <div>{m.content}</div>
          </div>
        ))}
      </div>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <textarea rows="2" value={content} onChange={e=>setContent(e.target.value)} placeholder="Type your message..." />
        <button className="btn" onClick={onSend} disabled={sending}>Send</button>
      </div>
    </div>
  )
}
