import { useTagViews } from '@/stores/tagView'
import type { NavigationHookAfter } from 'vue-router'

const afterEach: NavigationHookAfter = async (to, from) => {
  const { addView } = useTagViews()
  if (to.meta.whiteList) return
  addView(to)
}
export default afterEach
