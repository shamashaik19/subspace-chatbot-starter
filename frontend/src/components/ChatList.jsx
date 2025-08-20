import React, { useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import { GET_CHATS } from '../graphql/queries'
import { CREATE_CHAT } from '../graphql/mutations'

export default function ChatList({ onSelect, activeChatId }) {
  const { data, loading, error } = useQuery(GET_CHATS)
  const [createChat] = useMutation(CREATE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }]
  })
  const [title, setTitle] = useState('New Chat')

  const handleCreate = async () => {
    const res = await createChat({ variables: { title } })
    const id = res?.data?.insert_chats_one?.id
    if (id) onSelect(id)
  }

  if (loading) return <div>Loading chats...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <div style={{display:'flex', gap:8, marginBottom:8}}>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Chat title" />
        <button className="btn" onClick={handleCreate}>Create</button>
      </div>
      <ul>
        {data?.chats?.map(c => (
          <li key={c.id} onClick={()=>onSelect(c.id)} style={{background: activeChatId===c.id ? '#0f172a' : 'transparent'}}>
            {c.title}
          </li>
        ))}
      </ul>
    </div>
  )
}
