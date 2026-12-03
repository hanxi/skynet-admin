# skynet-admin

skynet 集群管理工具

## 体验

```shell
docker pull hanxi/skynet-admin
docker run -p 2788:2788 -v skynet-admin-data:/data/db -d hanxi/skynet-admin
```

浏览器进入： <http://localhost:2788>

默认用户： `admin`
默认密码： `admin`

Docker 镜像内置 MongoDB 7.0，数据通过 `/data/db` 挂载到命名卷。升级旧版 MongoDB 部署时，先备份原数据库，再将数据恢复到新版 MongoDB。

从源码构建镜像时，在仓库根目录运行 `make pack`。Docker 会构建前端并生成本地 `skynet-admin` 镜像。

新版 Vue 3 前端位于本仓库的 `web/`。旧版源码及提交历史见 [skynet-admin-web](https://github.com/hanxi/skynet-admin-web)，主仓库最后使用的旧版提交为 `aefd699`。

## 本地运行

本项目使用 wlua 0.1.0 和 Skynet 自带的 Lua 5.5.1。在 Debian 或 Ubuntu 上安装 `git`、`build-essential`、`autoconf` 和 `libssl-dev`，然后在项目根目录执行以下命令。启动前请确认 `conf/wlua.conf` 中配置的 MongoDB 实例已运行，默认地址为 `127.0.0.1:27017`。

```sh
npm --prefix web ci
npm --prefix web run build
sudo sh install.sh
wlua version
wlua start
curl -fsS http://127.0.0.1:2788/
```

前端构建需要 Node.js 22.18+（22.x）或 Node.js 24+。开发前端时，保持 wlua 运行，在仓库根目录执行 `npm --prefix web run dev` 后打开 Vite 打印的本地地址。Vite 会将 API 请求转发到 `127.0.0.1:2788`。

在包含 `conf/wlua.conf` 的项目根目录运行以下命令。

| 命令 | 用途 |
| --- | --- |
| `wlua start` | 后台启动，等待 HTTP 服务就绪 |
| `wlua start --foreground` | 在当前终端运行，便于查看启动输出 |
| `wlua status` | 查看运行状态，服务停止时返回非零退出码 |
| `wlua reload` | 重载应用代码 |
| `wlua restart` | 重启服务，应用配置变更 |
| `wlua stop` | 正常停止服务并等待退出 |
| `wlua cutlog` | 轮转应用日志 |
| `wlua kill` | 强制停止服务，Linux 需要内核支持 pidfd |

应用日志位于 `log/wlua.log`，后台启动输出写入 `log/server.log`。 [wlua 0.1.0 命令说明](https://github.com/hanxi/wlua/blob/v0.1.0/README_zh.md#快速开始)

从 wlua 0.0.x 升级时，先在旧版工作区运行旧版 `wlua stop`。然后通过 `WLUA_HOME` 和 `WLUA_BIN` 指定新的安装目录和启动器，或备份并移开默认路径 `/usr/local/wlua` 和 `/usr/local/bin/wlua` 后重新安装。若使用自定义启动器路径，请将其所在目录加入 `PATH`。

## 功能

- 查看节点状态信息
- 基于 [wlua](https://github.com/hanxi/wlua) , 使用 cluster 协议管理节点
- 无需修改原有 skyent 节点代码，采用远程注入的方式操控节点（**依赖 service/service_provider.lua 的 close 接口，需要最新的 skynet 版本**）
- 方便自定义其他功能，比如向节点远程执行代码

## 后台接口文档

<http://home.hanxi.cc:2009/web/#/6/24>

## 截图

集群概览

![集群概览](img/dashboard.png)

添加节点

![添加节点](img/addnode.png)

查看节点列表

![节点管理](img/nodelist.png)

查看节点详情

![节点状态](img/nodedetail.png)

