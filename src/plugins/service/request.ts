import { CachePlugin, DevProxyPlugin, MicroService, TokenPlugin } from '@angelyeast/service'
import { ErrorNotifyPlugin } from './plugin/error-notify'

const {
  VITE_APP_NAME: SERVICE_NAME,
  VITE_APP_TOKEN_KEY: TOKEN_KEY,
  VITE_API_LOCAL,
  VITE_PROXY_PATH,
  VITE_DEV_PORT
} = import.meta.env

/** 本地服务开发代理入口: 三个环境变量任一未配置时为 undefined, 插件整体不生效 */
const DEV_PROXY_BASE_URL =
  VITE_API_LOCAL && VITE_PROXY_PATH && VITE_DEV_PORT
    ? `http://localhost:${VITE_DEV_PORT}${VITE_PROXY_PATH}`
    : undefined

const SERVICE = new MicroService(SERVICE_NAME.toLowerCase())
  .use(CachePlugin)
  .use(TokenPlugin, { key: TOKEN_KEY, storageType: 'sessionStorage' })
  .use(DevProxyPlugin, {
    baseURL: DEV_PROXY_BASE_URL,
    // 多租户模式: 优先取会话内的应用用户上下文, 回退中台令牌
    sources: [
      { storage: 'session', key: 'user', format: 'json' },
      { storage: 'local', key: 'Middle-Api-Token', format: 'jwt' }
    ]
  })
  .use(ErrorNotifyPlugin)

export default SERVICE
