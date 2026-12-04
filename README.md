# 友猫社区内容审核 · Node.js 帖子 / 评论 / UGC 规则库

[English](README.en.md)

## 项目介绍

友猫社区内容审核是一个零运行时依赖的 **Node.js 规则库与 JSONL 命令行工具**。可用于论坛帖子、动态、问答和评论的初筛。接入时可以在发布接口中调用规则库，也可以通过命令行对已有样本批量回放，查看规则是否符合社区运营需求。

友猫社区产品覆盖移动端 App、小程序和 H5，包含图文和视频动态、话题、圈子、问答、点赞与评论，以及即时通讯和运营管理等模块。具体界面和版本功能可在产品演示与文档中查看。

## 项目演示

- **开源审核示例**：下方「快速开始」提供可直接运行的规则配置和三条样本，分别演示通过、人工复核和拦截。
- **友猫社区产品**：访问 [Web 演示](https://www.youmao.pro/) 查看社区内容和互动入口，或扫码体验移动端。

**扫码联系与体验**

<table>
  <thead>
    <tr>
      <th>友猫微信 · 技术交流与产品咨询</th>
      <th>App 体验</th>
      <th>微信小程序</th>
      <th>手机 H5</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img width="155" src="./docs/youmao/wechat.png" alt="友猫微信联系二维码"></td>
      <td align="center"><a href="https://app.youmao.pro/"><img width="125" src="./docs/youmao/app-qr.png" alt="友猫 App 体验二维码"></a></td>
      <td align="center"><img width="125" src="./docs/youmao/mini-qr.jpg" alt="友猫微信小程序码"></td>
      <td align="center"><a href="https://m.youmao.pro/"><img width="125" src="./docs/youmao/h5-qr.png" alt="友猫手机 H5 体验二维码"></a></td>
    </tr>
  </tbody>
</table>

## 相关链接

- [宠友信息官网](https://www.chongyou.info/)
- [友猫社区 Web 演示](https://www.youmao.pro/)
- [友猫社区功能文档及白皮书](https://www.yuque.com/ecvnlg/bi6m7t)
- [友猫社区原项目介绍](https://gitee.com/hjw_Blog/social-app)


## 项目截图

### 友猫社区产品界面

左图是社区首页与发现入口，右图是个人中心。完整长图还包含广场、圈子、消息和其他产品模块。

| 社区首页与发现 | 个人中心 |
| --- | --- |
| [![友猫社区首页，含发现、内容流与社区功能导航](./docs/youmao/product-discovery.webp)](./docs/youmao/youmao-v2-1.webp) | [![友猫社区个人中心，含个人资料、互动和服务入口](./docs/youmao/product-member.webp)](./docs/youmao/youmao-v2-2.webp) |

<details>
<summary>展开两张完整的友猫社区 V2 产品长图</summary>

![友猫社区 V2 产品长图一，展示首页、内容流、圈子和问答等模块](./docs/youmao/youmao-v2-1.webp)

![友猫社区 V2 产品长图二，展示个人中心、消息互动与其他模块](./docs/youmao/youmao-v2-2.webp)

</details>

[查看完整长图一](./docs/youmao/youmao-v2-1.webp) · [查看完整长图二](./docs/youmao/youmao-v2-2.webp)


## 功能介绍

| 模块 | 功能与输出 |
| --- | --- |
| 文本归一化 | 统一全角与兼容字符的表示、转换为小写并移除常见零宽字符，再执行词条匹配 |
| 词条规则 | 配置规则 ID、词条和动作。按子串检测命中，支持交由人工复核或直接拦截 |
| 外链检查 | 统计去重后的 HTTP 和 HTTPS 外链，达到阈值后返回复核结果 |
| 可信域名 | 完整域名及其子域名可加入白名单，白名单链接不计入外链阈值 |
| 判定与原因 | 拦截规则优先，复核其次。响应包含规则 ID 或外链数量，供业务系统展示或记录 |
| 批量审核 | JSONL 文件及标准输入均可使用。坏行输出行号，余下有效记录继续处理 |

| 判定 | 社区接入示例 |
| --- | --- |
| `allow` | 规则初筛通过，进入业务的发布流程 |
| `review` | 进入人工审核队列，复核命中原因 |
| `block` | 由业务接口执行拦截，记录规则 ID 供排查 |

## 软件架构

| 位置 | 职责 |
| --- | --- |
| `src/index.js` | 校验并构造规则、归一化文本、应用词条与外链规则 |
| `src/cli.js` | 读取 JSONL，逐行输出判定结果和坏行信息 |
| `examples/policy.json` | 示例策略，包含词条、白名单和外链阈值 |
| `examples/posts.jsonl` | 用于回放验证的三条样本 |
| `src/moderation.test.js` | 覆盖判定优先级、域名匹配、输入校验与 CLI 错误处理 |

## 快速开始

需要 Node.js 22 或更高版本。

```bash
git clone https://github.com/XJingWei/youmao-content-moderation.git
cd youmao-content-moderation
npm test
npm run moderate -- examples/policy.json examples/posts.jsonl
```

输出按输入顺序包含 `allow`、`review` 和 `block`。输入参数改为 `-` 就从标准输入读取。格式有误的行会输出错误信息，批次跑完后以状态码 `2` 退出。

### 接入发布流程

```js
import { createModerator } from './src/index.js'

const moderate = createModerator({
  terms: [{ id: 'group-invites', term: '批量进群', decision: 'review' }],
  trustedDomains: ['example.org'],
  reviewLinkThreshold: 2
})

const result = moderate('批量进群领取资料')
// result.decision === 'review'
// result.reasons[0].id === 'group-invites'
```

可以先用历史帖子和评论回放词条与外链策略，观察误判，再决定哪些规则交给人工复核。规则库返回判定与原因，发帖状态写入和人工审核界面由接入方处理。

## 相关开源项目

- 社区动态前端 · [GitHub](https://github.com/XJingWei/youmao-community-feed) · [Gitee](https://gitee.com/hjw_Blog/youmao-community-feed)
- 社区活动报名 API · [GitHub](https://github.com/XJingWei/youmao-community-events-api) · [Gitee](https://gitee.com/hjw_Blog/youmao-community-events-api)

## 交流与许可

代码问题欢迎通过当前仓库的 Issues 提交，附上运行环境和复现步骤。产品功能、源码和接入咨询可扫上面的友猫微信二维码。

示例代码采用 [MIT 许可](LICENSE)。友猫产品图与二维码由友猫提供，保留相关权利。
