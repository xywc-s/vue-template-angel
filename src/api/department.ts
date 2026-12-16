export const findPageByMap = (data = {}) => SQMS.post('/department/findPageByMap', data)

export const findById = (data = {}) => SQMS.post('/department/findById', data)

export const saveEntity = (data = {}) => SQMS.post('/department/save', data)

export const updateEntity = (data = {}) => SQMS.post('/department/update', data)

export const deleteEntity = (data = {}) => SQMS.post('/department/delete', data)

/** 获取部门树 */
export const getDepartmentTree = (data = {}) => SQMS.post('/department/getTree', data)

/** 编辑部门排序 */
export const setDepartmentPriority = (data = {}) => SQMS.post('/department/setPriority', data)
