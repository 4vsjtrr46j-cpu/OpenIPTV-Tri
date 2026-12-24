import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "../hooks/useLocale";
import { KEY, useRemote } from "../hooks/useRemote";
import type { AppMode } from "../services/surfaceStack";
import { PictureMenu } from "./PictureMenu";
import { ExitDialog } from "./ExitDialog";
import "./TileHome.css";

function TileArt({ mode }: { mode: AppMode }) {
  return (
    <svg className="tri-art" viewBox="0 0 160 140" fill="none" stroke="currentColor"
      strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {mode === "live" ? (
        <>
          <rect x="16" y="22" width="128" height="86" rx="13" fill="#fff" fillOpacity=".09"/>
          <path d="M57 123h46M80 108v15M47 49q-15 16 0 32m66-32q15 16 0 32M58 57q-7 8 0 16m44-16q7 8 0 16"/>
          <circle cx="80" cy="65" r="10" fill="currentColor" stroke="none"/>
        </>
      ) : mode === "movie" ? (
        <>
          <path d="M22 57h116v55q0 10-10 10H32q-10 0-10-10Z" fill="#fff" fillOpacity=".09"/>
          <g transform="rotate(-13 22 57)">
            <path d="M22 57V42q0-6 6-6h104q6 0 6 6v15Z" />
            <path d="m40 57 16-21m15 21 16-21m15 21 16-21"/>
          </g>
          <path d="M70 74v30l26-15Z" fill="currentColor" strokeWidth="3"/>
        </>
      ) : (
        <>
          <path d="M48 15h64M32 30h96"/>
          <rect x="16" y="45" width="128" height="76" rx="12" fill="#fff" fillOpacity=".09"/>
          <path d="M69 66v34l29-17Z" fill="currentColor" strokeWidth="3"/>
        </>
      )}
    </svg>
  );
}

export function TileHome({ modes, initial, onOpen }: {
  modes: AppMode[];
  initial: AppMode;
  onOpen: (mode: AppMode) => void;
}) {
  const { t, time, direction, locale } = useLocale();
  const [cursor, setCursor] = useState(() => Math.max(0, modes.indexOf(initial)));
  const [picture, setPicture] = useState(false);
  const [settingsFocus, setSettingsFocus] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.min(cursor, modes.length - 1);
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(id);
  }, []);
  useLayoutEffect(() => {
    if (!leaving && !picture) (settingsFocus ? settingsButton.current : buttons.current[index])?.focus();
  }, [index, leaving, settingsFocus, picture]);
  useRemote((code, event) => {
    if (leaving || picture) return;
    if (code === KEY.DOWN || code === KEY.UP || code === KEY.YELLOW) {
      event.preventDefault();
      if (code === KEY.YELLOW) setPicture(true);
      else setSettingsFocus(code === KEY.DOWN);
      return;
    }
    if (code === KEY.LEFT || code === KEY.RIGHT) {
      const delta = (code === KEY.LEFT ? -1 : 1) * (direction === "rtl" ? -1 : 1);
      setSettingsFocus(false);
      setCursor(Math.max(0, Math.min(index + delta, modes.length - 1)));
    } else if (code === KEY.ENTER || code === KEY.SPACE) {
      if (!event.repeat) { if (settingsFocus) setPicture(true); else onOpen(modes[index]); }
    } else if (code === KEY.BACK || code === KEY.ESC) {
      if (!event.repeat) setLeaving(true);
    } else return;
    event.preventDefault();
  }, true);
  return (
    <>
      <main className="tri-home" dir={direction}>
        <header>
          <div className="tri-brand"><img src="./icon.png" alt=""/>OpenIPTV <b>Tri</b></div>
          <time>{time(now)}</time>
        </header>
        <div className="tri-tiles">
          {modes.map((mode, i) => (
            <button type="button" key={mode} ref={el => { buttons.current[i] = el; }}
              className={`tri-tile tri-${mode}${!settingsFocus && index === i ? " tri-active" : ""}`}
              onFocus={() => { setSettingsFocus(false); setCursor(i); }} onPointerEnter={() => { if (!leaving && !picture) { setSettingsFocus(false); setCursor(i); } }}
              onClick={() => !leaving && onOpen(mode)}>
              <TileArt mode={mode}/>
              <span className="tri-title">{mode === "live"
                ? locale.startsWith("fr") ? "TV en direct" : t("content.live")
                : mode === "movie" ? t("content.movies") : t("content.series")}</span>
              <span className="tri-arrow" aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        <button type="button" ref={settingsButton} className={settingsFocus ? "tri-settings chosen" : "tri-settings"}
          onFocus={() => setSettingsFocus(true)} onClick={() => setPicture(true)}>
          ⚙　{locale.startsWith("fr") ? "Image et lecteur" : "Picture and player"}
        </button>
        <footer><span><kbd>← &nbsp; →</kbd></span><span><kbd>OK</kbd>{t("common.select")}</span>
          <span><kbd>↩</kbd>{t("exit.confirm")}</span></footer>
      </main>
      {picture && <PictureMenu home onClose={() => setPicture(false)} />}
      {leaving && <ExitDialog onCancel={() => setLeaving(false)}/>}
    </>
  );
}
