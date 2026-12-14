import { useCallback, useEffect, useState } from 'react'
import { isAbortError } from '../services/api'

/**
 * Ejecuta una petición GET al montar el componente y expone su estado.
 *
 * @param {(signal: AbortSignal) => Promise<any>} fetcher función estable
 *   (definida fuera del componente o memorizada con useCallback).
 * @returns {{ data: any, status: 'loading'|'success'|'error', error: Error|null, retry: () => void }}
 *
 * Usa AbortController para cancelar la petición si el componente se desmonta,
 * evitando actualizar el estado con respuestas obsoletas.
 */
export function useFetch(fetcher) {
  const [result, setResult] = useState({ data: null, status: 'loading', error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetcher(controller.signal)
      .then((data) => setResult({ data, status: 'success', error: null }))
      .catch((error) => {
        if (!isAbortError(error)) setResult({ data: null, status: 'error', error })
      })

    return () => controller.abort()
  }, [fetcher, attempt])

  const retry = useCallback(() => {
    setResult({ data: null, status: 'loading', error: null })
    setAttempt((value) => value + 1)
  }, [])

  return { ...result, retry }
}
