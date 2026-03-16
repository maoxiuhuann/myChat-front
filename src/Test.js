const { exec } = require('child_process');

const test = async () => {
    const ffprobePath = "E:\\coding\\easychat-front\\assets\\ffprobe.exe";
    const ffmpegPath = "E:\\coding\\easychat-front\\assets\\ffmpeg.exe";
    const videoPath = "D:\\video-h265.mkv";
    const savePath = "D:\\video-h265.mkv_transforto.mp4";

    // 确保路径用双引号包裹
    let command = `"${ffprobePath}" -v error -select_streams v:0 -show_entries stream=codec_name "${videoPath}"`;


    let result = await executeCommand(command);
    console.log("ffprobe 结果:", result);

    result = result.replaceAll("\r\n", "")
    result = result.substring(result.indexOf("=") + 1)
    let codec = result.substring(0, result.indexOf("["))
    console.log("视频编码格式:", codec)
    if ("hevc" === codec) {
        command = `${ffmpegPath} -y -i "${videoPath}" -c:v libx265 -crf 20 "${savePath}`
        await executeCommand(command);
    }
    // 生成缩略图
    const coverPath = savePath + "_cover.png";
    command = `${ffmpegPath} -i "${savePath}" -y -vframes 1 -vf "scale=min(170\\,iw*min(170/iw\\,170/ih)):min(170\\,ih*min(170/iw\\,170/ih))" "${coverPath}"`
    await executeCommand(command);
};

const executeCommand = (command) => {
    return new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
            console.log("执行的 ffprobe 命令:", command);
            if (error) {
                console.log("执行出错:", error.message);
                reject(error);
                return;
            }
            if (stderr) {
                console.log("stderr:", stderr);
            }
            resolve(stdout);
        });
    });
};

// 运行测试函数
test().catch(console.error);
