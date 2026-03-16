<template>
  <div>
    <Dialog
      :show="dialogConfig.show"
      :title="dialogConfig.title"
      :buttons="dialogConfig.buttons"
      width="400px"
      :showCancel="false"
      @close="dialogConfig.show = false"
    >
      <el-form
        :model="formData"
        :rules="rules"
        ref="formDataRef"
        @submit.prevent
      >
        <!--input输入-->
        <el-form-item label="" prop="">
          <el-input
            type="textarea"
            :rows="5"
            clearable
            placeholder="请输入申请内容"
            v-model.trim="formData.applyInfo"
            resize="none"
            show-word-limit
            maxlength="100"
          ></el-input>
        </el-form-item>
      </el-form>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()

import {useUserInfoStore} from '@/stores/UserInfoStore'
const userInfoStore = useUserInfoStore()

import { useContactStateStore } from '../../stores/ContactStateStore'
const contactStateStore = useContactStateStore()

const formData = ref({})
const formDataRef = ref()
const rules = {
  title: [{ required: true, message: '请输入内容' }]
}

const dialogConfig = ref({
  show: false,
  title: '提交申请',
  buttons: [
    {
      type: 'primary',
      text: '确定提交',
      click: (e) => {
        submitApply()
      }
    }
  ]
})

const emit = defineEmits(['reload'])

const submitApply = async() => {
    const {contactId,contactType,applyInfo} = formData.value
    let result = await proxy.Request({
       url:proxy.Api.applyAdd,
       params:{
         contactId,
         contactType,
         applyInfo
       }
    })
    if(!result){
      return;
    }
    if(result.data == 0){
        proxy.Message.success("你已成功添加对方为好友")
    }else{
        proxy.Message.success("发送申请成功，等待对方处理")
    }
    dialogConfig.value.show = false
    emit('reload')
    
    if(result.data == 0){
      contactStateStore.setContactReload(contactType)
    }
}

const show = (data)=>{
    dialogConfig.value.show = true
    nextTick(() => {
        formDataRef.value.resetFields()
        formData.value = Object.assign({}, data)
        formData.value.applyInfo = "我是"+ userInfoStore.getInfo().nickName
    })
}

defineExpose({
    show
})
</script>

<style lang="scss" scoped>
</style>
