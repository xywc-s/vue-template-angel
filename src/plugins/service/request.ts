import { CachePlugin, MicroService, TokenPlugin } from '@angelyeast/service'
import { DevProxyPlugin } from './plugin/dev-proxy'
import { ErrorNotifyPlugin } from './plugin/error-notify'

const { VITE_APP_NAME: SERVICE_NAME, VITE_APP_TOKEN_KEY: TOKEN_KEY } = import.meta.env
const SERVICE = new MicroService(SERVICE_NAME.toLowerCase())
  .use(CachePlugin)
  .use(TokenPlugin, { key: TOKEN_KEY, storageType: 'sessionStorage' })
  .use(DevProxyPlugin)
  .use(ErrorNotifyPlugin)

export default SERVICE
