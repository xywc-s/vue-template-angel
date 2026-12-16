import { createApp } from 'vue'
import i18n from '@/plugins/i18n'

/**
 * 组件导入
 * @param component 引入的组件
 */
export function useAsyncComponent(component, props = {}) {
  const dom = document.createElement('div')
  document.body.appendChild(dom)
  const app = createApp(component, props)
  const vm: any = app.use(i18n).mount(dom)
  return vm
}
