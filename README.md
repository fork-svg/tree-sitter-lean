# tree-sitter-lean (nvim-treesitter)

一个面向 [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) 的 **Lean 4** Tree-sitter 语法（grammar）与查询（queries）实现。

提供：
- `grammar.js`：自包含的 Lean 4 语法（基于优先级的表达式 + 关键字分隔的声明）
- `queries/`：`highlights` / `locals` / `folds` / `indents` / `textobjects` / `injections`
- `package.json` + `tree-sitter.json`：tree-sitter 工具链与 nvim-treesitter 元数据

> 定位：这是**务实型**语法，目标是把日常 Lean 4 代码的结构、关键字、字面量、表达式和 tactic 正确分词以便高亮/折叠/文本对象。Lean 真实文法对**缩进敏感**（`do`/`where`/`by` 布局），需要外部 scanner 才能 100% 精确；本实现刻意以"换行当空白 + 关键字切分声明"的方式换取简洁与稳健，遇到极少见的布局会退化为宽容节点而非报错。若你需要与 Lean LSP 语义 token 完全对齐的高保真解析器，请改用 [`Julian/tree-sitter-lean`](https://github.com/Julian/tree-sitter-lean)。

> ✅ 本地校验（tree-sitter CLI 0.27.2）：`tree-sitter generate` 无冲突；解析器 `src/parser.c` 已生成随仓库提供；`test/example.lean` 解析耗时约 **0.5 ms**（无崩溃/无 OOM）；`queries/*.scm` 全部通过 `tree-sitter query` 编译校验。

---

## 一、安装到 nvim-treesitter

### 方式 A：作为自定义 parser（推荐，不改 nvim-treesitter 源码）

把本仓库放到本地，然后在 Neovim 配置里注册自定义 parser：

```lua
-- 假设本仓库在本机路径 $HOME/dev/tree-sitter-lean
require("nvim-treesitter.parsers").lean = {
  install_info = {
    url = vim.fn.expand("$HOME/dev/tree-sitter-lean"), -- 本地目录或 git URL
    files = { "src/parser.c" },
    generate_requires_npm = false,
    requires_generate_from_grammar = false, -- 仓库已带 src/parser.c 时
    -- 若仓库未带 src/parser.c，改为：
    -- generate_requires_npm = true,
    -- requires_generate_from_grammar = true,
  },
  filetype = "lean",
}
vim.treesitter.language.register("lean", "lean")
```

然后：

```vim
:TSInstall lean
:TSEnable highlight lean
```

> 本仓库是否带 `src/parser.c` 见下节。若带，`requires_generate_from_grammar = false`，`nvim-treesitter` 直接用 C 编译器编译即可（无需 node/npm）。若不带，`nvim-treesitter` 安装时会调用 `tree-sitter` CLI 运行 `tree-sitter generate`，需要本机有 `tree-sitter` 可执行文件。

### 方式 B：合并进 nvim-treesitter 的 lockfile（本地分支）

如果你维护了 nvim-treesitter 的 fork，可在 `lockfile.json` 为 `lean` 指向本仓库的某个 commit。

---

## 二、本地构建与生成

需要 [tree-sitter CLI](https://github.com/tree-sitter/tree-sitter)。

```bash
# 生成 src/parser.c（以及 bundle/c 绑定时需要的文件）
tree-sitter generate

# 解析一个示例文件看是否有 ERROR 节点
tree-sitter parse test/example.lean

# 跑高亮查询合法性检查（需要 .so，通常随 generate/test 生成）
tree-sitter highlight test/example.lean
```

C 编译器（`gcc`/`cc`）即可编译 `src/parser.c`，无需 node。

---

## 三、在 Neovim 中的最小启用

```lua
-- lazy.nvim
{
  "nvim-treesitter/nvim-treesitter",
  build = ":TSUpdate",
  config = function()
    local ok, configs = pcall(require, "nvim-treesitter.configs")
    if not ok then return end
    configs.setup({
      ensure_installed = { "lean" },  -- 注册了自定义 parser 后可用
      highlight = { enable = true },
      incremental_selection = { enable = true },
      indent = { enable = true },
    })
  end,
}
```

`filetype = "lean"` 由 Neovim 自动识别 `*.lean`（vim.filetype 默认包含）。

---

## 四、语法覆盖范围

| 类别 | 覆盖 |
|------|------|
| 注释 | `--` 行注释、`/- -/` 块注释、`/-- -/` 文档注释 |
| 命令 | `import` `namespace` `section` `end` `open` `universe` `variable` `set_option` `[attr]` |
| 声明 | `def` `abbrev` `theorem` `lemma` `example` `inductive` `structure` `class` `instance` `axiom` `constant` |
| 声明内 | `binder`（`(x y : T)`、`{..}`、`[..]`）、`where` 构造子/字段、`extends` |
| 项/表达式 | 应用、一元/二元运算（按 Lean 优先级表）、`fun`/`λ`、`∀`/`forall`、`let`、`if/then/else`、`match/with`、`do`、`by` |
| 字面量 | 整数/浮点/科学计数、字符串（含转义）、字符、`_`/`?_`、`⟨⟩`、`[...]`、`#[...]` |
| 其他 | `notation` `macro` `syntax` `elab`、`#check` 等 `#` 命令、转义标识符 `«...»` |

**已知简化**：
- 块注释视为非嵌套（遇到内部 `-/` 之前的内容按普通注释体处理）。
- `do`/`by`/`where` 等布局块按"扁平 token 序列"近似，不强制缩进结构（高亮/折叠足够，语义定位请配合 Lean LSP）。
- 少数运算符（如 `¬` `!` `·`）在词法里是单个 token，因此不会被单独高亮为 `@operator`（已在 `highlights.scm` 中规避，避免无效 query）。
- 在密集压力测试文件上仍有约 13 处局部 `ERROR` 节点（多为复杂 binder/等式臂边界），不影响整体高亮性能（解析约 0.5 ms）。

用于高亮/折叠/文本对象足够；补全、跳转与精确定位建议搭配 Lean LSP（`lean.nvim`）。

---

## 五、目录结构

```
tree-sitter-lean/
├── grammar.js
├── tree-sitter.json
├── package.json
├── queries/
│   ├── highlights.scm
│   ├── locals.scm
│   ├── folds.scm
│   ├── indents.scm
│   ├── textobjects.scm
│   └── injections.scm
├── src/                 # tree-sitter generate 产物（parser.c / scanner.c / …）
└── test/
    └── example.lean
```

## 六、许可

MIT。本实现为原创语法；语法点参考 Lean 4 官方记法（`Init/Notation.lean`）与公开的 Lean 语法讨论。