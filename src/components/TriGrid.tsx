import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { KEY, useRemote } from "../hooks/useRemote";
import { useLocale } from "../hooks/useLocale";
import type { Channel } from "../types";
import { useLibrary, type ChannelGuide } from "../stores/library";
import { Logo } from "./Logo";

export function useNearbyGuides(channels: readonly Channel[], index: number, active: boolean) {
  useEffect(() => {
    if (!active || index < 0) return;
    const request = new AbortController();
    let busy = false;
    const fill = async () => {
      if (busy || document.hidden) return;
      busy = true;
      try {
        for (const offset of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]) {
          if (request.signal.aborted) break;
          const row = channels[index + offset];
          if (row?.xtream) await useLibrary.getState().loadGuide(row, request.signal);
        }
      } finally { busy = false; }
    };
    const delay = window.setTimeout(fill, 300);
    const periodic = window.setInterval(fill, 60000);
    return () => {
      request.abort();
      window.clearTimeout(delay);
      window.clearInterval(periodic);
    };
  }, [active, channels, index]);
}

export function ProgrammeArt({src, logo}: {src?: string; logo?: string}) {
  const [failed, setFailed] = useState("");
  return <div className="tri-artwork">
    {src && src !== failed ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(src)}/> :
      <Logo src={logo} alt="" width={180} height={100} fetchable />}
  </div>;
}

export function TriGrid({channels, index, guides, move, close, tune}: {
  channels: readonly Channel[];
  index: number;
  guides: Record<string,ChannelGuide>;
  move: (index: number) => void;
  close: () => void;
  tune: (index: number) => void;
}) {
  const {time, locale, t} = useLocale();
  const fr = locale.startsWith("fr");
  const [now, tick] = useState(() => Math.floor(Date.now()/1000));
  useEffect(() => {
    const timer = window.setInterval(() => tick(Math.floor(Date.now()/1000)), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const [cursor, setCursor] = useState<number | null>(null);
  const at = cursor ?? now;
  const first = Math.max(0, Math.min(index-2,channels.length-5));
  const channel = channels[index];
  const rows = guides[channel.id]?.items ?? [];
  const selected = rows.find(row => (row.startTimestamp ?? Infinity)<=at && (row.stopTimestamp ?? 0)>at);
  const start = Math.floor(at/1800)*1800-1800;
  const end = start + 7200;
  const stamp = (seconds:number) => time(new Date(seconds*1000));
  const day = new Date(at*1000);
  const position = (v:number) => (v-start)/72;
  useRemote((key,e) => {
    if (![KEY.UP,KEY.DOWN,KEY.RIGHT,KEY.LEFT,KEY.BACK,KEY.ESC,KEY.ENTER].includes(key as never)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (key === KEY.UP || key === KEY.DOWN) {
      move(Math.max(0,Math.min(channels.length-1,index+(key===KEY.DOWN?1:-1))));
    } else if (key === KEY.LEFT || key === KEY.RIGHT) {
      const right = key===KEY.RIGHT;
      const next = right ? selected?.stopTimestamp : selected?.startTimestamp;
      const target = next === undefined ? at+(right?1800:-1800) : next+(right?0:-1);
      const destination = rows.find(p => (p.startTimestamp ?? Infinity) <= target && (p.stopTimestamp ?? 0) > target);
      // When crossing back into the current show, follow real time across channels.
      const live = destination && (destination.startTimestamp ?? Infinity) <= now && (destination.stopTimestamp ?? 0) > now;
      setCursor(live ? null : Math.max(now-86400,Math.min(now+172800,target)));
    } else if (!e.repeat && key === KEY.ENTER) tune(index);
    else if (!e.repeat) close();
  },true);
  const missing = (guide?:ChannelGuide) => !guide || guide.state==="loading" ? t("library.loading") :
    guide.state==="failed" ? t("guide.failed") : t("guide.empty");
  return createPortal(<section className="tri-grid" role="dialog" aria-label={t("guide.subtitle")}>
    <header><b>OpenIPTV Tri</b><span>{fr?"Chaînes":"Channels"}　　 <strong>{fr?"Grille TV":"TV Guide"}</strong></span><b>●　{stamp(now)}</b></header>
    <div className="tri-summary">
      <ProgrammeArt src={selected?.artwork} logo={channel.logo}/>
      <div><b>{channel.name}　{selected?.startTimestamp && selected.stopTimestamp && stamp(selected.startTimestamp)+" – "+stamp(selected.stopTimestamp)}</b>
        <h2>{selected?.title || missing(guides[channel.id])}</h2>
        <p>{selected?.description}</p>
      </div>
    </div>
    <div className="tri-hours"><b>{day.toLocaleDateString(locale,{weekday:"short",day:"numeric",month:"short"})}</b>
      <div>{[0,1,2,3,4].map(i=><span key={i} style={{left:i*25+"%"}}>{stamp(start+1800*i)}</span>)}</div>
    </div>
    <div className="tri-matrix">
      {channels.slice(first,first+5).map((c,i)=>{
        const guide=guides[c.id];
        const shows=guide?.items.filter(p=>p.startTimestamp!==undefined && p.stopTimestamp!==undefined &&
          p.stopTimestamp>p.startTimestamp && p.startTimestamp<end && p.stopTimestamp>start) ?? [];
        const active=i+first===index;
        return <div key={c.id} className={"tri-line"+(active?" active":"")}>
          <button type="button" onClick={()=>tune(i+first)}>{c.number}　{c.name}</button>
          <div>
          {shows.map(p=>{
            const left=Math.max(start,p.startTimestamp!);
            const width=position(Math.min(end,p.stopTimestamp!))-position(left);
            return <button key={p.id} type="button"
              className={active && p===selected?"chosen":""}
              style={{left:position(left)+"%",width:width+"%"}}
              onClick={()=>{move(first+i);setCursor(p.startTimestamp!);}}>{p.title}</button>;
          })}
          {!shows.length && <span>{missing(guide)}</span>}
          </div>
        </div>;
      })}
      {now>=start && now<end && <i style={{left:(21+position(now)*0.79)+"%"}}/>}
    </div>
    <footer>{fr?"↑ ↓   Chaînes　　 ← →   Horaires　　 OK   Regarder la chaîne　　 Retour   Liste des chaînes":"↑ ↓   Channels　　 ← →   Time　　 OK   Watch channel　　 Back   Channel list"}</footer>
  </section>,document.body);
}
