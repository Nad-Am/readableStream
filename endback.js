const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer(async (req, res) => {
  // 处理下载请求
  if (req.url === '/api/download' && req.method === 'GET') {
    try {
      const filePath = path.join(__dirname, 'largefile.bin');
      
      // 检查文件是否存在，如果不存在则创建
      if (!fs.existsSync(filePath)) {
        console.log('创建测试文件中...');
        
        // 使用Promise确保文件创建完成
        await createLargeFile(filePath);
        console.log('测试文件创建完成');
      }
      
      // 获取文件信息
      const stat = fs.statSync(filePath);
      const fileSize = stat.size;
      
      // 设置响应头
      res.setHeader('Content-Length', fileSize);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', 'attachment; filename="largefile.bin"');
      
      // 使用流式传输文件
      const fileStream = fs.createReadStream(filePath);
      
      // 处理错误
      fileStream.on('error', (err) => {
        console.error('文件读取错误:', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end('文件读取错误');
        }
      });
      
      // 管道传输文件到响应
      fileStream.pipe(res);
      
    } catch (error) {
      console.error('服务器错误:', error);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('服务器错误: ' + error.message);
      }
    }
  } else if (req.url === '/normal'){
    // 返回前端页面
    res.setHeader('Content-Type', 'text/html');
    const html = fs.readFileSync(path.join(__dirname, 'frontend.html'), 'utf-8');
    res.end(html);
  } else {
    // 返回前端页面
    res.setHeader('Content-Type', 'text/html');
    const html = fs.readFileSync(path.join(__dirname, 'frontend-stream.html'), 'utf-8');
    res.end(html);
  }
});


// 创建大文件的函数
function createLargeFile(filePath) {
    return new Promise((resolve, reject) => {
      // 创建100MB的文件
      const fileSize = 3000 * 1024 * 1024;
      const chunkSize = 64 * 1024; // 64KB
      const chunks = fileSize / chunkSize;
      
      const writeStream = fs.createWriteStream(filePath);
      let writtenChunks = 0;
      
      writeStream.on('error', reject);
      writeStream.on('finish', resolve);
      
      // 使用函数递归写入而不是for循环，避免阻塞事件循环
      const writeChunk = () => {
        let canContinue = true;
        while (writtenChunks < chunks && canContinue) {
          // 生成随机数据
          const buffer = Buffer.alloc(chunkSize, Math.random().toString(36).substring(2));
          canContinue = writeStream.write(buffer);
          writtenChunks++;
        }
        
        if (writtenChunks < chunks) {
          // 如果内部缓冲区已满，等待drain事件
          writeStream.once('drain', writeChunk);
        } else {
          // 所有数据已写入
          writeStream.end();
        }
      };
      
      writeChunk();
    });
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});