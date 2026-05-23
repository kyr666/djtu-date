# DJTU DATE

DJTU DATE 是一个校园实名问卷匹配平台的 MVP 本地演示版。

## 当前版本说明

当前本地演示版已经支持：

- 校园邮箱注册
- 验证码发送与校验
- 邮箱密码登录
- 当前问卷版本填写与提交
- 进入匹配池开关
- 管理员手动触发匹配
- 用户查看匹配结果
- 双方确认后联系方式后置解锁
- 举报、拉黑、封禁、解封、注销等基础风控流程
- seed 数据与本地测试命令

当前版本仍然不包含：

- AI 生成内容
- 站内聊天
- 多学校扩展
- 真实邮件服务
- 生产部署

## 环境准备

1. 将 `.env.example` 复制为 `.env`。
2. 填写可用的 `DATABASE_URL`。
3. 设置一个足够安全的 `SESSION_SECRET`。
4. 如有需要，调整 `ALLOWED_EMAIL_DOMAINS`。

## 常用命令

```powershell
cd "$HOME\Desktop\DJTU DATE"
npm install
npm run prisma:generate
npm run prisma:validate
npm run db:migrate -- --name phase4_moderation_seed_tests
npm run db:seed
npm run dev
```

## 额外数据库命令

```powershell
npm run db:push
npm run db:studio
```

## 测试命令

```powershell
npm run test
```

## Windows 一键启动

在项目根目录下双击下面任意一个脚本即可：

- `启动_DJTU_DATE_本地演示.bat`：普通启动。会检查 `.env`、自动安装依赖（如缺失）、清理旧缓存、生成 Prisma Client，然后启动开发服务器并打开 `http://localhost:3000`。
- `重置数据并启动_DJTU_DATE.bat`：重置演示数据后再启动。会额外执行 `npm run db:push` 和 `npm run db:seed`，适合需要重新恢复默认账号和问卷数据时使用。

说明：

- 两个脚本都会自动关闭残留的 `node.exe`，减少端口占用和 Prisma 文件锁问题。
- 两个脚本都会先清理 `.next`、`tsconfig.tsbuildinfo` 和异常生成目录，减少 Windows 下的构建缓存问题。
- 如果 `C:\Users\rog\Desktop\DJTU DATE\.env` 不存在，但 `.env.example` 存在，脚本会自动复制一份。
- 默认测试账号和密码仍然是下面这一组，重置后也可直接继续使用。

## Seed 测试账号

所有 seed 用户默认密码：

```text
Test1234
```

管理员账号：

```text
admin@stu.djtu.edu.cn
```

普通测试用户：

```text
alice@stu.djtu.edu.cn
bob@stu.djtu.edu.cn
carol@stu.djtu.edu.cn
dave@stu.djtu.edu.cn
erin@stu.djtu.edu.cn
frank@stu.djtu.edu.cn
grace@stu.djtu.edu.cn
henry@stu.djtu.edu.cn
ivy@stu.djtu.edu.cn
```

## 本地验收流程

1. 准备 `.env` 配置。
2. 执行 `npm run prisma:generate`。
3. 执行 `npm run prisma:validate`。
4. 执行 `npm run db:migrate -- --name phase4_moderation_seed_tests`。
5. 执行 `npm run db:seed`。
6. 执行 `npm run dev` 启动项目。
7. 使用管理员账号登录。
8. 使用普通测试用户登录。
9. 检查普通测试用户问卷是否已经完成。
10. 检查部分测试用户是否已经开启进入匹配池。
11. 管理员进入 `/admin` 手动触发一轮匹配。
12. 普通用户进入 `/matches` 查看是否生成匹配结果。
13. 双方分别点击“愿意继续了解”，确认进入双方已确认状态。
14. 双方填写联系方式，确认只对当前匹配双方可见。
15. 在 `/matches` 提交举报，确认 `/admin` 能看到举报记录。
16. 在 `/matches` 执行拉黑，确认当前匹配进入中止状态，未来轮次不再匹配。
17. 在 `/admin` 封禁用户，确认该用户不能继续正常使用主要流程。
18. 在 `/admin` 解封用户，确认其状态恢复为正常。
19. 在 `/dashboard` 注销账号，确认用户进入软删除状态。
20. 最后执行下列命令做代码验收。

## 代码验收命令

```powershell
npm run prisma:generate
npm run prisma:validate
npm run lint
npm run typecheck
npm run test
npm run build
```

## 说明

- 包名仍然保持为 `djtu-date`，因为 npm 包名不能包含空格和大写字母。
- 当前项目路径 `C:\Users\rog\Desktop\DJTU DATE` 可以正常运行 npm、Prisma 和 Next.js 命令。
- JWT 不会写入 `localStorage`，会话只保存在 httpOnly cookie 中。
- 联系方式交换当前使用 `MatchContactExchange`。`User.contactInfo` 仍保留为历史字段，但当前流程不会写入它。
