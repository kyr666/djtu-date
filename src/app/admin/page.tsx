import { PageShell } from "@/components/page-shell";
import { TriggerMatchRoundForm } from "@/components/admin/trigger-match-round-form";
import { ReportResolutionForm } from "@/components/admin/report-resolution-form";
import { UserBanForm } from "@/components/admin/user-ban-form";
import { requireAdminSession } from "@/lib/auth/guards";
import { getAdminMatchDashboardData } from "@/lib/match/match-service";
import { prisma } from "@/lib/prisma";

function statusLabel(status: string) {
  switch (status) {
    case "ACTIVE":
      return "正常";
    case "BANNED":
      return "已封禁";
    case "DELETED":
      return "已注销";
    case "PENDING_RESPONSES":
      return "等待回应";
    case "ONE_SIDED_ACCEPTED":
      return "单方已确认";
    case "MUTUAL_ACCEPTED":
      return "双方已确认";
    case "CONTACT_UNLOCKED":
      return "联系方式已解锁";
    case "REJECTED":
      return "已拒绝";
    case "EXPIRED":
      return "已过期";
    case "INTERRUPTED":
      return "已中止";
    default:
      return status;
  }
}

export const metadata = {
  title: "管理后台",
};

export default async function AdminPage() {
  const user = await requireAdminSession();
  const data = await getAdminMatchDashboardData();
  const [reports, users] = await Promise.all([
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        reporter: { select: { nickname: true } },
        reportedUser: { select: { id: true, nickname: true, status: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "USER" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        nickname: true,
        email: true,
        status: true,
        bannedAt: true,
      },
    }),
  ]);

  return (
    <PageShell
      eyebrow="管理后台"
      title="管理后台"
      description="在这里查看当前基础统计、最近匹配轮次，并处理举报与用户封禁。"
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">数据统计</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <StatCard label="用户数" value={data.userCount} />
              <StatCard label="已完成问卷人数" value={data.questionnaireCompletedCount} />
              <StatCard label="当前进入匹配池人数" value={data.optedInCount} />
              <StatCard label="匹配轮次数" value={data.roundCount} />
              <StatCard label="当前轮次匹配数" value={data.latestRound?.matches.length ?? 0} />
              <StatCard label="当前管理员" value={user.nickname} />
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">匹配批次</h2>
            <div className="mt-4 space-y-4 text-sm text-zinc-600">
              {data.recentRounds.length === 0 ? (
                <p>还没有匹配轮次记录。</p>
              ) : (
                data.recentRounds.map((round) => (
                  <div key={round.id} className="rounded-2xl border border-zinc-200 p-4">
                    <p className="font-medium text-zinc-950">{round.roundName}</p>
                    <p className="mt-2">状态：{statusLabel(round.status)}</p>
                    <p>匹配数：{round.matches.length}</p>
                    <p>创建时间：{round.createdAt.toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">最近匹配</h2>
            <div className="mt-4 space-y-4 text-sm text-zinc-600">
              {data.recentMatches.length === 0 ? (
                <p>当前还没有匹配结果。</p>
              ) : (
                data.recentMatches.map((match) => (
                  <div key={match.id} className="rounded-2xl border border-zinc-200 p-4">
                    <p className="font-medium text-zinc-950">
                      {match.userA.nickname} ↔ {match.userB.nickname}
                    </p>
                    <p className="mt-2">状态：{statusLabel(match.status)}</p>
                    <p>分数：{match.score?.toString() ?? "-"}</p>
                    <p>
                      联系方式已提交：
                      {match.contactExchange?.userASubmittedAt || match.contactExchange?.userBSubmittedAt ? "是" : "否"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">举报记录</h2>
            <div className="mt-4 space-y-4 text-sm text-zinc-600">
              {reports.length === 0 ? (
                <p>当前没有举报记录。</p>
              ) : (
                reports.map((report) => (
                  <div key={report.id} className="rounded-2xl border border-zinc-200 p-4">
                    <p className="font-medium text-zinc-950">{report.reporter.nickname} 举报了 {report.reportedUser.nickname}</p>
                    <p className="mt-2">状态：{report.status === "OPEN" ? "待处理" : report.status === "REVIEWING" ? "审核中" : report.status === "RESOLVED" ? "已处理" : "已驳回"}</p>
                    <p>原因：{report.reason}</p>
                    <div className="mt-4">
                      <ReportResolutionForm reportId={report.id} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">用户列表</h2>
            <div className="mt-4 space-y-4 text-sm text-zinc-600">
              {users.map((listedUser) => (
                <div key={listedUser.id} className="rounded-2xl border border-zinc-200 p-4">
                  <p className="font-medium text-zinc-950">{listedUser.nickname}</p>
                  <p className="mt-2">校园邮箱：{listedUser.email}</p>
                  <p>状态：{statusLabel(listedUser.status)}</p>
                  <div className="mt-4">
                    <UserBanForm userId={listedUser.id} banned={Boolean(listedUser.bannedAt) || listedUser.status === "BANNED"} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <TriggerMatchRoundForm />
        </section>
      </div>
    </PageShell>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-zinc-100 p-4 text-sm text-zinc-700">
      <p className="font-medium text-zinc-950">{label}</p>
      <p className="mt-2 text-xl font-semibold text-zinc-950">{value}</p>
    </div>
  );
}
