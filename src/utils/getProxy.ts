import type { CommonServerOptions } from 'vite'

export function getProxy(env: ImportMetaEnv) {
  const target = env.VITE_API_LOCAL
  const proxy_path = env.VITE_PROXY_PATH
  if (!target || !proxy_path) return undefined

  return {
    [proxy_path]: {
      target,
      changeOrigin: true,
      rewrite: (path) => path.replace(proxy_path, '')
    }
  } as CommonServerOptions['proxy']
}
