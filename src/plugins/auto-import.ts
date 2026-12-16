import AutoImport from 'unplugin-auto-import/vite'
export default () =>
  AutoImport({
    imports: [
      'vue',
      'vue-i18n',
      'vue-router',
      '@vueuse/core',
      'pinia',
      {
        '@/plugins/dayjs': [['default', 'dayjs']]
      }
    ],
    dirs: ['src/utils'],
    ignore: ['useFetch', 'usePermission'],
    dts: 'src/types/auto-imports.d.ts'
  })
