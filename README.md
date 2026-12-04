# 社区内容审核 · Youmao Content Moderation

一个零运行时依赖的 Node.js 内容审核规则库和命令行工具。适用于论坛帖子、社区评论和其他用户生成内容（UGC），支持自定义词条、外链阈值、域名白名单和可追踪的判定原因。

[English](README.en.md)

## 快速开始

需要 Node.js 22 或更高版本。

```bash
git clone https://github.com/XJingWei/youmao-content-moderation.git
cd youmao-content-moderation
npm test
npm run moderate -- examples/policy.json examples/posts.jsonl
```

命令逐行输出 JSON 审核结果，示例分别覆盖 `allow`、`review` 和 `block`。将第二个文件参数写成 `-` 可从标准输入读取。遇到格式有误的行，命令会报告行号、继续处理后续记录，并以状态码 `2` 退出。

## 在服务中使用

```js
import { createModerator } from './src/index.js'

const moderate = createModerator({
  terms: [{ id: 'group-invites', term: '批量进群', decision: 'review' }],
  trustedDomains: ['example.org'],
  reviewLinkThreshold: 2
})

console.log(moderate('批量进群领取资料'))
// { decision: 'review', reasons: [{ type: 'term', id: 'group-invites', decision: 'review' }] }
```

- 匹配前做 Unicode NFKC 归一化、转小写并移除常见零宽字符。示例词条按子串匹配，部署前可用自己的语料校准规则。
- 不同外链去重并累计。白名单使用完整域名或其子域名匹配。
- 拒绝规则优先，其次待人工复核；通过规则筛查的内容会得到 `allow`。判定结果附规则 ID 或外链数量，便于接到人工审核队列。

本项目由友猫社区维护。其他模块见 [社区动态前端](https://github.com/XJingWei/youmao-community-feed) 和 [社区活动报名 API](https://github.com/XJingWei/youmao-community-events-api)。欢迎在 Issues 分享可复现的误判样例。

[MIT License](LICENSE)
