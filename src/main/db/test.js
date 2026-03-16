const toCamelCase = (str) => {
    return str.replace(/_([a-z])/g, function (match, p1) {
        return String.fromCharCode(p1.charCodeAt(0) - 32);
    });
};


const convertDbObj2BizObj = (data) => {
    if (!data) {
        return null
    }
    const bizData = {}
    for (let item in data) {

        bizData[toCamelCase(item)] = data[item]
    }
    return bizData
}

const str = "user_name";
const str1 = convertDbObj2BizObj({
    user_id: 1111,
    user_name: "zhangsan"
})

const preper = "?".repeat(3).split("").join(",")

const globalColumnsMap = {
    user_setting: {
        userId: 'user_id',
        email: 'email',
        sysSetting: 'sys_setting',
        contactNoRead: 'contact_no_read',
        serverPort: 'server_port'
    },
    chat_message: {
        userId: 'user_id',
        messageId: 'message_id',
        sessionId: 'session_id',
        messageType: 'message_type',
        messageContent: 'message_content',
        contactType: 'contact_type',
        sendUserId: 'send_user_id',
        sendUserNickName: 'send_user_nick_name',
        sendTime: 'send_time',
        status: 'status',
        fileSize: 'file_size',
        fileName: 'file_name',
        filePath: 'file_path',
        fileType: 'file_type'
    },
    chat_session_user: {
        userId: 'user_id',
        contactId: 'contact_id',
        contactType: 'contact_type',
        sessionId: 'session_id',
        status: 'status',
        contactName: 'contact_name',
        lastMessage: 'last_message',
        lastReceiveTime: 'last_receive_time',
        noReadCount: 'no_read_count',
        memberCount: 'member_count',
        topType: 'top_type'
    }
}

const insert = (sqlPrefix, tableName, data) => {
    const columnsMap = globalColumnsMap[tableName]
    const dbCloumns = []
    const params = []
    for (let item in data) {
        if (data[item] != undefined && columnsMap[item] != undefined) {
            dbCloumns.push(columnsMap[item])
            params.push(data[item])
        }
    }
    const preper = "?".repeat(dbCloumns.length).split("").join(",")
    const sql = `${sqlPrefix} ${tableName} (${dbCloumns.join(",")}) VALUES (${preper})`
    console.log(sql)
}

const update = (tableName, data, paramData) => {
    const columnsMap = globalColumnsMap[tableName]
    const dbCloumns = []
    const params = []
    const whereCloumns = []
    for (let item in data) {
        if (data[item] != undefined && columnsMap[item] != undefined) {
            dbCloumns.push(`${columnsMap[item]}=?`)
            params.push(data[item])
        }
    }

    for (let item in paramData) {
        if (paramData[item] != undefined && columnsMap[item] != undefined) {
            params.push(paramData[item])
            whereCloumns.push(`${columnsMap[item]}=?`)
        }
    }

    const sql = `update ${tableName} set ${dbCloumns.join(",")} ${whereCloumns.length > 0 ? 'where ' : ''}${whereCloumns.join(" and ")}`
    console.log(sql)
}

update("chat_message", {
    userId: "123",
    messageId: "456",
    messageType: "1",
}, {
    userId: "123",
    messageId: "45",
})

