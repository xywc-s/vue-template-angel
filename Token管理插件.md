# 微服务 Token 管理插件使用文档

## 请求级配置选项

| 选项                      | 类型                                        | 默认值                            | 说明                                      |
| ------------------------- | ------------------------------------------- | --------------------------------- | ----------------------------------------- |
| `skipAuth`                | `boolean`                                   | `false`                           | 跳过当前请求鉴权，不会添加认证头          |
| `tokenConfig.authType`    | `'jwt' \| 'tokenValue'`                     | 服务级配置或 `'jwt'`              | 认证方式，决定认证头名称和格式            |
| `tokenConfig.storageType` | `'localStorage' \| 'sessionStorage'`        | 服务级配置或 `'localStorage'`     | Token 存储位置                            |
| `tokenConfig.key`         | `string`                                    | 服务级配置或 `'Middle-Api-Token'` | Token 存储的键名                          |
| `tokenConfig.extract`     | `(response) => string \| null \| undefined` | 无                                | 从响应中提取 token 的函数，仅鉴权接口需要 |

## 简介

Token 插件为 `MicroService` 提供自动鉴权能力，支持 JWT 和自定义 tokenValue 两种认证方式，自动从存储中读取 token 并添加到请求头，同时支持从鉴权接口响应中提取并保存 token。

## 安装

```ts
import { MicroService, TokenPlugin } from '@angelyeast/service'

// 使用默认配置（JWT + localStorage + Middle-Api-Token）
const SomeMicroService = new MicroService(serviceName).use(TokenPlugin)

// 自定义服务级配置
const AnotherService = new MicroService('another-service').use(TokenPlugin, {
  // authType: 'tokenValue',
  storageType: 'sessionStorage',
  key: 'token'
})
```

## 配置优先级

配置合并优先级（从高到低）：

```
请求级 tokenConfig > 服务级配置（插件安装 options）> 全局默认配置（TOKEN_MANAGER.defaultConfig）
```

### 全局默认配置

所有未在服务级配置中覆盖的选项，将回退到 `TOKEN_MANAGER.defaultConfig`。该默认配置内置为：

```ts
{
  authType: 'jwt',
  storageType: 'localStorage',
  key: 'Middle-Api-Token'
}
```

## 认证方式

插件内置两种认证方案：

| 认证类型     | 认证头名称      | 值格式                            |
| ------------ | --------------- | --------------------------------- |
| `jwt`        | `Authorization` | 直接放置 JWT，不带 `Bearer` 前缀  |
| `tokenValue` | `tokenValue`    | 直接放置 uuid 或其他 token 字符串 |

可以通过 `authType` 字段选择。

## 基本使用

### 自动添加认证头

安装插件后，每次请求会自动从对应存储中读取 token 并添加到认证头（除非手动设置了同名的非空头或 `skipAuth: true`）。

```ts
// 自动添加 Authorization 头
SomeMicroService.get('/api/users')
```

### 跳过鉴权

对于不需要鉴权的接口，设置 `skipAuth: true`：

```ts
SomeMicroService.get('/api/public', { skipAuth: true })
```

### 手动指定认证头（优先级最高）

如果某个请求需要临时使用不同的 token，可以直接在请求配置中设置认证头，插件会检测到该头已存在且值非空，从而跳过自动添加。

```ts
SomeMicroService.get('/api/special', {
  headers: { Authorization: 'dev-token-xxx' }
})
```

### 鉴权接口自动保存 token

在调用鉴权接口时，通过 `tokenConfig.extract` 指定如何从响应中提取 token，插件会自动保存到对应的存储位置。

```ts
SomeMicroService.post(
  '/api/login',
  { username, password },
  {
    tokenConfig: {
      // 提取 token
      extract: (response) => response.data?.token
      // 指定保存位置（使用服务级配置保持读写位置一致）
      // storageType: 'sessionStorage',
      // key: 'My-Token',
    }
  }
)
```

## 手动管理 token

参考[微前端管理工具](./微前端管理工具.md)。

Token 插件本身不提供获取/清除 token 的 API，只负责请求拦截（添加头）和响应拦截（自动保存）。

## 注意事项

### 1. 手动设置的认证头优先

- 插件**不会覆盖**已存在且值非空的同名认证头。
- 如果手动设置的头值为空字符串，则视为无效，插件会正常自动添加。

### 2. 多服务 token 隔离

- 默认情况下，多个服务共用同一个 localStorage 中的 `Middle-Api-Token`（由鉴权服务统一管理）。
- 对于独立服务，在安装插件时默认指定了`storageType: 'sessionStorage'` 和 `key: 'token'`。

### 3. 存储类型限制

仅支持 `localStorage` 和 `sessionStorage`，不支持 `memory`。确保浏览器环境可用。

### 4. Token 过期处理

插件不处理 401 或 token 过期逻辑，此类业务由[微前端管理工具包](./微前端管理工具包.md)和项目本身业务逻辑负责管理。

### 5. 卸载插件

如果独立服务不需要默认的 token 管理，直接在服务实例中移除插件即可。
