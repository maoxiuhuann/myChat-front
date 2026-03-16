import { session } from 'electron';
import {
    run,
    queryOne,
    queryAll,
    queryCount,
    insertOrReplace,
    insertOrIgnore,
    update,
    insert
} from './ADB'

import store from "../store";

const selectUserSessionByContactId = (contactId) => {
    let sql = 'select * from chat_session_user where user_id =? and  contact_id =?'
    return queryOne(sql, [store.getUserId(), contactId])
}

const addChatSessionUser = (sessionInfo) => {
    sessionInfo.userId = store.getUserId()
    insertOrIgnore("chat_session_user", sessionInfo)
}

const updateChatSessionUser = (sessionInfo) => {
    const paramData = {
        userId: store.getUserId(),
        contactId: sessionInfo.contactId
    }
    const updateInfo = Object.assign({}, sessionInfo)
    updateInfo.userId = null
    updateInfo.contactId = null
    return update("chat_session_user", updateInfo, paramData)
}

const saveOrUpdateChatSessionBatch4Init = (chatSessionList) => {
    return new Promise(async (resolve, reject) => {
        try {
            for (let i = 0; i < chatSessionList.length; i++) {
                /* const sessionInfo = chatSessionList[i]
                sessionInfo.status = 1
                let sessionData = await selectUserSessionByContactId(sessionInfo.contactId)
                if (sessionData) {
                    await updateChatSessionUser(sessionInfo)
                } else {
                    await addChatSessionUser(sessionInfo)
                } */

                const sessionInfo = chatSessionList[i]
                // 1. 删除这行强制赋值的代码
                // sessionInfo.status = 1 

                let sessionData = await selectUserSessionByContactId(sessionInfo.contactId)
                if (sessionData) {
                    // 2. 如果本地已存在该会话，使用本地的状态覆盖服务器的状态
                    // 这样如果本地删除了（status=0），更新后依然是 0，不会被“复活”
                    sessionInfo.status = sessionData.status
                    await updateChatSessionUser(sessionInfo)
                } else {
                    // 3. 如果是本地没有的新会话，默认状态设为 1（显示）
                    sessionInfo.status = 1
                    await addChatSessionUser(sessionInfo)
                }
            }
            resolve()
        } catch (error) {
            resolve()
        }

    })
}

//更新未读数
const updateNoReadCount = ({ contactId, noReadCount }) => {
    let sql = 'update chat_session_user set no_read_count = no_read_count + ? where user_id = ? and  contact_id = ?'
    return run(sql, [noReadCount, store.getUserId(), contactId])
}

const selectUserSessionList = () => {
    let sql = "select * from chat_session_user where user_id = ? and status = 1"
    return queryAll(sql, [store.getUserId()])
}

const delChatSession = (contactId) => {
    const paramData = {
        userId: store.getUserId(),
        contactId
    }
    const sessionInfo = {
        status: 0
    }
    return update("chat_session_user", sessionInfo, paramData)
}

const topChatSession = (contactId, topType) => {
    const paramData = {
        userId: store.getUserId(),
        contactId

    }
    const sessionInfo = {
        topType
    }
    return update("chat_session_user", sessionInfo, paramData)
}

const updateSessionInfo4Message = async (currentSessionId, { sessionId, contactName, lastMessage, lastReceiveTime, contactId, memberCount }) => {
    const params = [lastMessage, lastReceiveTime]
    let sql = "update chat_session_user set last_message = ?, last_receive_time = ? ,status = 1"
    if (contactName) {
        sql = sql + ",contact_name = ?"
        params.push(contactName)

    }
    if (memberCount != null) {
        sql = sql + ",member_count = ?"
        params.push(memberCount)
    }
    if (sessionId != currentSessionId) {
        sql = sql + ",no_read_count = no_read_count + 1"
    }
    sql = sql + " where user_id = ? and  contact_id = ?"
    params.push(store.getUserId())
    params.push(contactId)
    return run(sql, params)
}

const readAll = (contactId) => {
    let sql = "update chat_session_user set no_read_count = 0 where user_id = ? and contact_id = ?"
    return run(sql, [store.getUserId(), contactId])
}

const saveOrUpdate4Message = (currentSessionId, sessionInfo) => {
    return new Promise(async (resolve, reject) => {
        let sessionData = await selectUserSessionByContactId(sessionInfo.contactId)
        if (sessionData) {
            updateSessionInfo4Message(currentSessionId, sessionInfo)
        } else {
            sessionInfo.noReadCount = 1
            await addChatSessionUser(sessionInfo)
        }
        resolve()
    })
}

const updateGroupName = (contactId, groupName) => {
    const paramData = {
        userId: store.getUserId(), contactId
    }
    const sessionInfo = {
        contactName: groupName
    }
    return update("chat_session_user", sessionInfo, paramData)
}

const updateStatus = (contactId) => {
    const paramData = {
        userId: store.getUserId(), contactId
    }
    const sessionInfo = {
        status: 1
    }
    return update("chat_session_user", sessionInfo, paramData)
}

export {
    saveOrUpdateChatSessionBatch4Init,
    updateNoReadCount,
    selectUserSessionList,
    delChatSession,
    topChatSession,
    updateSessionInfo4Message,
    readAll,
    saveOrUpdate4Message,
    selectUserSessionByContactId,
    updateGroupName,
    updateStatus
}