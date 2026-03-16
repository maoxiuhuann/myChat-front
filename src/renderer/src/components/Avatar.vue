<template>
  <div>
    <AvatarBase
      :userId="userId"
      :width="width"
      :borderRadius="borderRadius"
      :showDetail="false"
      v-if="userId == 'UROBOT'"
    ></AvatarBase>
    <el-popover
      v-else
      :width="280"
      placement="right-start"
      :show-arrow="false"
      trigger="click"
      transition="none"
      :hide-after="0"
      @show="getContactInfo"
      ref="popoverRef"
    >
      <template #reference>
        <AvatarBase
          :userId="userId"
          :width="width"
          :borderRadius="borderRadius"
          :showDetail="false"
        ></AvatarBase>
      </template>
      <template #default>
        <div class="propover-user-panel">
          <UserBaseInfo :userInfo="userInfo"></UserBaseInfo>
          <div class="op-btn" v-if="userId !== userInfoStore.getInfo().userId">
            <el-button v-if="userInfo.contactStatus == 1" type="primary" @click="sendMessage"
              >发送消息</el-button
            >
            <el-button v-else type="primary" @click="addContact">添加好友</el-button>
          </div>
        </div>
      </template>
    </el-popover>
    <SearchAdd ref="searchAddRef"></SearchAdd>
  </div>
</template>

<script setup>
import UserBaseInfo from './UserBaseInfo.vue'
import AvatarBase from './AvatarBase.vue'
import SearchAdd from '../views/contact/SearchAdd.vue'

import { useUserInfoStore } from '@/stores/UserInfoStore'
const userInfoStore = useUserInfoStore()

import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()

import { useRouter } from 'vue-router'
const router = useRouter()

const popoverRef = ref(null)

const prop = defineProps({
  userId: {
    type: String
  },
  width: {
    type: Number,
    default: 40
  },
  borderRadius: {
    type: Number,
    default: 0
  },
  groupId: {
    type: String
  }
})

const userInfo = ref({})
const getContactInfo = async () => {
  userInfo.value.userId = prop.userId
  if (userInfoStore.getInfo().userId == prop.userId) {
    userInfo.value = userInfoStore.getInfo()
  } else {
    let result = await proxy.Request({
      url: proxy.Api.getContactInfo,
      params: {
        contactId: prop.userId
      },
      showLoading: false
    })
    if (!result) {
      return
    }
    userInfo.value = Object.assign({}, result.data)
  }
}

// sendMessage
const emit = defineEmits(['closeDrawer'])
const sendMessage = () => {
  popoverRef.value.hide()
  emit('closeDrawer')
  router.push({
    path: '/chat',
    query: {
      chatId: prop.userId,
      timestamp: new Date().getTime()
    }
  })
}

// addContact
const searchAddRef = ref()

const addContact = () => {
  popoverRef.value.hide()
  searchAddRef.value.show({
    contactId: prop.userId,
    contactType: 'USER'
  })
}
</script>

<style lang="scss" scoped>
.op-btn {
  text-align: center;
  border-top: 1px solid #eaeaea;
  padding-top: 10px;
}
</style>
