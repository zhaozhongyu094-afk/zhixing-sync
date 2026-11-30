# 知行工作站 · 独立 EdgeOne 资料转发

此目录是一个独立 EdgeOne Pages / Makers 项目，不应覆盖现有个人网站。只部署这里的源码；不得打包手机同步文件夹、私有 Wiki 或工作站本地配置。默认项目域名仅供预览与无私人资料的测试。在中国大陆用作日常同步时，给独立项目 Production 绑定自己的子域（如 `sync.nolansage.online`），不改主站或 `www`。加速区域含中国大陆时，先按腾讯要求完成备案；区域确定后，用手机实际移动网络验收。参见 [腾讯域名规则](https://edgeone.cloud.tencent.com/pages/document/162936836982489088)。

1. 创建独立项目并部署本目录。确认项目支持 Cloud Functions 和 Blob，以平台控制台为准。转发入口为 `https://<项目域名>/api/zhixing`。
2. 生产子域已就绪后，从桌面工作站目录运行 `python relay_sync.py init https://<生产子域>/api/zhixing`，第一次只生成配置，不上传。Python 需要 cryptography。
3. 从工作站本地数据目录 `%LOCALAPPDATA%\StudyWorkbench` 的 `relay-edgeone.env` 将两项 ZHIXING_READ_TOKEN 和 ZHIXING_WRITE_TOKEN 填到该独立项目的环境变量。不要上传这个文件本身或提交到 Git。按平台操作重新部署并确认函数生效。
4. 用私人渠道把 `relay-phone.zxpair` 传到自己的手机，安卓 1.7 → 连接 → 导入云端转发配对。配对文件同时有读取凭据和解密密钥，勿公开。安装包本身不包含凭据。
5. 先以测试配置跑两次不同的合成快照：匿名读取与交叉令牌应拒绝，授权写后用手机流量读取新版、确认电脑离线后仍可读。不要把预览地址或密钥发到聊天。接口强一致读的是 Blob，不能套用 KV 的刷新时间；单个密文封包上限 512 KiB。确认要同步课表、项目、待办、自动学习建议和精选目录后，运行 `python relay_sync.py enable`，工作站运行时约两分钟内开始尝试。关闭时最后一版仍可读取。暂停上传用 `disable`；暂停不是删除云端密文。需要撤销配对时轮换项目的读取凭据并重配；需要清空快照时在项目存储里删除 `latest.json`。

电脑先用 AES-256-GCM 加密，手机解密；EdgeOne 没有手机解密密钥、仅转发和保存一份密文。未授权读写分别被拒绝。手机仅看最近成功快照；没有实时远控或双向编辑。
