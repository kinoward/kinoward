# Node 直接运行 .ts 时报 ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX

## TL;DR

`npm run build` 一启动就报错。原因是 Node 24 的类型剥离只删除类型标注，不支持需要编译成代码的 TS 语法，比如构造函数的参数属性。修复方法是改写成普通的字段声明。

**日期**: 2026-11-28
**症状**: 运行时报 `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`，位置指向 `src/svg.ts` 里 `Doc` 类构造函数的参数属性（`constructor(private w: number, …)` 这种写法）。
**根因**: Node 24 原生运行 TypeScript 采用 strip-only 方式，只擦除类型，不做代码转换。参数属性、`enum`、`namespace` 这些需要生成代码的语法都不支持。
**修复**: 在类里显式声明字段，再在构造函数里赋值（见 `src/svg.ts` 的 `Doc`）。
**预防**: 本项目不引入 tsc 或其他构建步骤，`package.json` 里写的是 `engines.node >= 24`。写 TS 时避开参数属性、`enum`、`namespace`；需要文件路径时可以用 `import.meta.dirname`、`import.meta.main`。
