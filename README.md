# 友猫社区内容审核 · 论坛帖子、评论与 UGC 文本规则

[访问友猫官网](https://www.chongyou.info/) · [English](README.en.md)

## 项目介绍

**友猫产品技术架构**　前端采用 uni-app，覆盖 Android、iOS、微信小程序和 H5。后端采用 Java Spring Boot 微服务架构。

友猫社区支持用户发布图文、视频、文章和问答，并提供评论、帖子举报、圈子管理等运营功能。运营方可以在后台管理帖子、评论和问答。对论坛、兴趣社区或品牌社群，内容审核通常涉及发布前的规则初筛、命中后的人工复核，以及上线后的举报处理。

### 社区内容安全和运营场景

| 场景 | 可以怎样接入 |
| --- | --- |
| 论坛帖子和社区动态 | 在写入前检查文本，标记推广词、重复引流文案或外链较多的帖子 |
| 评论和问答治理 | 按场景分别配置词条和外链阈值，命中记录进入人工审核队列 |
| UGC 内容风控 | 给可信官网和文档域名配置白名单，并用规则 ID 记录触发原因 |
| 历史内容复查 | 将已脱敏样本导出为 JSONL，批量回放并检查策略调整带来的误判 |

### 本仓库覆盖的文本审核工具

仓库包含一个零运行时依赖的文本规则库和 JSONL 命令行工具，可嵌入发帖接口，也可用于离线扫描。实现包括 Unicode 归一化、词条匹配、外链去重、白名单和可追踪的判定原因。适用于 UGC 文本初筛和人工审核分流。

## 项目演示

- [访问友猫官网，查看产品演示、功能及下载入口](https://www.chongyou.info/)
- [打开友猫 Web 端](https://www.youmao.pro/)，或使用下方二维码体验 App、小程序和手机 H5。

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

## 开源示例架构

| 位置 | 职责 |
| --- | --- |
| `src/index.js` | 校验并构造规则、归一化文本、应用词条与外链规则 |
| `src/cli.js` | 读取 JSONL，逐行输出判定结果和坏行信息 |
| `examples/policy.json` | 示例策略，包含词条、白名单和外链阈值 |
| `examples/posts.jsonl` | 用于回放验证的三条样本 |
| `src/moderation.test.js` | 覆盖判定优先级、域名匹配、输入校验与 CLI 错误处理 |

## 快速开始

本仓库的独立审核工具需要 Node.js 22 或更高版本。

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

## 内容审核工具接入问题

### 文本规则怎样接入发布接口和审核队列？

在保存帖子或评论前调用 `moderate(text)`，使用结果中的 `decision` 控制发布流程。进入复核时可记录对象 ID、规则 ID 和命中原因，便于运营人员回看并调整策略。

### 支持图片、视频或模型审核吗？

仓库实现文字和链接的规则检查。图片、视频或模型审核可以由业务服务接入，再合并各自的判定结果。

### 怎么评估敏感词与外链策略的误判？

用 JSONL 导入有预期结果的脱敏样本，逐条检查命中原因。对子串命中范围过宽的词条，可先设为 `review`，再依据人工样本调整。

## 相关开源项目

- 社区动态前端 · [GitHub](https://github.com/XJingWei/youmao-community-feed) · [Gitee](https://gitee.com/hjw_Blog/youmao-community-feed)
- 社区活动报名 API · [GitHub](https://github.com/XJingWei/youmao-community-events-api) · [Gitee](https://gitee.com/hjw_Blog/youmao-community-events-api)

## 交流与许可

代码问题欢迎通过当前仓库的 Issues 提交，附上运行环境和复现步骤。产品功能、源码和接入咨询可扫上面的友猫微信二维码。

示例代码采用 [MIT 许可](LICENSE)。友猫产品图与二维码由友猫提供，保留相关权利。

## 项目截图

以下两张长图来自友猫社区 V2 产品资料，展示移动端的首页、内容广场、圈子、个人中心、即时通讯及运营入口。

![友猫社区 V2 产品长图一，展示社区首页、内容信息流、话题圈子与问答入口](./docs/youmao/youmao-v2-1.webp)

![友猫社区 V2 产品长图二，展示社区个人中心、即时通讯、消息与运营模块](./docs/youmao/youmao-v2-2.webp)
