import { ca, el } from "element-plus/es/locales.mjs"

const regs = {
    email: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/,
    number: /^\+?[0-9]+(\.[0-9]+)?$/,
    password: /^(?![a-zA-Z]+$)(?!\d+$)(?![^\da-zA-Z\s]+$).{1,20}$/,
    version: /^[0-9\.]+$/
}

const verify = (rule, value,reg,callback) =>{
    if(value){
        if(reg.test(value)){
            callback();
        }else{
            callback(new Error(rule.message))
        }
    }else{
        callback();
    }
}

const checkPassword = (value)=>{
    return regs.password.test(value);
}

const checkEmail = (value)=>{
    return regs.email.test(value);
}

const password = (rule,value,callback)=>{
    return verify(rule,value,regs.password,callback)
}

const number = (rule,value,callback)=>{
    return verify(rule,value,regs.number,callback)
}

export default {
    checkPassword,
    checkEmail,
    password,
    number
}