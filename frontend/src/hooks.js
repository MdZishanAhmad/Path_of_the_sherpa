import { useEffect, useState } from 'react'
import { get, post } from './api.js'

// const { data, loading, error } = useApi('/treks')
export function useApi(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null, path })
  useEffect(() => {
    let live = true
    setState((s) => ({ data: s.path === path ? s.data : null, loading: true, error: null, path }))
    get(path).then((data) => live && setState({ data, loading: false, error: null, path })).catch((error) => live && setState({ data: null, loading: false, error, path }))
    return () => { live = false }
  }, [path])
  return state.path === path ? state : { data: null, loading: true, error: null }
}

// Form helper: submit(url, data) → { sending, done, error }
export function useSubmit(url) {
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const send = async (data) => {
    setState('sending'); setError('')
    try { await post(url, data); setState('done'); return true } catch (e) { setError(e.message); setState('error'); return false }
  }
  return { send, error, sending: state === 'sending', done: state === 'done' }
}
