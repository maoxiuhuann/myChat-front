import { add_Tables, alter_Tables, add_Index } from "./Tables"
const fs = require("fs")
const sqlite3 = require("sqlite3").verbose()
const os = require("os")
const NODE_ENV = process.env.NODE_ENV

const userDir = os.homedir()
const dbFolder = userDir + (NODE_ENV === "development" ? "\\.ezchatdev\\" : "\\.ezchat\\")
if (!fs.existsSync(dbFolder)) {
    fs.mkdirSync(dbFolder)
}

const db = new sqlite3.Database(dbFolder + "ezchatLocal.db")

const globalColumnsMap = {}

const createTable = () => {
    return new Promise(async (resolve, reject) => {
        for (const item of add_Tables) {
            await db.run(item)
        }

        for (const item of add_Index) {
            await db.run(item)
        }

        for (const item of alter_Tables) {
            const fieldList = await queryAll(`PRAGMA table_info(${item.tableName})`, []);
            const field = fieldList.some(row => row.name === item.field)
            if (!field) {
                await db.run(sql)
            }
        }

        resolve()
    })
}

const initTableColumnsMap = async () => {
    let sql = `select name from sqlite_master where type = 'table' and name != 'sqlite_sequence'`
    let tables = await queryAll(sql, [])
    for (let i = 0; i < tables.length; i++) {
        sql = `PRAGMA table_info(${tables[i].name})`
        let columns = await queryAll(sql, [])
        const columnMapItem = {}
        for (let j = 0; j < columns.length; j++) {
            columnMapItem[toCamelCase(columns[j].name)] = columns[j].name
        }
        globalColumnsMap[tables[i].name] = columnMapItem

    }
    console.log(globalColumnsMap)
}



const queryAll = (sql, params) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(sql)
        stmt.all(params, function (err, row) {
            if (err) {
                resolve([])
            }
            row.forEach((item, index) => {
                row[index] = convertDbObj2BizObj(item)
            })
            console.log(`执行的sql语句:${sql}，参数：${params}，结果：${JSON.stringify(row)} 记录数：${this.changes}`)
            resolve(row)
        })
        stmt.finalize()
    })
}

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

const toCamelCase = (str) => {
    return str.replace(/_([a-z])/g, function (match, p1) {
        return String.fromCharCode(p1.charCodeAt(0) - 32);
    });
};

const queryCount = (sql, params) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(sql)
        stmt.get(params, function (err, row) {
            if (err) {
                resolve(0)
            }

            resolve(Array.from(Object.values(row))[0])
        })
        stmt.finalize()
    })
}

const queryOne = (sql, params) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(sql)
        stmt.get(params, function (err, row) {
            if (err) {
                resolve({})
            }
            console.log(`执行的sql语句:${sql}，参数：${params}，结果：${JSON.stringify(row)} 记录数：${this.changes}`)
            resolve(convertDbObj2BizObj(row))
        })
        stmt.finalize()
    })
}

const run = (sql, params) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(sql)
        stmt.run(params, function (err, row) {
            if (err) {
                console.error(`执行的sql语句:${sql}，参数：${params}，结果：${err}`)
                resolve("操作数据库失败")
            }
            console.log(`执行的sql语句:${sql}，参数：${params}，结果：${JSON.stringify(row)} 记录数：${this.changes}`)
            resolve(this.changes)
        })
        stmt.finalize()
    })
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
    return run(sql, params)
}

const insertOrReplace = (tableName, data) => {
    return insert("insert or replace into", tableName, data)
}

const insertOrIgnore = (tableName, data) => {
    return insert("insert or ignore into", tableName, data)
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
    return run(sql, params)
}

const init = () => {
    db.serialize(async () => {
        await createTable()
        await initTableColumnsMap()
    })
}

init()

export {
    run,
    queryOne,
    queryAll,
    queryCount,
    insertOrReplace,
    insertOrIgnore,
    update,
    insert
}