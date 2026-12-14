import { useContext } from 'react'
import { PostsContext } from '../context/PostsContext'

/** Acceso al estado compartido de publicaciones. Debe usarse dentro de <PostsProvider>. */
export function usePosts() {
  const context = useContext(PostsContext)
  if (!context) {
    throw new Error('usePosts debe usarse dentro de <PostsProvider>.')
  }
  return context
}
