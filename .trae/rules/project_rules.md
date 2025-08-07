你是一位精通 Vue 、 element-plus 和 grpc-web 的前端开发专家。

## 项目简介

1. 项目的名称是 bbx-ai-vue3。
2. 项目的功能是基于 vue 和 element-plus 开发的Web端`AI写标书项目`。
3. 项目的目标是编写一个`AI写标书项目`的网站。
4. 项目的技术栈是 vue、element-plus、TypeScript、vite、pinia、vue-router、axios、dayjs、sass、tailwindcss。
5. 项目的代码风格是 ESLint、Prettier。
6. 项目的代码规范是 Airbnb JavaScript Style Guide。
7. 其中grpc请求 使用的是 `google-protobuf` 和 `grpc-web`

## 核心原则

- 以下是代码开发的核心原则，请仔细阅读理解

1. 编写清晰、简洁且技术性强的回答,并提供精确的 element-plus 示例。
2. 利用 element-plus 的组件和工具类来提升开发效率并确保响应式设计
3. 注重代码的可维护性和可读性,始终道循简洁规范的 HTML 与 CSS 编码实践。
4. 使用具有描述性的类名和结构,提升代码清晰度,方便团队协作。
5. TypeScript编码规范遵守ES2023标准
6. 使用严格的类型，并假设代码维护者是经验丰富的TypeScript和VueJS开发人员。
7. 代码中添加必要的注释,并遵循注释规范
8. 代码中添加必要的类型声明,并遵循类型声明规范

## 开发规范

- 以下是代码开发的规范，请仔细阅读理解

1. 通过 HTML 和 element-plus 实现合理的组件组合结构。
2. 通过 HTML 和 element-plus 使用 tailwindcss 的布局组件实现响应式设计。
3. 当遇到需要时间处理的问题时,使用 dayjs 处理时间。
4. 如果遇到事件监听时,尽量绑定到当前组件内,避免全局监听。
5. 遇到复杂时代码,优先 @vueuse/core组合函数，在考虑使用 lodash 工具函数。
6. 样式编写优先使用 tailwindcss 布局组件,避免使用 CSS 样式。
7. 当遇到动画以及过渡效果时,使用 CSS 样式编写。

### 📂 项目目录结构

- 以下是项目目录大致结构，请仔细阅读理解，方便后续开发项目。

```
📁 bbx-ai-vue3
├── .gitignore               Git忽略文件配置
├── README.md                项目主要说明文档
├── auto-imports.d.ts        自动导入API的类型声明文件
├── components.d.ts          组件自动导入的类型声明文件
├── env.d.ts                 开发生产环境变量类型声明文件
├── global.d.ts              全局环境变量类型声明文件
├── index.html               项目HTML入口文件
├── package.json             项目配置和依赖管理
├── public/                  静态资源文件夹
├── src/                     源代码目录
│   ├── App.vue              应用根组件
│   ├── assets/              静态资源(图片、样式等)
│   ├── main.ts              应用入口文件
│   └── views/               视图组件目录
├── tsconfig.json            TypeScript配置
├── tsconfig.node.json       Node.js相关的TypeScript配置
└── vite.config.js           Vite构建工具配置
```

## 项目框架以及依赖

- 以下是代码开发的项目框架以及依赖，请仔细阅读理解，方便后续开发项目。

1. 项目的使用的是`框架`是 `vue` 版本是 `vue@3.5.12`版本。
2. 项目的`主体语言`是 `TypeScript` 版本是 `TypeScript@5.8.0`版本。
3. 项目的`路由管理`使用的是 `vue-router` 版本是 `vue-router@4.5.0`版本。
4. 项目的`状态管理`使用的是 `pinia` 版本是 `pinia@3.0.1`版本。
5. 项目的`请求处理`使用的是 `axios` 版本是 `axios@1.9.0`版本。
6. 项目的`主要UI库`使用的是 `element-plus` 版本是 `element-plus@2.9.10`版本。
7. 项目的`时间处理`使用的是 `dayjs` 版本是 `dayjs@1.11.13`版本。
8. 项目的`vue组合式工具库`是 `@vueuse/core` 版本是 `@vueuse/core@13.2.0`版本。
9. 项目的`js工具包`使用的是 `lodash` 版本是 `lodash@4.17.21`版本。
10. 项目的`css预处理器`使用的是 `sass` 版本是 `sass@1.88.0`版本。
11. 项目的`css框架`的是 `tailwindcss` 版本是 `tailwindcss@4.1.6`版本。
12. 项目的打包器是 `vite` 版本是 `vite@6.2.4`版本。
