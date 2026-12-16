<template>
  <el-dialog
    v-model="visible"
    title="权限说明"
    width="780px"
    class="permission-explain-dialog"
    append-to-body
    destroy-on-close
  >
    <div class="permission-explain">
      <section
        v-for="group in permissionExplainGroups"
        :key="group.title"
        class="permission-explain__section"
      >
        <div class="permission-explain__title">{{ group.title }}</div>
        <el-table :data="group.rows" border stripe size="small" class="permission-explain__table">
          <el-table-column prop="category" label="权限分类" width="180" />
          <el-table-column prop="rule" label="权限规则说明" min-width="420">
            <template #default="{ row }">
              <div v-html="row.rule"></div>
            </template>
          </el-table-column>
        </el-table>
      </section>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
defineOptions({ name: 'PermissionExplain' })
const visible = defineModel<boolean>({ required: true, default: false })
const permissionExplainGroups = [
  {
    title: '日报权限说明',
    rows: [
      { category: '本人', rule: '查看自己的日报' },
      { category: '领导', rule: '查看本部门和所有下级部门的日报' },
      { category: '上级', rule: '查看直接下属日报' },
      {
        category: '日报公开范围',
        rule: '【公开】：所有人可见<br/>【部门内可见】：仅限同平级部门（不含下级）人员查看'
      },
      { category: '按人员配置数据权限', rule: '授权用户查看他人日报' },
      { category: '转发', rule: '可查看转发给自己的日报' }
    ]
  },
  {
    title: '客户/拜访记录权限说明',
    rows: [
      { category: '本人', rule: '销售经理 / 协助员是本人，可查看' },
      { category: '领导', rule: '查看本部门和所有下级部门销售经理的全部客户' },
      { category: '上级', rule: '查看下属销售经理的全部客户' },
      { category: '按销售部设置权限', rule: '授权用户查看指定销售部全部客户' }
    ]
  },
  {
    title: '终端权限说明',
    rows: [
      { category: '禁用销售部权限', rule: '可查看全部终端' },
      {
        category: '启用销售部权限',
        rule: '【终端绑定销售部】：查看指定销售部所有终端<br/>【终端未绑定销售部】：所有人员均可查看'
      }
    ]
  },
  {
    title: '商机权限说明',
    rows: [
      { category: '编辑', rule: '1.商机状态不为无效<br/>2.有【编辑商机】权限' },
      {
        category: '变更负责人',
        rule: '1.商机状态不为无效<br/>2.当前登录人为负责人或有【编辑商机】权限'
      },
      {
        category: '关闭商机',
        rule: '1.商机状态为【跟进中】<br/>2.当前登录人为负责人或有【编辑商机】权限'
      },
      {
        category: '进入下一阶段',
        rule: '1.商机状态为【跟进中】<br/>2.当前登录人为负责人或有【编辑商机】权限<br/>3.当前阶段不为结束'
      },
      {
        category: '新增跟进记录',
        rule: '1.商机状态为【跟进中】<br/>2.当前登录人为负责人或有【编辑商机】权限<br/>3.当前阶段不为结束<br/>4.是负责人或协作人'
      },
      { category: '新增拓展跟进', rule: '1.商机状态为【赢单】<br/>2.是负责人或协作人' },
      { category: '新增销售收入跟进', rule: '1.商机状态为【赢单】<br/>2.是负责人或协作人' },
      { category: '修改终端/客户/拜访记录', rule: '1.有【修改商机绑定的客户、终端】权限' }
    ]
  }
]
</script>
