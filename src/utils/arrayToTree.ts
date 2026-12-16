export interface TreeNode {
  id: string
  code: string
  name: string
  parentCode: string
  [key: string]: any
}
export interface ElTreeNode {
  id: string
  label: string
  children: ElTreeNode[]
  [key: string]: any
}

/* 扁平数据结构转Tree */
export const arrayToTree = (array: TreeNode[]): ElTreeNode[] => {
  const map = new Map<string, ElTreeNode>()
  const roots: ElTreeNode[] = []

  // 首先将所有节点放入map中
  array.forEach((item) => {
    map.set(item.code, {
      ...item,
      label: item.name,
      children: []
    })
  })

  // 然后构建树结构
  array.forEach((item) => {
    const parent = map.get(item.parentCode)
    const node = map.get(item.code)!
    if (item.parentCode === '0') {
      // 根节点
      roots.push(node)
    } else {
      if (parent) {
        parent.children.push(node)
      }
    }
  })
  return roots
}
