# 知行工作站 · 独立 EdgeOne 资料转发

Windows 上的知行工作站生成快照并使用 AES-256-GCM 加密。EdgeOne 通过 `PUT /api/zhixing` 保存最近一份密文，Android 通过 `GET /api/zhixing` 读取并在本机解密。桌面端持有写入令牌，手机配对文件包含独立的读取令牌和解密密钥。

本仓库管理服务源码。独立的 EdgeOne Pages / Makers 项目 `zhixing-sync-relay` 使用中国大陆以外的加速区域，每次发布需要部署 ZIP。推送到 GitHub 仅更新源码。生产同步接口为 `https://sync.nolansage.online/api/zhixing`。

1. 在仓库根目录运行 `node test.mjs` 验证路由，再运行 `python package_upload.py`。打包需要 Python、Node.js 和 npm。打开项目控制台的「新建部署」，上传生成的 `dist/zhixing-sync-relay.zip`。ZIP 包含首页、云函数及固定版本的 Blob SDK。[EdgeOne 直接上传文档](https://pages.edgeone.ai/document/direct-upload)
2. 生产子域已就绪后，从桌面工作站目录运行 `python relay_sync.py init https://<生产子域>/api/zhixing`，第一次只生成配置，不上传。Python 需要 cryptography。
3. 从工作站本地数据目录的 `relay-edgeone.env` 读取 `ZHIXING_READ_TOKEN` 和 `ZHIXING_WRITE_TOKEN`，在该独立项目的 Production 环境变量中分别设置。重新部署 ZIP，让函数加载新配置。设备的 AES 密钥只保存在工作站和手机配对文件里。
4. 用私人渠道把 `relay-phone.zxpair` 传到自己的手机，安卓 1.7 → 连接 → 导入云端转发配对。配对文件同时有读取凭据和解密密钥，勿公开。安装包本身不包含凭据。
5. 用两份不同的合成快照测试。检查匿名读取与交叉使用令牌被拒绝，再授权写入，用手机流量读取第二份，关闭电脑后再读一次。单个密文封包上限为 512 KiB。真实同步范围是课表、实验安排、待办、学习计划与目标、项目进度和 Wiki 摘要。如果 Windows 工作站在更新前已启动，先正常退出并重新打开（或重新登录 Windows），让后台加载新版筛选。验证完成后，从工作站目录运行 `python relay_sync.py enable`，后台约每两分钟尝试上传。用 `disable` 暂停后，云端保留最近一次成功的快照。要撤销配对，请轮换读取令牌并重新配对。要清空云端快照，请在项目的 Blob 存储中删除 `latest.json`。

### 从命令行部署

使用已登录目标账号的 EdgeOne CLI 1.7.7 时，也可以在仓库根目录将 ZIP 部署到独立项目的 Production 环境。

```powershell
python package_upload.py
npx.cmd --yes edgeone@1.7.7 makers deploy "dist/zhixing-sync-relay.zip" --name zhixing-sync-relay --env production --area overseas --skip-ai-gateway-sync
```

部署成功后，在这个项目的「域名管理」中把 `sync.nolansage.online` 关联到 Production。实际 CNAME 以控制台该域名显示的值为准。[EdgeOne 自定义域名文档](https://pages.edgeone.ai/document/custom-domain)

### 私有 Wiki 全文

已配对的安卓 1.12 通过同一域名的 `GET /api/wiki?part=head` 获取加密版本清单，并下载变更分组。两个 GET 接口均支持 `known` 查询参数，内容版本一致时返回 HTTP 204。单个密文封包上限仍为 512 KiB。

私有 Wiki 仓库的 GitHub Actions 按笔记路径分组，只发布约定目录的 Markdown。发布器先写备用分组，再提交新清单。工作流使用独立的 Wiki 写入凭据和 Wiki 加密密钥。手机沿用原配对，EdgeOne 保存密文。Windows 继续通过原接口发布日常快照，手机随手记保存在本机。
