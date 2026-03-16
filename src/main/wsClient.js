import WebSocket from "ws";
const NODE_ENV = process.env.NODE_ENV

import store from "./store";
import { saveOrUpdateChatSessionBatch4Init, saveOrUpdate4Message, selectUserSessionByContactId, updateGroupName } from "../main/db/ChatSessionUserModel"
import { saveMessage, saveMessageBatch, updateMessage } from "./db/ChatMessageModel";
import { updateContactNoReadCount } from "./db/UserSettingModel";
let lockReconnect = false


let ws = null
let maxReconnectAttempts = null

let wsUrl = null
let sender = null


let needReconnect = null

const initWs = (config, _sender) => {
    wsUrl = `${NODE_ENV !== 'development' ? store.getData("prodwsDomain") : store.getData("devwsDomain")}?token=${config.token}`
    sender = _sender
    needReconnect = true
    maxReconnectAttempts = 5
    createWs()
}

const closeWs = () => {
    needReconnect = false
    ws.close()
}

const createWs = () => {
    if (wsUrl == null) {
        return
    }

    // 如果不需要重连（例如用户已主动退出或被强制下线），则直接终止，
    // 防止之前的 setTimeout 定时器触发后的“幽灵”重连。
    if (!needReconnect) {
        console.log("连接已关闭，不再创建新的连接")
        return
    }

    ws = new WebSocket(wsUrl)
    ws.onopen = function () {
        console.log("客户端连接成功")
        ws.send("heartbeat")
        maxReconnectAttempts = 5
    }
    //从服务器接收到消息时触发
    ws.onmessage = async function (e) {
        console.log("接收到服务器消息：" + e.data)
        const message = JSON.parse(e.data)
        const MessageUserId = message.extendData
        const messageType = message.messageType
        switch (messageType) {
            case 0://ws连接成功
                //初始化聊天会话列表
                await saveOrUpdateChatSessionBatch4Init(message.extendData.chatSessionList)
                //保存消息
                await saveMessageBatch(message.extendData.chatMessageList)
                //更新联系人申请数
                await updateContactNoReadCount({ userId: store.getUserId(), noReadCount: message.extendData.applyCount })
                sender.send("reciveMessage", { messageType: message.messageType })
                break;
            case 4://好友申请
                await updateContactNoReadCount({ userId: store.getUserId(), noReadCount: 1 })
                sender.send("reciveMessage", { messageType: message.messageType })
                // 发送独立的好友申请事件，供 ContactApply.vue 监听
                sender.send("contactApply", { messageType: message.messageType })
                break
            case 6://文件上传完成
                updateMessage({ status: message.status }, { messageId: message.messageId })
                sender.send("reciveMessage", message)
                break
            case 10://修改群昵称
                updateGroupName(message.contactId, message.extendData)
                sender.send("reciveMessage", message)
                break
            case 7://强制下线
                sender.send("reciveMessage", message)
                closeWs()
                break
            case 1://好友申请消息
            case 2://聊天
            case 3://创建群聊
            case 5://图片
            case 8://解散群聊
            case 9://加入群聊
            case 11://退出群聊
            case 12://踢出群聊
                //群发消息不用再次存
                if (message.sendUserId == store.getUserId() && message.contactType == 1) {
                    break
                }
                const sessionInfo = {}
                if (message.extendData && typeof message.extendData === "object") {
                    //
                    Object.assign(sessionInfo, message.extendData)
                } else {
                    Object.assign(sessionInfo, message)
                    if (message.contactType == 0 && messageType != 1) {
                        sessionInfo.contactName = message.sendUserNickName
                    }
                    sessionInfo.lastReceiveTime = message.sendTime
                }
                if (messageType == 9 || messageType == 12 || messageType == 11) {
                    sessionInfo.memberCount = message.memberCount
                }
                //更新列表session信息
                await saveOrUpdate4Message(store.getUserData("currentSessionId"), sessionInfo)
                //写入本地消息
                await saveMessage(message)
                const dbSessionInfo = await selectUserSessionByContactId(message.contactId)
                message.extendData = dbSessionInfo
                //退出群聊不给自己发消息
                if (messageType == 11 && MessageUserId == store.getUserId()) {
                    break
                }
                sender.send("reciveMessage", message)
                break
        }
    }

    ws.onclose = function () {
        console.log("客户端连接断开重连")
        reconnect()
    }

    ws.onerror = function () {
        console.log("客户端连接发生错误准备重连")
        reconnect()
    }

    const reconnect = () => {
        if (!needReconnect) {
            console.log("客户端连接已关闭无需重连")
            return
        }
        if (ws != null) {
            ws.close()
        }
        //加锁防止多次重连
        if (lockReconnect) {
            return
        }
        lockReconnect = true
        if (maxReconnectAttempts > 0) {
            console.log("客户端开始第" + (5 - maxReconnectAttempts) + "次重连" + new Date().getTime())
            maxReconnectAttempts--
            setTimeout(() => {
                createWs()
                lockReconnect = false
            }, 5000)
        } else {
            console.log("客户端重连次数已用完，放弃重连")
        }
    }

    setInterval(() => {
        if (ws != null && ws.readyState == 1) {
            ws.send("heartbeat")
        }
    }, 5000)

}


export {
    initWs,
    closeWs,
}