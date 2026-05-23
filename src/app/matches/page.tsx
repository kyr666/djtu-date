import { PageShell } from "@/components/page-shell";
import { MatchDecisionForm } from "@/components/matches/match-decision-form";
import { ContactInfoForm } from "@/components/matches/contact-info-form";
import { ReportForm } from "@/components/matches/report-form";
import { BlockForm } from "@/components/matches/block-form";
import { requireActiveUser } from "@/lib/auth/current-user";
import { getLatestUserMatch } from "@/lib/match/match-service";
import { MatchStatus } from "@prisma/client";

function matchStatusLabel(status: MatchStatus) {
  switch (status) {
    case MatchStatus.PENDING_RESPONSES:
      return "等待回应";
    case MatchStatus.ONE_SIDED_ACCEPTED:
      return "单方已确认";
    case MatchStatus.MUTUAL_ACCEPTED:
      return "双方已确认";
    case MatchStatus.CONTACT_UNLOCKED:
      return "联系方式已解锁";
    case MatchStatus.REJECTED:
      return "已拒绝";
    case MatchStatus.EXPIRED:
      return "已过期";
    case MatchStatus.INTERRUPTED:
      return "已中止";
    case MatchStatus.CLOSED:
      return "已关闭";
    default:
      return status;
  }
}

function decisionLabel(decision: string) {
  switch (decision) {
    case "PENDING":
      return "待回应";
    case "ACCEPTED":
      return "已同意";
    case "DECLINED":
      return "已拒绝";
    default:
      return decision;
  }
}

export const metadata = {
  title: "匹配结果",
};

export default async function MatchesPage() {
  const user = await requireActiveUser();
  const match = await getLatestUserMatch(user.id);

  if (!match) {
    return (
      <PageShell
        eyebrow="匹配结果"
        title="我的匹配结果"
        description="本周正在为你等待更合适的候选人"
      >
        <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm text-sm leading-7 text-zinc-600">
          本周正在为你等待更合适的候选人。
        </section>
      </PageShell>
    );
  }

  const isUserA = match.userAId === user.id;
  const counterpart = isUserA ? match.userB : match.userA;
  const myDecision = isUserA ? match.userADecision : match.userBDecision;
  const theirDecision = isUserA ? match.userBDecision : match.userADecision;
  const canRespond =
    new Set<MatchStatus>([MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED]).has(match.status) &&
    (!match.respondBy || match.respondBy > new Date()) &&
    myDecision === "PENDING";
  const isMutualAccepted = new Set<MatchStatus>([
    MatchStatus.MUTUAL_ACCEPTED,
    MatchStatus.CONTACT_UNLOCKED,
  ]).has(match.status);
  const myContact = isUserA ? match.contactExchange?.userAContactInfo : match.contactExchange?.userBContactInfo;
  const theirContact = isUserA ? match.contactExchange?.userBContactInfo : match.contactExchange?.userAContactInfo;

  return (
    <PageShell
      eyebrow="匹配结果"
      title="我的匹配结果"
      description="你可以查看本轮匹配对象、确认是否继续了解，并在双方互相确认后填写联系方式。"
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">匹配对象</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-zinc-600">
              <p><span className="font-medium text-zinc-950">昵称：</span>{counterpart.nickname}</p>
              <p><span className="font-medium text-zinc-950">年级：</span>{counterpart.grade ?? "未填写"}</p>
              <p><span className="font-medium text-zinc-950">学院：</span>{counterpart.college ?? "未填写"}</p>
              <p><span className="font-medium text-zinc-950">一句话简介：</span>{counterpart.bio ?? "未填写"}</p>
              <p><span className="font-medium text-zinc-950">匹配状态：</span>{matchStatusLabel(match.status)}</p>
              <p><span className="font-medium text-zinc-950">回应截止：</span>{match.respondBy?.toLocaleString() ?? "未设置"}</p>
              <p><span className="font-medium text-zinc-950">记录过期：</span>{match.expiresAt?.toLocaleString() ?? "未设置"}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">共同点</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600 whitespace-pre-wrap">{match.reason ?? "当前暂无共同点说明。"}</p>
            <h3 className="mt-6 text-lg font-semibold text-zinc-950">破冰建议</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-600">{match.icebreaker ?? "可以从轻松的话题开始。"}</p>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">双方回应</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-zinc-600">
              <p><span className="font-medium text-zinc-950">你的选择：</span>{decisionLabel(myDecision)}</p>
              <p><span className="font-medium text-zinc-950">对方的选择：</span>{decisionLabel(theirDecision)}</p>
            </div>
          </div>

          {canRespond ? <MatchDecisionForm matchId={match.id} canRespond={canRespond} /> : null}
        </section>

        <section className="space-y-6">
          {isMutualAccepted && (!match.expiresAt || match.expiresAt > new Date()) ? (
            <ContactInfoForm matchId={match.id} defaultValue={myContact} />
          ) : null}

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">联系方式展示</h2>
            {isMutualAccepted ? (
              <div className="mt-4 space-y-4 text-sm leading-7 text-zinc-600">
                <p><span className="font-medium text-zinc-950">你填写的联系方式：</span>{myContact ?? "你还没有填写"}</p>
                <p><span className="font-medium text-zinc-950">对方填写的联系方式：</span>{theirContact ?? "对方暂未填写"}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm leading-7 text-zinc-600">只有双方都点击“愿意继续了解”后，才会开放联系方式填写与查看。</p>
            )}
          </div>

          <ReportForm matchId={match.id} />
          <BlockForm matchId={match.id} />
        </section>
      </div>
    </PageShell>
  );
}
