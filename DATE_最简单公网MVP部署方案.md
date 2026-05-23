# DJTU DATE 最简单公网 MVP 部署方案

## 一、当前项目是否适合 Vercel + Neon 部署
适合，但前提是按“最小公网 MVP”收口：前端和 Server Actions 适合 Vercel，数据库适合 Neon PostgreSQL，当前项目已经有 Prisma schema、认证、问卷、匹配、举报、封禁等核心流程。

当前最大变化是：公开版不再依赖验证码发信，注册改为校园邮箱 + 密码直注册，`ENABLE_DEV_AUTH` 在 production 被硬关闭，Vercel 构建脚本改为 `vercel-build`。

## 二、检查命令结果
- `npm run lint`：通过
- `npm run typecheck`：通过
- `npm run test`：通过
- `npm run build`：通过
- `npx prisma validate`：通过（需要提供 `DATABASE_URL` 和 `DIRECT_URL`）

补充说明：
- 直接运行 `prisma validate` 时，如果环境里没有 `DIRECT_URL` 会报错。
- 直接用本地 `.env` 时，`DIRECT_URL` 需要在 shell 里显式补上。

## 三、必须配置的 Vercel 环境变量
必须配置：
- `DATABASE_URL`
- `DIRECT_URL`
- `SESSION_SECRET`
- `ALLOWED_EMAIL_DOMAINS`
- `ENABLE_DEV_AUTH=false`
- `NODE_ENV=production`

可选但建议：
- `APP_URL`
- `NEXT_PUBLIC_APP_URL`
- `ADMIN_EMAILS`

## 四、Neon 数据库创建说明
1. 在 Neon 创建一个新的 PostgreSQL database。
2. 复制 Neon 提供的连接串。
3. 将主连接串填入 `DATABASE_URL`。
4. 将 pooled / direct 连接串填入 `DIRECT_URL`。
5. 在 Vercel 里使用 `DATABASE_URL` + `DIRECT_URL`，不要把本地 `.env` 上传到仓库。

如果是新库，部署后让 Vercel 跑 `prisma migrate deploy` 即可。

## 五、GitHub 仓库准备说明
1. 把当前项目推到一个 GitHub 仓库。
2. 确保仓库里包含：源码、`prisma/migrations`、`prisma/schema.prisma`、`package.json`、`.env.example`。
3. 不要提交真实 `.env`。
4. 让 Vercel 连接这个 GitHub 仓库并监听主分支。

## 六、Vercel 导入项目步骤
1. 在 Vercel 里导入 GitHub 仓库。
2. 设置 Framework 为 Next.js。
3. 填入环境变量。
4. Build Command 使用 `npm run vercel-build`。
5. Output 默认即可，不要手动覆盖。
6. 部署后先用默认 `*.vercel.app` 域名验收。

## 七、Vercel Build Command 建议
建议填：
```bash
npm run vercel-build
```

原因：
- 先生成 Prisma Client。
- 再执行 `prisma migrate deploy`。
- 最后 `next build`。

原有 `npm run build` 仍然保留，不受影响。

## 八、部署后验收清单
1. 首页可以公网访问
2. 注册页可以打开
3. 非学校邮箱是否被拦截
4. 学校邮箱是否可以注册
5. 登录是否正常
6. 问卷是否可以提交
7. 未完成问卷是否不能进入匹配
8. 匹配页是否正常
9. 联系方式是否不会提前暴露
10. 双方接受后联系方式是否按规则解锁
11. 举报是否可用
12. 拉黑是否可用
13. 封禁用户是否无法继续使用核心功能
14. 普通用户是否无法访问 `/admin`
15. `ENABLE_DEV_AUTH` 是否为 `false`
16. `dev-login` 是否在 production 不可用
17. seed 测试数据是否没有进入生产库

## 九、P0 必须修复问题
- 公开版验证码依赖已去掉，否则 Vercel 上同学无法拿到验证码，注册会卡死。
- `ENABLE_DEV_AUTH` 必须在 production 保持 `false`。
- `DIRECT_URL` 必须在 Neon / Vercel 中配置，否则 Prisma 校验和迁移部署会失败。

## 十、P1 建议上线前修复问题
- 如果后续要恢复邮箱验证码，需要接入真实邮件服务。
- 如果要做更严格的管理员范围控制，可以补 `ADMIN_EMAILS` 逻辑。
- 如果要把联系方式解锁做得更强，可以继续收紧匹配状态流转的测试覆盖。

## 十一、暂时可以后置的问题
- 自定义域名
- VPS 部署
- 短信验证码
- 复杂邮件系统
- 更完整的运营后台报表

## 十二、最终结论：是否可以进入公网 MVP 部署
可以。

当前代码已经满足最小公网部署条件：Vercel 可构建、Neon 可承载 PostgreSQL、注册和登录链路可用、管理员与匹配流程已受保护、生产版不再依赖本地验证码/开发登录。

## 额外说明
### 已改文件
- `package.json`
- `scripts/clean-artifacts.mjs`
- `.env.example`
- `.gitignore`
- `src/lib/env.ts`
- `src/lib/auth/validation.ts`
- `src/app/register/actions.ts`
- `src/components/register-form.tsx`
- `src/app/register/page.tsx`
- `src/app/api/auth/send-code/route.ts`
- `prisma/schema.prisma`
- `prisma/migrations/0001_initial/migration.sql`
- `prisma/migrations/migration_lock.toml`

### 没有改的关键文件
- `src/app/admin/page.tsx`
- `src/app/admin/actions.ts`
- `src/app/matches/page.tsx`
- `src/lib/match/match-service.ts`
- `src/lib/auth/current-user.ts`
- `src/lib/auth/session.ts`
- `src/lib/moderation/*`
- `src/app/login/actions.ts`
- `src/app/questionnaire/actions.ts`

### 需要你手动去的地方
- GitHub：把当前分支推上去
- Neon：创建/确认 PostgreSQL 数据库和连接串
- Vercel：导入仓库并填环境变量
