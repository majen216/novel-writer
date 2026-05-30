# 墨韵书阁 · Novel Writer

面向 AI 辅助小说创作的浏览器端应用，纯前端运行，无需后端服务。

## 功能概览

### 章节编辑

- TipTap 富文本编辑器，支持加粗/斜体/删除线/场景分隔线
- 自动保存，实时字数统计
- 章节规划模式，关联世界观与角色

### AI 辅助创作

- **续写** — 从当前内容末尾续写，保持风格一致
- **改写** — 改写选中文本，优化表达
- **扩写** — 扩写选中文本，丰富细节
- **润色** — 润色选中文本，提升文学性
- 自动注入世界观、角色、剧情上下文，确保生成内容与设定一致
- 支持自定义提示词模板与文风设定（视角/语调/文笔风格）

### 世界观管理

- 卡片网格与树形视图双模式浏览
- 标签分类、批量操作
- 编辑面板支持富文本描述

### 角色管理

- 角色卡片与详情编辑
- 角色关系图谱可视化
- 标签筛选、关系添加

### 剧情管理

- 时间线视图，支持角色轨迹追踪
- 伏笔追踪与回收标记
- 编辑面板，导出大纲

### 多小说管理

- 创建/切换/删除小说，数据完全隔离
- 题材系统，支持自定义分类

## 技术栈

| 技术                      | 用途                 |
| ----------------------- | ------------------ |
| React 19 + TypeScript 6 | UI 框架 + 类型安全       |
| Vite 8                  | 构建工具               |
| Zustand                 | 状态管理（8 个 Store）    |
| Dexie.js                | IndexedDB 封装（7 张表） |
| TipTap                  | 富文本编辑器             |
| Tailwind CSS 4          | CSS 工具类            |

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/majen216/novel-writer.git
cd novel-writer

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## AI 配置

首次使用需配置 API：

1. 打开应用后点击右上角 **AI 设置**
2. 填入 API 端点（如 `https://api.deepseek.com`）和密钥
3. 选择模型，点击 **测试连接** 确认可用
4. 保存设置

支持所有兼容 OpenAI Chat Completions 格式的 API 服务。

## 项目结构

```
src/
├── components/
│   ├── ai/          # AI 设置与调试页面
│   ├── chapter/     # 章节编辑器与预览
│   ├── character/   # 角色管理（卡片/关系图/标签）
│   ├── layout/      # 布局组件（侧边栏/顶栏/AI面板）
│   ├── novel/       # 小说选择与创建
│   ├── plot/        # 剧情时间线与编辑
│   ├── ui/          # 通用 UI 组件
│   └── worldview/   # 世界观管理
├── constants/       # 常量（AI 模型列表/题材）
├── services/        # 数据服务层（Dexie CRUD + AI 调用）
├── stores/          # Zustand 状态管理
├── types/           # TypeScript 类型定义
└── utils/           # 工具函数
```

## 数据存储

所有数据存储在浏览器 IndexedDB 中，无需后端。API 密钥保存在 localStorage，不会上传至任何服务器。

## License

MIT
