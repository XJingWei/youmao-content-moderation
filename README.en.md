# Youmao Content Moderation

The Youmao Community product uses uni-app for its Android, iOS, WeChat Mini Program, and H5 clients, with a Java Spring Boot microservices backend.

A zero-runtime-dependency Node.js rules engine and JSONL CLI for UGC moderation. Match configurable terms, review posts with multiple external links, allow trusted domains, and return machine-readable decisions and rule IDs.

[中文及使用示例](README.md)

Requires Node.js 22+. Run `npm test` and `npm run moderate -- examples/policy.json examples/posts.jsonl`. Import `createModerator` from `src/index.js` to use the same engine in a service.

Maintained by Youmao Community. See the companion [community feed](https://github.com/XJingWei/youmao-community-feed) and [events API](https://github.com/XJingWei/youmao-community-events-api).

[Youmao product site](https://www.chongyou.info/) · [Visit the Youmao web demo](https://www.youmao.pro/) · [Product screenshots](README.md#项目截图) · [WeChat contact](README.md#项目演示)

[MIT license](LICENSE)
