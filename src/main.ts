import '@unocss/reset/normalize.css'
import 'uno.css'
import '@/plugins/styles/index.scss'
import App from '@/constants/App.vue'
import globalPlugins from '@/plugins/global'
import API from '@/api'

const app = createApp(App).use(globalPlugins)
app.mount('#app')
window.app = app
window.API = API
