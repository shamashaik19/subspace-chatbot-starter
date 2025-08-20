import React, { useState } from 'react'
import { useSignInEmailPassword, useSignUpEmailPassword } from '@nhost/react'

export default function Login() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const { signInEmailPassword, isLoading: signingIn, error: signInError } = useSignInEmailPassword()
  const { signUpEmailPassword, isLoading: signingUp, error: signUpError } = useSignUpEmailPassword()

  const onSubmit = async (e) => {
    e.preventDefault()
    if (mode === 'signin') {
      await signInEmailPassword(email, password)
    } else {
      await signUpEmailPassword(email, password)
    }
  }

  return (
    <div className="container">
      <div className="card" style={{maxWidth:420, margin:'10vh auto'}}>
        <h2 style={{marginTop:0}}>{mode === 'signin' ? 'Sign in' : 'Create account'}</h2>
        <form onSubmit={onSubmit}>
          <div style={{marginBottom:8}}>
            <label>Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="you@example.com" required />
          </div>
          <div style={{marginBottom:8}}>
            <label>Password</label>
            <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="••••••••" required />
          </div>
          {(signInError || signUpError) && <div style={{color:'#ef4444'}}>{(signInError || signUpError)?.message}</div>}
          <div style={{display:'flex', gap:8, alignItems:'center'}}>
            <button className="btn" type="submit" disabled={signingIn || signingUp}>
              {mode === 'signin' ? 'Sign in' : 'Sign up'}
            </button>
            <button className="btn secondary" type="button" onClick={()=>setMode(mode==='signin'?'signup':'signin')}>
              {mode === 'signin' ? 'Create an account' : 'Have an account? Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
