import { ElMessageBox } from 'element-plus'

const confirm = ({ message, okfun, showCancelBtn = true, oktext = '确定' }) => {
    ElMessageBox.confirm(message, '提示', {
        "close-on-click-modal": false,
        confirmButtonText: oktext,
        cancelButtonText: '取消',
        showCancelButton: showCancelBtn,
        type: 'info'
    }).then(() => {
        if (okfun) {
            okfun()
        }
    }).catch(() => {
    })
}

export default confirm