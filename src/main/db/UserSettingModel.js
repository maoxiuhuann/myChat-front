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
const os = require("os")
const NODE_ENV = process.env.NODE_ENV

import store from "../store";
import { startLoaclServer } from '../file';

const userDir = os.homedir()


const updateContactNoReadCount = async ({ userId, noReadCount }) => {
    return new Promise(async (resolve, reject) => {
        let sql = null
        if (noReadCount === 0) {
            resolve()
            return
        }
        if (noReadCount) {
            sql = `update user_setting set contact_no_read= contact_no_read + ? where user_id=?`
        } else {
            //清空未读数
            noReadCount = 0
            sql = `update user_setting set contact_no_read=? where user_id=?`
        }
        await run(sql, [noReadCount, userId])
        resolve()
    })
}

const addUserSetting = async (userId, email) => {
    let sql = "select max(server_port) as server_port from user_setting"
    let { serverPort } = await queryOne(sql, [])
    if (serverPort === null) {
        serverPort = 11240
    } else {
        serverPort++
    }
    const sysSetting = {
        localFileFolder: userDir + (NODE_ENV === "development" ? "\\.ezchatdev\\" : "\\.ezchat\\") + "fileStorage\\",
    }
    sql = "select * from user_setting where user_id= ?"
    const userInfo = await queryOne(sql, [userId])
    let resultServerPort = null
    let localFileFolder = sysSetting.localFileFolder + userId;
    if (userInfo) {
        await update("user_setting", { "email": email }, { "userId": userId })
        resultServerPort = userInfo.serverPort
        localFileFolder = JSON.parse(userInfo.sysSetting).localFileFolder + userId
    } else {
        await insertOrIgnore("user_setting", {
            userId: userId,
            email: email,
            sysSetting: JSON.stringify(sysSetting),
            contactNoRead: 0,
            serverPort: serverPort
        })
        resultServerPort = serverPort
    }
    // 启动本地服务
    startLoaclServer(resultServerPort)
    store.setUserData("localServerPort", resultServerPort)
    store.setUserData("localFileFolder", localFileFolder)
}

const selectSettingInfo = (userId) => {
    let sql = "select * from user_setting where user_id = ?"
    return queryOne(sql, [userId])
}

const updateSysSetting = (sysSetting) => {
    const data = {
        sysSetting
    }
    const paramData = {
        userId: store.getUserId()
    }
    return update("user_setting", data, paramData)
}

const loadLocalUser = () => {
    let sql = "select email from user_setting where email is not null"
    return queryAll(sql, [])
}

export {
    updateContactNoReadCount,
    addUserSetting,
    selectSettingInfo,
    updateSysSetting,
    loadLocalUser
}