# 平时成绩量化管理与可视化分析系统

基于 Vue 3 + ECharts + Node.js Express 的平时成绩量化管理与可视化分析系统。

## 技术栈

**前端**
- Vue 3 (Composition API + script setup)
- Vite 5 构建工具
- Vue Router 4 路由
- Pinia 状态管理
- Element Plus UI 组件库
- ECharts 5 数据可视化
- Axios HTTP 请求
- xlsx + file-saver 数据导出

**后端**
- Node.js Express 4
- JWT 认证
- Multer 文件上传
- 内存数据库（可替换为 MySQL/MongoDB）

## 快速启动

### 前置要求
- Node.js >= 18
- npm >= 8

### 1. 启动后端服务
```bash
cd server
npm install
npm run dev
```
后端运行在 http://localhost:3000

### 2. 启动前端开发服务
```bash
# 在项目根目录
npm install
npm run dev
```
前端运行在 http://localhost:5173

### 3. 打开浏览器
访问 http://localhost:5173

## 演示账号

| 角色   | 用户名    | 密码     |
|--------|-----------|----------|
| 管理员 | admin     | admin123 |
| 教师   | teacher1  | 123456   |
| 学生   | student1  | 123456   |

## 功能模块

1. **用户管理** - 登录/注册、角色权限（学生/教师/管理员）
2. **课程管理** - 课程CRUD、选课管理
3. **成绩录入** - 多维度成绩录入、Excel批量导入、自动加权计算
4. **成绩查询** - 多维度筛选、详情展开
5. **权重配置** - 自定义考核维度及权重、预设模板
6. **雷达图分析** - 多维度能力画像、学生横向对比
7. **趋势分析** - 历次成绩走势、班级对比
8. **班级分析** - 分数段分布、等级占比、班级排名
9. **综合报告** - 个人/班级完整分析报告、导出打印
10. **成绩预警** - 自动监测成绩异常、批量处理
11. **系统管理** - 用户管理、操作日志

## 项目结构

```
grade-quantify-system/
├── src/                    # 前端源码
│   ├── api/                # API 接口层
│   ├── assets/             # 静态资源
│   ├── components/         # 公共组件
│   │   ├── chart/          # ECharts 图表组件
│   │   ├── common/         # 通用组件
│   │   └── layout/         # 布局组件
│   ├── router/             # 路由配置
│   ├── stores/             # Pinia 状态管理
│   ├── utils/              # 工具函数
│   └── views/              # 页面视图
├── server/                 # 后端源码
│   ├── config/             # 数据库配置
│   ├── middleware/         # 中间件
│   ├── routes/             # API 路由
│   └── server.js           # 入口
├── index.html
├── package.json
├── vite.config.js
└── README.md
```
