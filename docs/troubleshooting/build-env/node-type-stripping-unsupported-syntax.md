# Node 直接运行 TypeScript 时报 ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX

## TL;DR

先检查 `node --version` 和报错所指的语法。项目直接用 Node.js 运行 TypeScript，避免使用需要额外生成 JavaScript 的语法。

**历史案例**　2026-11-28，构造函数参数属性使构建在启动阶段失败。

- **原因**　Node 的类型剥离会移除类型标注，无法直接处理 `constructor(private width: number)` 这种需要创建字段的写法。
- **修复**　声明类字段并在构造函数中赋值，参考 [Doc](../../../src/svg.ts)。
- **预防**　按 [package.json](../../../package.json) 使用 Node.js 24 或更新版本。改动后运行相关脚本，确认原入口能启动。
