<template>
  <el-scrollbar height="100%">
    <div class="flex-center-between">
      <Btn preset="add" content="新增一级权限" @click="handleCommand('add-p')"></Btn>
      <ElRadioGroup v-model="category" mr="20px" @change="loadPermissionList">
        <ElRadio v-for="(label, key) in roleCategoryMap" :key="key" :value="key">
          {{ label }}
        </ElRadio>
      </ElRadioGroup>
    </div>

    <el-collapse v-model="activeName" v-loading="loading" class="permission-collapse">
      <el-collapse-item
        v-for="parent in dataSource"
        :key="parent.code"
        title="Consistency"
        :name="parent.code"
      >
        <template #title>
          <div class="flex-none flex items-center">
            <i class="uno-ep-star-filled el-icon--left color-[#e6a23c]"></i>
            <div>{{ parent.name }}</div>
            <div class="flex items-center">
              <el-link :underline="false" @click.stop="copyText(parent.code)">
                【{{ parent.code }}
                <i class="uno-ep-copy-document el-icon--right"></i>
                】
              </el-link>
            </div>
            <el-tooltip effect="dark" content="编辑" placement="top" class="ml-6px">
              <el-link :underline="false" type="primary" @click="handleCommand('edit', parent)">
                <i class="uno-ep-edit-pen"></i>
              </el-link>
            </el-tooltip>
          </div>
          <div v-if="parent.code !== 'SUPER'" class="flex-1 text-right pr-20px">
            <el-link :underline="false" type="warning" @click.stop="handleCommand('add-c', parent)">
              <i class="uno-ep-plus el-icon--left"></i>
              新增子权限
            </el-link>
          </div>
        </template>

        <div v-if="parent?.children?.length" class="w-full flex flex-wrap items-start">
          <el-space v-for="child in parent.children" :key="get(child, 'code')" class="w-25%">
            <div>{{ get(child, 'name') }}</div>

            <el-link :underline="false" @click="copyText(get(child, 'code'))">
              【{{ get(child, 'code') }}
              <i class="uno-ep-copy-document el-icon--right"></i>
              】
            </el-link>

            <el-tooltip effect="dark" content="编辑" placement="top">
              <el-link :underline="false" type="primary" @click="handleCommand('edit', child)">
                <i class="uno-ep-edit-pen"></i>
              </el-link>
            </el-tooltip>
          </el-space>
        </div>
        <el-text v-else type="info">无子权限</el-text>
      </el-collapse-item>
    </el-collapse>

    <PermissionEditModal
      :id="dialog.id"
      v-model="dialog.visible"
      :category="category"
      :parent-code="dialog.parentCode"
      :modal-props="{
        title: dialog.title
      }"
      @confirm="loadPermissionList"
    ></PermissionEditModal>
  </el-scrollbar>
</template>

<script setup lang="ts">
import { get, orderBy, set } from 'lodash-es'
import { copyText } from '@angelyeast/repository'
import { findPermissions } from '@/api/permission'
import PermissionEditModal from '@@/permission/components/EditModal.vue'
import { Permission } from '@/types/permission'
import { roleCategoryMap } from '@@/role/constants'
import type { RoleCategory } from '@/types/role'

definePage({
  name: 'admin-permission-list',
  meta: {
    title: '权限',
    order: 2
  }
})

const loading = ref<boolean>(false)
const activeName = ref<string>()
const category = ref<RoleCategory>('employee')

type TreeItem = Entity<Permission> & {
  parentCode: string
  code: string
  name: string
  children: TreeItem[]
}
const dataSource = ref<Array<TreeItem>>([])

const dialog = reactive({
  visible: false,
  title: '',
  id: '',
  parentCode: ''
})

const handleCommand = (command: string | number | object, row?: TreeItem) => {
  if (command === 'edit') {
    dialog.title = '编辑权限'
    dialog.id = row!.id
    dialog.parentCode = row!.parentCode
  } else {
    if (command === 'add-p') {
      dialog.title = '新增一级权限'
      dialog.parentCode = '0'
    } else if (command === 'add-c') {
      dialog.title = '新增子权限'
      dialog.parentCode = row!.code
    }
    dialog.id = ''
  }
  dialog.visible = true
}

const loadPermissionList = async () => {
  loading.value = true
  const { success, data } = await findPermissions({ category: category.value })
  loading.value = false
  if (success) {
    dataSource.value = arrayToTree(data)
  }
}

const arrayToTree = (list: any[]) => {
  const tree: Array<TreeItem> = []
  const map: any = {}
  let node: any = null

  for (let i = 0; i < list.length; i++) {
    map[list[i].code] = list[i]
    set(list[i], 'children', [])
  }
  for (let i = 0; i < list.length; i += 1) {
    node = list[i]
    if (node.parentCode !== '0') {
      map[node.parentCode].children = orderBy(
        map[node.parentCode].children.concat(node),
        ['name'],
        ['desc']
      )
    } else {
      tree.push(node)
    }
  }
  return tree
}

onMounted(() => {
  loadPermissionList()
})
</script>

<style lang="scss" scoped>
.permission-collapse {
  margin-top: 10px;
  font-size: 14px;
  .el-collapse-item__header {
    justify-content: space-between;
    .el-collapse-item__arrow {
      flex: none;
    }
  }
  .el-collapse-item__wrap .el-collapse-item__content {
    display: flex;
    justify-content: space-between;
    padding-left: 18px;
    padding-right: 18px;
    color: #606266;
    > div {
      margin-right: 20px;
    }
  }
}
</style>
