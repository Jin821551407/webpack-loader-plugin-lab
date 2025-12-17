明白了！我们将采用 **渐进式 README 风格**，每一步只聚焦一个小目标，你完成后再继续下一步。现在我们从 **第 0 步：项目初始化** 开始。

---

## 📁 Webpack Loader & Plugin 学习实验项目

> 本项目用于循序渐进地学习和实践 Webpack 的 Loader 与 Plugin 开发。

---

### 🚀 第 0 步：初始化项目结构

请按以下步骤操作：

#### 1. 创建项目目录

```bash
mkdir webpack-loader-plugin-lab
cd webpack-loader-plugin-lab
```

#### 2. 初始化 npm 项目

```bash
npm init -y
```

#### 3. 安装基础依赖

```bash
npm install --save-dev webpack webpack-cli
```

#### 4. 创建基本目录结构

```text
webpack-loader-plugin-lab/
├── src/
│   └── index.js          # 入口文件
├── dist/                 # 构建输出目录（稍后生成）
├── loaders/              # 自定义 loader 存放目录
├── plugins/              # 自定义 plugin 存放目录
└── webpack.config.js     # Webpack 配置文件
```

#### 5. 创建 `src/index.js`

```js
// src/index.js
console.log("Hello from Webpack!");
```

#### 6. 创建 `webpack.config.js`

```js
// webpack.config.js
const path = require("path");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
};
```

#### 7. 添加构建脚本（可选但推荐）

在 `package.json` 中添加：

```json
{
  "scripts": {
    "build": "webpack"
  }
}
```

#### 8. 验证是否成功

运行：

```bash
npm run build
```

检查是否生成了 `dist/bundle.js`，并在终端无报错。

---

✅ **完成标志**：你能成功运行 `npm run build` 并看到 `dist/bundle.js` 文件。

---

当你完成这一步后，请回复 **“第 0 步完成”**，我会为你提供 **第 1 步：认识并使用内置 asset modules 和基础 loader** 的 README 内容。
太棒了！✅

---

## 📚 第 1 步：认识并使用基础 Loader —— 处理文本与样式

> **目标**：理解 Loader 的作用，学会配置和使用内置及第三方 Loader（如 `css-loader`、`style-loader`），为后续自定义打基础。

---

### 🔧 任务 1：安装并配置 CSS Loader

我们将让 Webpack 能处理 `.css` 文件。

#### 1. 安装必要 Loader

```bash
npm install --save-dev css-loader style-loader
```

- `css-loader`：解析 CSS 中的 `@import` 和 `url()`
- `style-loader`：将 CSS 注入到页面 `<style>` 标签中（开发环境常用）

#### 2. 创建一个 CSS 文件

```bash
# 创建文件
echo "body { background-color: #f0f0f0; }" > src/style.css
```

#### 3. 在 `src/index.js` 中引入 CSS

```js
// src/index.js
import "./style.css";
console.log("Hello from Webpack!");
```

#### 4. 配置 Webpack 使用 Loader

在 `webpack.config.js` 的 `module.rules` 中添加规则：

```js
// webpack.config.js
const path = require("path");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"], // 注意顺序：从右到左执行
      },
    ],
  },
};
```

> ⚠️ 顺序很重要：Webpack 会**从右向左**调用 Loader。  
> 所以先 `css-loader` 解析，再 `style-loader` 注入。

#### 5. 构建并验证

```bash
npm run build
```

然后创建一个简单的 HTML 文件来测试：

```bash
echo '<!DOCTYPE html><html><head><title>Test</title></head><body><script src="./dist/bundle.js"></body></html>' > dist/index.html
```

用浏览器打开 `dist/index.html`，你应该看到：

- 页面背景变为浅灰色（`#f0f0f0`）
- 控制台输出 `Hello from Webpack!`

---

### 💡 小知识：Loader 是如何工作的？

- 当 Webpack 遇到 `import './style.css'`，它会查找匹配 `.css` 的规则。
- 然后依次调用 `css-loader` → `style-loader`，最终把 CSS 转成 JS 模块并注入页面。

---

✅ **完成标志**：

- 你能成功构建项目
- `dist/index.html` 在浏览器中显示灰色背景
- 理解 `use: ['style-loader', 'css-loader']` 的顺序含义

---

当你完成这一步，请回复：**“第 1 步完成”**，我们将进入 **第 2 步：动手编写你的第一个自定义 Loader**！
当然可以！以下是**更新后的第 2 步 README**，已将 `path.resolve(__dirname, ...)` 的作用和原理完整融入文档中，并保持结构清晰、易于理解。

---

## ✍️ 第 2 步：动手编写你的第一个自定义 Loader（详解版）

> **目标**：理解 Webpack Loader 的函数签名、输入输出机制，并能手写一个同步 Loader。

---

### 🎯 任务说明

我们将编写一个名为 `replace-loader` 的自定义 Loader，功能是：

- 当 Webpack 处理 `.js` 文件时
- 自动将源码中的 `console.log('Hello` 替换为 `console.log('Hi`

这看似简单，但能清晰展示 Loader 的核心工作方式。

---

### 🔧 步骤 1：创建 Loader 文件

在项目中创建文件：

```
loaders/replace-loader.js
```

并写入以下代码：

```js
// loaders/replace-loader.js
module.exports = function (source) {
  const result = source.replace(/console\.log\('Hello/g, "console.log('Hi");
  return result;
};
```

#### 💡 代码逐行解析：

| 代码                                        | 说明                                                                                                              |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `module.exports = function(source) { ... }` | Webpack 要求每个 Loader 是一个 **CommonJS 模块**，且默认导出一个函数。该函数会被 Webpack 调用。                   |
| `source`                                    | 这是 Webpack 传入的**原始文件内容**，类型为 **字符串**。例如，对于 `index.js`，`source` 就是整个 JS 文件的文本。  |
| `.replace(...)`                             | 使用正则进行全局替换。注意 `console\.log` 中的 `\.` 是为了匹配字面量点号（`.` 在正则中有特殊含义）。              |
| `return result;`                            | 同步 Loader 必须 **直接返回处理后的字符串**。Webpack 会把返回值作为该模块的新源码，传递给下一个 Loader 或编译器。 |

> ✅ 注意：这是一个 **同步 Loader**。如果需要异步操作（如读取文件、网络请求），需使用 `this.async()` —— 我们将在下一步学习。

---

### 🔧 步骤 2：在 Webpack 配置中注册 Loader

修改 `webpack.config.js`：

```js
// webpack.config.js
const path = require("path");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      // 👇 新增规则：对 .js 文件使用自定义 loader
      {
        test: /\.js$/,
        use: [path.resolve(__dirname, "loaders/replace-loader.js")],
        exclude: /node_modules/,
      },
    ],
  },
};
```

#### 💡 为什么必须用 `path.resolve(__dirname, 'loaders/replace-loader.js')`？

- Webpack **不会自动查找项目本地的 `.js` 文件作为 Loader**，除非你提供**绝对路径**。
- 如果你写成 `'./loaders/replace-loader.js'`（相对路径），Webpack 可能会从错误的上下文解析路径，导致 **“Cannot resolve loader”** 错误。
- `__dirname` 是 Node.js 内置变量，表示 **当前配置文件（`webpack.config.js`）所在的目录绝对路径**。
- `path.resolve()` 会将路径片段拼接成一个**跨平台兼容的标准绝对路径**（自动处理 Windows 的 `\` 和 macOS/Linux 的 `/`）。

✅ 因此，`path.resolve(__dirname, 'loaders/replace-loader.js')` 能确保：

1. Webpack 精准定位到你的本地 Loader 文件
2. 在任何操作系统上都能正常工作
3. 不依赖命令运行时的当前工作目录

这是 Webpack 社区的标准做法。

#### 其他配置项说明：

| 配置项                    | 作用                                         |
| ------------------------- | -------------------------------------------- |
| `test: /\.js$/`           | 匹配所有 `.js` 文件                          |
| `exclude: /node_modules/` | 排除第三方库，避免不必要的处理，提升构建速度 |

---

### 🔧 步骤 3：准备测试源文件

确保 `src/index.js` 内容如下：

```js
// src/index.js
import "./style.css";
console.log("Hello from Webpack!");
```

---

### 🔧 步骤 4：构建并验证结果

运行构建命令：

```bash
npm run build
```

构建完成后，打开 `dist/bundle.js`，搜索 `'Hi`，应能看到：

```js
console.log("Hi from Webpack!");
```

这说明你的 Loader 成功修改了源码。

---

### 🧠 Loader 工作流程回顾

1. Webpack 解析 `import './index.js'`
2. 发现文件匹配 `.js` 规则
3. 调用 `replace-loader`，传入 `index.js` 的全文作为 `source`
4. Loader 返回修改后的字符串
5. Webpack 将返回值当作新的模块源码，继续后续处理（如打包）

---

✅ **完成标志**：

- 成功创建 `replace-loader.js`
- Webpack 构建无错误
- `dist/bundle.js` 中 `'Hello` 被替换为 `'Hi`
- 理解 `source` 参数、`return` 机制，以及为何必须使用 `path.resolve(__dirname, ...)`

---

当你确认完成，请回复：**“第 2 步完成”**，我们将进入 **第 3 步：编写支持配置选项和异步操作的 Loader**。
当然！以下是**更新后的第 3 步 README**，已融入你提出的问题解答，明确解释“占位符”的设计意图和真实应用场景，使学习路径更贴近工程实践。

---

## ⏳ 第 3 步：编写支持配置选项与异步操作的 Loader

> **目标**：
>
> - 学会编写 **可配置的 Loader**（通过 `options` 传参）
> - 掌握 **异步 Loader** 的写法（使用 `this.async()`）
> - 理解 Webpack Loader 的上下文（`this`）对象常用方法
> - 理解“占位符替换”在真实项目中的价值

---

### 🎯 任务：创建一个 `greet-loader`

功能：

- 替换代码中的 `GREET_PLACEHOLDER` 为一个自定义问候语（如 `"Hello, Alice!"`）
- 问候语通过 Webpack 配置中的 `options` 传入
- 使用 **异步方式** 返回结果（模拟真实场景）

> 💡 **为什么用 `GREET_PLACEHOLDER` 这种“不存在的变量”？**  
> 它不是真正的变量，而是一个**编译时占位符**。这种模式广泛用于：
>
> - 注入环境变量（如 API 地址）
> - 多品牌/白标构建（同一套代码打不同 Logo）
> - 调试开关（生产环境自动移除日志）
> - 版本号注入  
>   构建工具会在打包前将其替换为合法值，最终代码完全合法。

---

### 🔧 步骤 1：创建 `greet-loader.js`

在 `loaders/` 目录下创建文件：

```
loaders/greet-loader.js
```

内容如下：

```js
// loaders/greet-loader.js
module.exports = function (source) {
  // 获取 loader 配置中的 options
  const options = this.getOptions();
  // 🔑 关键：用 JSON.stringify 确保生成合法 JS 字符串字面量
  const greeting = JSON.stringify(options.greeting || "Hello, World!");

  // 声明这是一个异步 loader
  const callback = this.async();

  // 模拟异步操作（如读取配置文件、调用接口等）
  setTimeout(() => {
    const result = source.replace(/GREET_PLACEHOLDER/g, greeting);
    callback(null, result); // callback(error, content)
  }, 10);
};
```

#### 💡 关键点说明：

| 代码                     | 作用                                                                              |
| ------------------------ | --------------------------------------------------------------------------------- |
| `this.getOptions()`      | 安全获取 `webpack.config.js` 中传入的 `options`（Webpack 5 推荐方式）             |
| `JSON.stringify(...)`    | 自动添加引号并转义特殊字符，确保替换后是合法 JS 字符串（如 `"Hi!"` 而不是 `Hi!`） |
| `this.async()`           | 告诉 Webpack：此 loader 是异步的，必须通过 `callback` 返回结果                    |
| `callback(null, result)` | 异步返回处理后的源码；第一个参数为错误对象（无错则为 `null`）                     |

> ⚠️ 如果不加引号，替换结果如 `console.log(Hello!)` 会导致语法错误！

---

### 🔧 步骤 2：更新测试源码

修改 `src/index.js`，使用占位符：

```js
// src/index.js
import "./style.css";
console.log(GREET_PLACEHOLDER);
```

> ✅ 注意：虽然 `GREET_PLACEHOLDER` 在 JS 中未定义，但我们的 loader 会在**编译阶段**把它替换成字符串字面量，最终代码是合法的。

---

### 🔧 步骤 3：配置带选项的 Loader

修改 `webpack.config.js`：

```js
// webpack.config.js
const path = require("path");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.js$/,
        use: [
          {
            loader: path.resolve(__dirname, "loaders/greet-loader.js"),
            options: {
              greeting: "Hello, Webpack Learner!",
            },
          },
        ],
        exclude: /node_modules/,
      },
    ],
  },
};
```

> 🔔 当需要传 `options` 时，loader 必须写成 `{ loader, options }` 对象形式。

---

### 🔧 步骤 4：构建并验证

运行：

```bash
npm run build
```

打开 `dist/bundle.js`，应看到：

```js
console.log("Hello, Webpack Learner!");
```

✅ 字符串带引号，语法合法，无报错。

---

### 🧪 尝试不同配置

修改 `options.greeting` 为：

```js
greeting: "欢迎使用 Webpack！";
```

重新构建，确认输出正确且无语法错误。

---

### 📚 补充：Loader 上下文（`this`）常用方法

| 方法                                      | 用途                                  |
| ----------------------------------------- | ------------------------------------- |
| `this.getOptions()`                       | 获取 loader 配置（推荐）              |
| `this.async()`                            | 启用异步模式，返回 callback           |
| `this.callback(err, content, sourceMap?)` | 更完整的异步返回（可附带 source map） |
| `this.cacheable(false)`                   | 禁用缓存（调试时有用）                |

---

✅ **完成标志**：

- 成功创建 `greet-loader.js`
- 能通过 `options` 传入自定义问候语
- 使用 `JSON.stringify` 保证输出语法合法
- 使用 `this.async()` 实现异步处理
- 理解“占位符”在工程化中的实际价值

---

当你确认完成，请回复：**“第 3 步完成”**，我们将进入 **第 4 步：编写你的第一个自定义 Plugin**！
当然可以！以下是**全面更新后的第 4 步文档**，特别增加了对 **AST（抽象语法树）的通俗解释**，以及对 `acorn` 和 `estree-walker` 的详细说明，帮助你从零理解这项前端工程核心技能。

---

## 🔍 第 4 步：编写一个基于 AST 的实用 Loader —— `remove-console-loader`

> **目标**：
>
> - 理解 **AST（抽象语法树）是什么、为什么重要**
> - 学会使用 `acorn` 解析 JavaScript 代码为 AST
> - 使用 `estree-walker` 安全遍历并修改代码结构
> - 编写一个在生产构建中自动移除 `console` 调用的 Loader
> - 通过 **npm scripts 自动区分开发/生产环境**

这是你从“字符串处理”迈向“智能代码分析”的关键一步！

---

### 🌟 一、什么是 AST？为什么我们需要它？

#### ✅ 1. AST 是什么？

**AST = Abstract Syntax Tree（抽象语法树）**  
它是**源代码的结构化表示**，把一段 JavaScript 代码转换成一棵“树”，每个节点代表一种语法结构。

举个例子：

```js
console.log("hello");
```

这段代码对应的 AST 片段（简化版）如下：

```json
{
  "type": "ExpressionStatement",
  "expression": {
    "type": "CallExpression",
    "callee": {
      "type": "MemberExpression",
      "object": { "type": "Identifier", "name": "console" },
      "property": { "type": "Identifier", "name": "log" }
    },
    "arguments": [{ "type": "Literal", "value": "hello" }]
  }
}
```

你可以把它想象成：

- 整条语句是一个“表达式语句”（`ExpressionStatement`）
- 它内部是一个“函数调用”（`CallExpression`）
- 被调用的是 `console.log`（`MemberExpression`）
- 参数是字符串 `'hello'`

> 💡 **AST 让程序“读懂”代码**，而不仅仅是看作一串字符。

---

#### ✅ 2. 为什么不能用正则？—— 一个真实陷阱

假设你用正则删除 `console.log`：

```js
source.replace(/console\.log\(.*?\);?/g, "");
```

看起来没问题？但遇到下面代码就出错了：

```js
const msg = "console.log('do not delete me!');";
```

正则会错误地把它删掉！因为正则**不知道引号内的内容是字符串，不是代码**。

而 AST 能明确区分：

- `console.log(...)` 作为**语句** → 可以删
- `"console.log(...)"` 作为**字符串字面量** → 必须保留

> ✅ **只有 AST 能真正理解代码的语法结构**，这是现代工具（Babel、ESLint、Vite）的基石。

---

### 🔧 二、`acorn` 和 `estree-walker` 是做什么的？

#### 📦 1. `acorn`：JavaScript 解析器

- **作用**：将 JavaScript 源码字符串 → 转换成 AST 对象
- **特点**：
  - 符合 ECMAScript 标准
  - 速度快、体积小（Webpack 内部也在用）
  - 输出格式遵循 [ESTree](https://github.com/estree/estree) 规范（行业标准）

✅ 安装：

```bash
npm install --save-dev acorn
```

✅ 使用示例：

```js
const acorn = require("acorn");
const ast = acorn.parse("console.log('hi');", {
  ecmaVersion: "latest",
  sourceType: "module",
});
// ast 就是一棵完整的语法树
```

---

#### 🚶 2. `estree-walker`：AST 遍历工具

- **作用**：帮你轻松“走遍”整棵 AST，访问每个节点
- **特点**：
  - 极简 API（仅 `walk(ast, handlers)`）
  - 支持 `enter`（进入节点）和 `leave`（离开节点）
  - 由 Svelte/Vite 作者 Rich Harris 开发，稳定可靠

✅ 安装：

```bash
npm install --save-dev estree-walker
```

✅ 使用示例：

```js
const { walk } = require("estree-walker");

walk(ast, {
  enter(node) {
    if (node.type === "CallExpression") {
      console.log("Found a function call:", node);
    }
  },
});
```

> 💡 没有它，你需要手动递归遍历 `node.children`，非常繁琐。

---

### 🛠️ 三、动手：编写 `remove-console-loader.js`

#### 步骤 1：创建文件

```
loaders/remove-console-loader.js
```

#### 步骤 2：填入完整代码

```js
// loaders/remove-console-loader.js
const acorn = require("acorn");
const { walk } = require("estree-walker");

module.exports = function (source) {
  // 1. 尝试解析 JS 源码为 AST
  let ast;
  try {
    ast = acorn.parse(source, {
      ecmaVersion: "latest", // 支持最新 JS 语法
      sourceType: "module", // 支持 import/export
    });
  } catch (err) {
    // 如果代码含非标准语法（如 TypeScript），跳过处理
    this.callback(null, source);
    return;
  }

  // 2. 收集所有需要删除的 console 语句位置
  const removals = [];

  // 3. 遍历 AST，查找 console.xxx(...) 语句
  walk(ast, {
    enter(node) {
      // 匹配条件：必须是独立语句 + console 成员调用
      if (
        node.type === "ExpressionStatement" && // 是一条独立语句（如 console.log(...)）
        node.expression.type === "CallExpression" && // 是函数调用
        node.expression.callee.type === "MemberExpression" && // 是成员访问（a.b 形式）
        node.expression.callee.object.name === "console" // 对象名是 'console'
      ) {
        // 记录该语句在源码中的起止位置（字符索引）
        removals.push({ start: node.start, end: node.end });
      }
    },
  });

  // 4. 从后往前删除（避免索引偏移）
  let result = source;
  for (let i = removals.length - 1; i >= 0; i--) {
    const { start, end } = removals[i];
    result = result.slice(0, start) + result.slice(end);
  }

  // 5. 返回清理后的代码
  this.callback(null, result);
};
```

#### 💡 关键逻辑图解：

```
源码: console.log('test'); const x = "keep";
       ↑_________________↑
       start=0, end=22   ← AST 节点提供精确位置

删除后: const x = "keep";
```

---

### 🧪 四、准备测试代码

更新 `src/index.js`：

```js
// src/index.js
import "./style.css";

// ✅ 应被删除
console.log("Debug info");
console.warn("Warning!");

// ❌ 必须保留
const msg = "console.log('do not remove')";
function fake() {
  return console; // 不是调用
}
window.console = null; // 属性赋值，不是方法调用
```

---

### ⚙️ 五、配置环境脚本与 Webpack

#### 1. `package.json` 脚本

```json
{
  "scripts": {
    "build": "npm run build:prod",
    "build:prod": "webpack --mode=production",
    "build:dev": "webpack --mode=development"
  }
}
```

> Webpack CLI 的 `--mode` 会自动设置 `process.env.NODE_ENV`

#### 2. `webpack.config.js`

```js
// webpack.config.js
const path = require("path");

const isProduction = process.env.NODE_ENV === "production";

module.exports = {
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.js$/,
        use: [
          ...(isProduction
            ? [
                {
                  loader: path.resolve(
                    __dirname,
                    "loaders/remove-console-loader.js"
                  ),
                },
              ]
            : []),
          {
            loader: path.resolve(__dirname, "loaders/greet-loader.js"),
            options: { greeting: "Hello!" },
          },
        ],
        exclude: /node_modules/,
      },
    ],
  },
  // 此步不使用任何 Plugin
};
```

---

### ✅ 六、验证效果

#### 开发模式（保留 console）：

```bash
npm run build:dev
```

→ `dist/bundle.js` 中包含 `console.log`

#### 生产模式（移除 console）：

```bash
npm run build
```

→ `dist/bundle.js` 中：

- `console.log/warn/error(...)` 已删除
- 字符串 `"console.log(...)"` 完整保留

---

### 📚 七、延伸思考

| 问题                        | 思考方向                                                          |
| --------------------------- | ----------------------------------------------------------------- |
| 如何保留 `console.error`？  | 在匹配时加白名单：`!['error', 'assert'].includes(property.name)`  |
| 能处理 `debugger;` 吗？     | 可以！匹配 `node.type === 'DebuggerStatement'`                    |
| 和 Babel 插件比有什么区别？ | Babel 更强大（支持转换、生成 Source Map），但更重；此方案轻量精准 |

---

✅ **第 4 步完成标志**：

- 理解 AST 是代码的“结构化表示”
- 知道 `acorn` 用于解析，`estree-walker` 用于遍历
- Loader 能安全删除 `console` 调用，不误伤字符串
- 通过 npm script 实现环境自动切换

---

当你完成并理解以上内容，请回复：

> **“第 4 步完成”**

我们将进入 **第 5 步：编写你的第一个 Webpack Plugin** —— 从监听构建生命周期开始，真正掌控 Webpack！
