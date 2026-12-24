import { ProgrammeArt } from "./TriGrid";
import { useLocale } from "../hooks/useLocale";
import type { ChannelGuide } from "../stores/library";
import type { Channel } from "../types";

export function ChannelPreview({ channel, guide, open }: {
  channel: Channel;
  guide?: ChannelGuide;
  open: () => void;
}) {
  const { t, time, direction, locale } = useLocale();
  const now = guide?.current;
  const next = guide?.next;
  const clock = (stamp: number) => time(new Date(stamp * 1000));
  const start = now?.startTimestamp;
  const end = now?.stopTimestamp;
  const waiting = !guide || guide.state === "loading" || (!guide.fetchedAt && guide.state === "empty");
  return (
    <aside className="tri-preview" aria-label={t("guide.title", { category: channel.name })}>
      <ProgrammeArt src={now?.artwork} logo={channel.logo}/>
      <header><b>EPG</b><span>{channel.name}</span></header>
      {now ? (
        <>
          <h3>{now.title}</h3>
          {start !== undefined && end !== undefined && end > start && (
            <div className="tri-slot">
              <span>{clock(start)}</span>
              <progress max={end - start} value={Math.max(0, Date.now() / 1000 - start)} />
              <span>{clock(end)}</span>
            </div>
          )}
          {now.description && <p>{now.description}</p>}
        </>
      ) : <p>{t(waiting ? "library.loading" : guide?.state === "failed" ? "guide.failed" : "guide.empty")}</p>}
      {next && <div className="tri-next">{t("banner.next", {
        title: [next.startTimestamp ? clock(next.startTimestamp) : "", next.title].filter(Boolean).join(" · "),
      })}</div>}
      <button type="button" tabIndex={-1} onClick={open}>
        {direction === "rtl" ? "←" : "→"}　{locale.startsWith("fr") ? "Grille TV" : "TV Guide"}
      </button>
    </aside>
  );
}
