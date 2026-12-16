import type { CommonServerOptions } from 'vite'

/**
 * 本地服务开发代理
 * 在 .env.development.local 中配置 VITE_API_LOCAL(本地服务地址) 与 VITE_PROXY_PATH(代理路径),
 * dev server 将代理路径下的请求转发到本地服务.
 */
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
