import { createContext } from 'react'

/**
 * Contexto compartido de publicaciones. Su valor lo provee PostsProvider
 * y se consume con el hook usePosts().
 */
export const PostsContext = createContext(null)
