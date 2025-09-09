### 一个前端处理大文件下载的例子

#### 项目启动
node v14.17.0+
```bash
cd readableStream
node endback.js
```

#### 项目结构

```
readableStream
├── frontend-stream.html //通过FileSystemFileHandle流式写入文件到前端
├── frontend.html        //通过Blob对象写入文件到前端
├── endback.js           //后端服务器
├── REDME.md
```
