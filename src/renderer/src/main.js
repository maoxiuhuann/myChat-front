import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import App from './App.vue'
import * as Pinia from 'pinia'

import router from '@/router'

import 'element-plus/dist/index.css'
import '@/assets/cust-elementplus.scss'
import '@/assets/icon/iconfont.css'
import '@/assets/base.scss'
import Utils from '@/utils/Utils'
import Verify from '@/utils/Verify'
import Request from '@/utils/Request.js'
import Message from '@/utils/Message.js'
import Api from '@/utils/Api.js'
import Confirm from '@/utils/Confirm.js'

import Dialog from '@/components/Dialog.vue'
import WinOp from '@/components/WinOp.vue'
import Layout from '@/components/Layout.vue'
import ContentPanel from '@/components/ContentPanel.vue'
import ShowLocalImage from '@/components/ShowLocalImage.vue'
import UserBaseInfo from '@/components/UserBaseInfo.vue'
import Avatar from '@/components/Avatar.vue'
import AvatarUpload from '@/components/AvatarUpload.vue'
import Badge from '@/components/Badge.vue'
import Table from '@/components/Table.vue'


const app = createApp(App)

app.use(ElementPlus)
app.use(router)
app.use(Pinia.createPinia())

app.component("Layout", Layout)
app.component("WinOp", WinOp)
app.component("ContentPanel", ContentPanel)
app.component("ShowLocalImage", ShowLocalImage)
app.component("UserBaseInfo", UserBaseInfo)
app.component("Dialog", Dialog)
app.component("Avatar", Avatar)
app.component("AvatarUpload", AvatarUpload)
app.component("Badge", Badge)
app.component("Table", Table)


app.config.globalProperties.Verify = Verify;
app.config.globalProperties.Utils = Utils;
app.config.globalProperties.Request = Request;
app.config.globalProperties.Message = Message;
app.config.globalProperties.Api = Api;
app.config.globalProperties.Confirm = Confirm;
app.config.globalProperties.Badge = Badge;
app.config.globalProperties.Table = Table;

app.mount('#app')
