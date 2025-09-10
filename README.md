# MetaSwap - 去中心化交易所前端

这是一个基于 Next.js 和 Wagmi 构建的去中心化交易所前端应用，类似于 UniswapV3 的功能。

## 项目概述

MetaSwap 是一个现代化的 DeFi 交易界面，提供代币交换和流动性池管理功能。项目使用 Tailwind CSS 构建响应式用户界面，集成 RainbowKit 进行钱包连接。

## 功能特性

- 🔄 **代币交换** - 支持不同代币之间的交换
- 💧 **流动性池** - 流动性池管理功能（即将推出）
- 🔗 **钱包连接** - 集成 RainbowKit 支持多种钱包
- 📱 **响应式设计** - 适配桌面端和移动端
- 🎨 **现代化 UI** - 使用 Tailwind CSS 构建美观界面

## 页面结构

### Header 组件 (`src/app/header.tsx`)

- **布局**: 水平布局，分为三个区域
  - 左侧: WTFSwap 品牌标识
  - 中间: 导航菜单 (Swap, Pool)
  - 右侧: 钱包连接按钮
- **样式**: 白色背景，底部边框，响应式布局
- **功能**: 路由导航，活跃状态指示

### Swap 页面 (`src/app/swap/swapPage.tsx`)

- **布局**: 居中卡片设计
  - 交易卡片: 白色背景，圆角阴影
  - 代币输入框: 灰色背景，支持数量输入
  - 代币选择器: 圆形图标 + 代币名称 + 下拉箭头
  - 余额显示: 显示当前余额和 Max 按钮
  - 交换按钮: 中间的双箭头图标
  - 执行按钮: 蓝色的 Swap 按钮
- **功能**:
  - 钱包连接检查
  - 代币数量输入
  - 余额显示
  - 交换方向切换

### Pool 页面 (`src/app/pool/page.tsx`)

- **布局**: 现代化卡片设计，全屏布局
  - 页面标题: 大标题 "Pool"
  - 主要卡片: 白色背景，圆角阴影，包含表格和控制区域
  - 表格头部: "Pool list" 标题 + 操作按钮区域
  - 数据表格: 流动性池列表展示
  - 分页区域: 底部分页控制和统计信息
- **表格列**:
  - Token: 代币对信息 (如 ETH/USDC)
  - Fee tier: 手续费层级标签
  - Set price range: 价格范围设置
  - Current price: 当前价格
  - Liquidity: 流动性数量
- **功能**:
  - 钱包连接检查
  - 流动性池列表展示
  - My Positions 链接
  - Add Pool 模态框
  - 分页功能
  - 响应式表格滚动

### Positions 页面 (`src/app/positions/page.tsx`)

- **布局**: 现代化卡片设计，全屏布局
  - 页面标题: 大标题 "Positions" + 右侧 "Add" 按钮
  - 主要卡片: 白色背景，圆角阴影，包含表格和控制区域
  - 表格头部: "My Positions" 标题
  - 数据表格: 用户持仓列表展示
  - 分页区域: 底部居中分页控制
- **表格列**:
  - Owner: 持仓拥有者地址
  - Token 0: 第一个代币地址
  - Token 1: 第二个代币地址
  - Index: 持仓索引
  - Fee: 手续费
  - Liquidity: 流动性数量
  - Tick Lower/Upper: 价格区间边界
  - Tokens Owed 0/1: 待收取代币数量
  - Fee Growth Inside 0/1: 费用增长指标
  - Actions: 操作按钮（Remove, Collect）
- **功能**:
  - 钱包连接检查
  - 用户持仓列表展示
  - Add Position 模态框
  - 移除和收取操作
  - 分页功能
  - 响应式表格滚动

## 样式系统

### 设计原则

- **一致性**: 所有页面使用统一的设计语言
- **简洁性**: 清晰的层次结构和充足的留白
- **可访问性**: 良好的色彩对比度和交互反馈

### 颜色方案

- 主背景: `bg-gray-50` (浅灰色)
- 卡片背景: `bg-white` (白色)
- 输入框背景: `bg-gray-50` (浅灰色)
- 主要按钮: `bg-blue-500` (蓝色)
- 文字颜色: `text-gray-900` (深灰色), `text-gray-500` (中灰色)

### 布局特点

- 响应式设计，支持移动端适配
- 居中对齐的主要内容区域
- 一致的圆角设计 (`rounded-xl`, `rounded-2xl`)
- 统一的阴影效果 (`shadow-lg`)
- 合理的间距系统 (`p-4`, `p-6`, `mb-4`, `mb-6`)

## 技术栈

- **框架**: Next.js 14
- **样式**: Tailwind CSS v4
- **区块链**: Wagmi + Viem
- **钱包**: RainbowKit
- **语言**: TypeScript
- **包管理**: pnpm

## 开发说明

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

### 构建生产版本

```bash
pnpm build
```

## 项目结构

```
src/
├── app/
│   ├── header.tsx          # 头部导航组件
│   ├── layout.tsx          # 根布局组件
│   ├── page.tsx           # 主页 (Swap)
│   ├── pool/
│   │   └── page.tsx       # 流动性池页面
│   ├── swap/
│   │   └── swapPage.tsx   # 交换页面组件
│   └── providers.tsx      # 全局提供者
├── abis/                  # 智能合约 ABI
└── wagmi.ts              # Wagmi 配置
```

## 待实现功能

- [ ] 代币价格获取
- [ ] 交易滑点设置
- [ ] 交易历史记录
- [ ] 流动性池管理
- [ ] 多链支持
- [ ] 暗黑模式

## 贡献指南

欢迎提交 Issue 和 Pull Request 来改进项目！
