# 安装

> Node 版本 16+, 推荐使用[pnpm](https://pnpm.io/)包管理器进行依赖的安装管理. (默认使用 pnpm v7.\* 进行依赖树的管理 - pnpm-lock.yaml)

`pnpm install` 或 `yarn install` 或 `npm install`

<strong style="color: red">由于服务器上的pnpm是v7版本, 而最新版本生成的lock文件与v7版本并不兼容, 如果提交最新版本生成的lock, 将导致服务端编译失败, 开发时请确保本地pnpm版本为7.\*</strong><br>

# 启动

<strong>请不要将配置发布到公共仓库</strong><br>
从内部获取所需环境变量填充对应环境的配置文件, 部分仅为了方便开发所用的临时环境变量, 可复制对应环境的配置文件, 在原文件名后追加.local, 如.env.development.local, 该文件会被 git 忽略, 可放心食用.<br>

项目的登录目前分为三种模式: **开发登录**、**中台扫码登录**、**企业微信自动登录**

### 开发登录

> <strong style="color: red">此方式仅适用于开发模式, 请不要用于生产!</strong>

在开发环境配置文件内配置`VITE_USER_TOKEN`和`VITE_USER_CODE`, 修改`VITE_USER_CODE`可切换登录用户.<br>
`VITE_USER_TOKEN`: 对应环境的登录 token<br>
`VITE_USER_CODE`: 登录用户的员工编号<br>

### 中台扫码登录

排除在企业微信内打开应用的情况, 默认以此方式登录.<br>

### 企业微信自动

在企业微信内打开应用时, 默认以企业微信当前用户登录.<br>

## 独立启动

`pnpm dev` 或 `yarn dev` 或 `npm run dev`

## 作为中台的子应用启动

当需要在中台下进行开发调试时, 需要在中台配置子应用的代理, 根据子应用启动的地址和公共基础路径, 例如启动地址`localhost:3000`, 公共基础路径为`inventory-web`, 在中台`devServer.js`文件中配置对应的代理.

```js
proxy: {
  /inventory-web/: {
    target: 'http://localhost:3000',
    changeOrigin: true
  }
}
```

# 路由

## 同步路由到中台

可视化的路由同步操作页面, 可以将本地路由一键同步到目标环境中, 目标环境通过环境变量配置文件内的 `VITE_API_BFF` 决定.

作为独立应用时, 可忽略.

## 路由跳转

若项目作为独立应用使用, 则路由符合vue-router标准规范, 可使用所有开放API.

若项目作为中台子应用使用, 此时所有用户操作触发的路由跳转, 将由中台进行代理(中台需要根据跳转的路由来设置路由标签, 缓存路由状态, 更新网页标题等).

此时所有涉及用户操作触发的路由跳转, 请使用 useAppStore().router 进行调用. 它是一个兼容了中台路由器和本地路由器的代理对象, 会根据当前应用所处的环境, 自行判断需要调用中台的路由还是当前项目的路由. 若项目既可能在中台使用, 也可能作为独立应用开打, 则使用该路由器将能确保一致性.

调用参数必须使用路由 `name` (约束唯一, 若使用 path, 中台则无法区分应该跳转到哪个应用).

为了确保路由name的唯一性 (确保中台内不与其他应用的路由名称冲突) , 环境变量 `VITE_ROUTE_AUTO_PREFIX` 默认值为 `true`, 此时会自动将项目名称添加到路由name前面作为唯一约束的前缀, 且名称将统一格式化为 kebabCase 风格.

例如: `VITE_APP_NAME` 为 **App**, 某路由 name 为 **userDetail**, 此时重命名后的路由 name 将是 **app-user-detail**, 跳转到该页面时, 需使用

```javascript
useAppStore().router.push({ name: 'app-user-detail' })
```

> 当项目作为独立应用时, 可将 VITE_ROUTE_AUTO_PREFIX 设置为 false, 所有路由配置将保持不变.

# SDK 文档

@angelyeast 系列包的行为文档唯一真源在 [SDK 仓库](http://10.20.12.64/yics/angelyeast-sdk)，随版本发布、随包安装下发：装完依赖后可在 `node_modules/@angelyeast/<包名>/docs/` 离线查阅（service：微服务请求实例/缓存插件/Token管理插件/响应管理插件；micro-frontend：微前端管理工具/用户状态及鉴权管理）。本模板不保留文档拷贝。

# 设置

项目默认包含了 vscode 编辑器的相关设置, 例如推荐扩展、格式化配置等, 协同开发请尽可能保持一致性. (此为工作区设置, 仅作用于当前项目, 不影响全局设置和其他项目)

同时, 在项目根目录下还有settings.ts文件用于全局设置的配置管理, 若后续产生多个模块或方向的配置, 可将settings.ts扩展成settings目录.

# API

API服务由 `@angelyeast/service` 模块统一管理和提供

1. 服务地址在环境配置文件下配置对应的环境变量, 例如 `VITE_API_MICRO`, 表示微服务的请求地址.
2. 各个服务器的请求实例和接口由 `@angelyeast/service` 模块统一提供

```js
import { Auth, MMS, CIMS, AI, Open } from '@angelyeast/service'
Auth.User.findByUnique('usercode')
CIMS.Dictionary.findAll({ page: 1, rows: 100 })
```

3. `@angelyeast/service` 提供了一些便利的工具函数。

创建一个新的微服务实例, 它是一个基于 axios 实例的扩展，具备 axios 实例的所有能力，且是单例的。

```js
import { MicroService } from '@angelyeast/service'
const Material = new MicroService('material')
Material.get('/xxx')
Material.post('/xxx')
```

如果你只是需要临时测试一个新的接口，或者需要使用一些模块没有提供的接口

```js
import { useGet, usePost, useRequest } from '@angelyeast/service'
useGet('/xxx')
usePost('/xxx', params)
useRequest({
  url: '/xxx',
  ...
})
```

## 本地服务开发代理

联调本地后端时, 在 `.env.development.local` 中配置 `VITE_API_LOCAL`(本地服务地址) 与 `VITE_PROXY_PATH`(代理路径), 开发服务器会将该路径下的请求转发到本地服务(由 `src/utils/getProxy.ts` 生成 dev server 代理).

```md
# 本地开发环境的api地址和代理路径（在.local文件中配置，不提交到git仓库）
VITE_API_LOCAL = 'http://10.2.xxx.xxx:200xx'
VITE_PROXY_PATH = '/api'
```

对需要指向本地服务的微服务实例安装 `DevProxyPlugin`（SDK 内置插件, 详见[本地服务开发代理](http://10.20.12.64/yics/angelyeast-sdk/blob/v5.2.0/packages/service/docs/本地服务开发代理.md)）, 它会把实例的请求改写为经由本地代理路径访问, 并从当前登录令牌解出用户上下文以 `tokenValue` 头下发给本地服务:

```ts
import { MicroService, DevProxyPlugin } from '@angelyeast/service'

const { VITE_API_LOCAL, VITE_PROXY_PATH, VITE_DEV_PORT } = import.meta.env
const Gpm = new MicroService('gpm').use(DevProxyPlugin, {
  baseURL:
    VITE_API_LOCAL && VITE_PROXY_PATH && VITE_DEV_PORT
      ? `http://localhost:${VITE_DEV_PORT}${VITE_PROXY_PATH}`
      : undefined
})
```

> 三个环境变量(`VITE_API_LOCAL` / `VITE_PROXY_PATH` / `VITE_DEV_PORT`)任一未配置时插件不生效, 可安全随代码提交.

# 插件

项目集成了众多适用于 vue3.x 的 vite 插件, 它们极大的扩展了 vue 的开发能力, 减少了人工配置的工作.
插件相关配置统一存放在 `src/plugins` 文件夹下. 每个插件对应的配置文件内都有相关的文档链接, 可灵活查阅.

- 路由(router/index)
- 路由管理、自动生成(router/pages)
- 路由布局管理(router/layouts)
- 国际化(i18n/index)
- 国际化辅助插件、模板代码块支持(i18n/vue-i18n)
- html 模板自定义插件(create-html)
- svg(svg)
- 原子化 css、字体图标库(unocss)
- 组件自动导入(unplugin-components)
- 全局变量管理(global-properties, vue3.x 版本基本不再需要将某些能力挂载到全局, 保留此项仅为了去兼容部分没有适配 vue3.x 的插件和工具包)

# 状态管理

状态管理使用的管理库为 [pinia](https://pinia.vuejs.org/), vue 官方推荐的状态管理库, 且支持 vue-devtools.

# 逻辑复用

这是指导 vue 升级到 3.x 的核心思想, 为了更好、更方便、更明确地复用逻辑代码, 强调关注点分离和逻辑复用, 将一切能复用的逻辑封装为功能函数, 统一存放在 `src/repositories` 文件夹下, 项目不同模块的复用逻辑可以分别创建各自的逻辑复用文件.

# 相关问题

- vue3 扩展(volar)对 VSCode 版本有要求, 如遇到格式化、代码提示等相关问题, 注意查看是否扩展和编辑器版本不匹配
- 循环依赖的问题
  当出现循环依赖时, 开发环境下更新视图组件会导致整个实例重新渲染挂载, 且有可能出现依赖项未初始化的错误提示, 此时可通过[madge](https://github.com/pahen/madge)工具检测循环依赖, 并进行相关逻辑处理.
