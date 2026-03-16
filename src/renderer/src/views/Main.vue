<template>
  <div class="main">
    <div class="left-sider">
      <div>
        <Avatar :userId="userInfoStore.getInfo().userId" :width="35" :showDetail="false"></Avatar>
      </div>
      <div class="menu-list">
        <template v-for="item in menuList">
          <div
            :class="['tab-item iconfont', item.icon, item.path == currentMenu.path ? 'active' : '']"
            v-if="item.position == 'top'"
            @click="changeMenu(item)"
          >
            <template v-if="item.name == 'chat' || item.name == 'contact'">
              <Badge :count="messageCountStore.getCount(item.countKey)" :top="3" :left="15"></Badge>
            </template>
          </div>
        </template>
      </div>
      <div class="menu-list menu-button">
        <template v-for="item in menuList">
          <div
            :class="['tab-item iconfont', item.icon, item.path == currentMenu.path ? 'active' : '']"
            v-if="item.position == 'bottom'"
            @click="changeMenu(item)"
          ></div>
        </template>
      </div>
    </div>
    <div class="right-container">
      <router-view v-slot="{ Component }">
        <keep-alive include="chat">
          <component :is="Component" ref="componentRef"></component>
        </keep-alive>
      </router-view>
    </div>
  </div>
  <WinOp></WinOp>
  <Update></Update>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick, onMounted, onUnmounted, watch } from 'vue'
const { proxy } = getCurrentInstance()
import { useRouter, useRoute } from 'vue-router'

import { useUserInfoStore } from '@/stores/UserInfoStore'
const userInfoStore = useUserInfoStore()

import { useGlobalInfoStore } from '@/stores/GlobalInfoStore'
const globalInfoStore = useGlobalInfoStore()

import { useSysSettingStore } from '@/stores/SysSettingStore'
const sysSettingStore = useSysSettingStore()

import { useMessageCountStore } from '../stores/MessageCountStore'
const messageCountStore = useMessageCountStore()

import Badge from '../components/Badge.vue'
import Update from './Update.vue'
const router = useRouter()
const route = useRoute()

const menuList = ref([
  {
    name: 'chat',
    icon: 'icon-chat',
    path: '/chat',
    countKey: 'chatCount',
    position: 'top'
  },
  {
    name: 'contact',
    icon: 'icon-user',
    path: '/contact',
    countKey: 'contactApplyCount',
    position: 'top'
  },
  {
    name: 'mysetting',
    icon: 'icon-more2',
    path: '/setting',
    position: 'bottom'
  }
])


const currentMenu = ref(menuList.value[0])

const changeMenu = (item) => {
  currentMenu.value = item
  router.push(item.path)
}

const getLoginInfo = async () => {
  let result = await proxy.Request({
    url: proxy.Api.getUserInfo
  })
  if (!result) {
    return
  }
  userInfoStore.setInfo(result.data)
  window.ipcRenderer.send('getLocalStore', result.data.userId + 'localServerPort')
}

const getSysSetting = async () => {
  let result = await proxy.Request({
    url: proxy.Api.getSysSetting
  })
  if (!result) {
    return
  }
  sysSettingStore.setSetting(result.data)
}

// 【新增】全局好友申请监听器
const onContactApply = () => {
  // 如果当前处于“新的朋友”页面，不处理（交给 ContactApply.vue 自己处理）
  if (route.path == '/contact/contactNotice') {
    return
  }
  // 如果当前处于“聊天”页面，也不处理（Chat.vue 已有逻辑处理消息同步）
  if (route.path == '/chat') {
    return
  }
  // 其他页面（如 Search, GroupEdit, Setting 等），增加未读消息计数，显示气泡
  messageCountStore.setCount('contactApplyCount', 1, false)
}

onMounted(() => {
  getSysSetting()
  getLoginInfo()
  window.ipcRenderer.on('getLocalStoreCallback', (e, serverPort) => {
    globalInfoStore.setInfo('localServerPort', serverPort)
  })
  window.ipcRenderer.on('reLogin', (e) => {
    router.push('/login')
  })
  // 【新增】注册监听
  window.ipcRenderer.on('contactApply', onContactApply)
})

// 【新增】记得在组件销毁时移除监听（虽然 Main.vue 通常不会销毁，但也属于好习惯）
onUnmounted(() => {
  window.ipcRenderer.removeAllListeners('contactApply')
})

const menuSelect = (path) => {
  currentMenu.value = menuList.value.find((item) => {
    return path.includes(item.path)
  })
}

watch(
  () => route.path,
  (newVal, oldVal) => {
    if (newVal) {
      menuSelect(newVal)
    }
  },
  { immediate: true, deep: true }
)
</script>

<style lang="scss" scoped>
.main {
  background: #ddd;
  display: flex;
  border-radius: 0px 3px 3px 0px;
  overflow: hidden;
  .left-sider {
    width: 55px;
    background: #2e2e2e;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: 35px;
    border: 1px solid #2e2e2e;
    border-right: none;
    padding-bottom: 10px;
    .menu-list {
      width: 100%;
      flex: 1;
      .tab-item {
        color: #d3d3d3;
        font-size: 20px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 10px;
        cursor: pointer;
        font-size: 22px;
        position: relative;
      }
      .active {
        color: #07c160;
      }
    }
    .menu-button {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
  }

  .right-container {
    flex: 1;
    overflow: hidden;
    border: 1px solid #ddd;
    border-left: none;
  }
}
.popover-user-panel {
  padding: 10px;

  .popover-user {
    display: flex;
    border-bottom: 1px solid #ddd;
    padding-bottom: 20px;
  }

  .end-message {
    margin-top: 10px;
    text-align: center;
    padding: 20px 0px 0px 0px;
  }
}
</style>
