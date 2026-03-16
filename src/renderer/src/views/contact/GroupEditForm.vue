<template>
  <el-form :model="formData" :rules="rules" ref="formDataRef" label-width="80px" @submit.prevent>
    <el-form-item label="群名称" prop="groupName">
      <el-input
        maxlength="150"
        clearable
        placeholder="请输入群聊名称"
        v-model.trim="formData.groupName"
      ></el-input>
    </el-form-item>
    <el-form-item label="群头像" prop="avatarFile">
      <AvatarUpload
        v-model="formData.avatarFile"
        ref="avatarUploadRef"
        @coverFile="saveCover"
      ></AvatarUpload>
    </el-form-item>
    <el-form-item label="加入权限" prop="joinType">
      <el-radio-group v-model="formData.joinType">
        <el-radio :label="1">管理员审核后加入</el-radio>
        <el-radio :label="0">任何人可直接加入</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="群公告" prop="groupNotice">
      <el-input
        clearable
        placeholder="请输入群公告"
        v-model.trim="formData.groupNotice"
        type="textarea"
        rows="5"
        maxlength="300"
        :show-word-limit="true"
        resize="none"
      ></el-input>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">{{
        formData.groupId ? '修改信息' : '创建群组'
      }}</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ElFormItem } from 'element-plus'
import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()

import { useContactStateStore } from '@/stores/ContactStateStore'
const contactStateStore = useContactStateStore()

import { useAvatarInfoStore } from '@/stores/AvatarUpdateStore'
const avatarInfoStore = useAvatarInfoStore()

const formData = ref({})
const formDataRef = ref()
const rules = {
  groupName: [{ required: true, message: '请输入群名称' }],
  joinType: [{ required: true, message: '请选择加入权限' }],
  avatarFile: [{ required: true, message: '请选择群头像' }]
}

const emit = defineEmits(['emitback'])

const submit = async () => {
  formDataRef.value.validate(async (valid) => {
    if (!valid) {
      return
    }
    let params = {}
    // 重新加载头像
    if (params.groupId) {
      avatarInfoStore.setFoceReload(params.groupId, false)
    }
    Object.assign(params, formData.value)
    let result = await proxy.Request({
      url: proxy.Api.saveGroup,
      params
    })
    if (!result) {
      return
    }
    if (params.groupId) {
      proxy.Message.success('群组信息修改成功')
      emit('editBack')
    } else {
      proxy.Message.success('群组创建成功')
    }
    formDataRef.value.resetFields()
    contactStateStore.setContactReload('MYGROUP')
    // 重新加载头像
    if (params.groupId) {
      avatarInfoStore.setFoceReload(params.groupId, true)
    }
  })
}

// 保存封面
const saveCover = ({ avatarFile, coverFile }) => {
  formData.value.avatarFile = avatarFile
  formData.value.avatarCover = coverFile
}

const show = (data) => {
  formDataRef.value.resetFields()
  formData.value = Object.assign({}, data)
  formData.value.avatarFile = data.groupId
}
defineExpose({ show })
</script>

<style lang="scss" scoped>
</style>
