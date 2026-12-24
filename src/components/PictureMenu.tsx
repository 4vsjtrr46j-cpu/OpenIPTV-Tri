import { useLayoutEffect, useRef, useState } from "react";
import { KEY, useRemote } from "../hooks/useRemote";
import { useLocale } from "../hooks/useLocale";
import { ASPECTS, useSettings } from "../stores/settings";
import { isRatio, selectWebEngine, webEngineEnabled } from "../services/triPicture";

export function PictureMenu({ home = false, onClose }: {home?: boolean; onClose: () => void}) {
  const { t, locale } = useLocale();
  const fr = locale.startsWith("fr");
  const fit = useSettings(state => state.aspectId);
  const [html, setHtml] = useState(webEngineEnabled);
  const choices = ASPECTS.map(({id, label}) => ({
    id, label: isRatio(id) ? label : t(`settings.${id}`),
  }));
  const [focus, move] = useState(() => Math.max(0, choices.findIndex(c => c.id === fit)));
  const root = useRef<HTMLDivElement>(null);
  const switchEngine = () => { selectWebEngine(!html); setHtml(!html); };
  const select = (i: number) => {
    if (i === choices.length) {
      if (home) switchEngine();
      return;
    }
    useSettings.getState().set("aspectId", choices[i].id);
    if (!home) onClose();
  };
  useLayoutEffect(() => {
    root.current?.querySelectorAll("button")[focus]?.focus();
  }, [focus]);
  useRemote((code, event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (code === KEY.UP || code === KEY.DOWN) {
      move(Math.min(choices.length - (home ? 0 : 1), Math.max(0, focus + (code === KEY.UP ? -1 : 1))));
    } else if (!event.repeat && (code === KEY.ENTER || code === KEY.SPACE)) select(focus);
    else if (code === KEY.BACK || code === KEY.ESC || code === KEY.LEFT) onClose();
  }, true);
  return <div className="tri-picture" role="dialog" aria-modal="true" aria-label={t("settings.screenFit")} ref={root}>
    <strong>{t("settings.screenFit")}</strong>
    {choices.map(({id,label}, i) =>
      <button key={id} type="button" aria-pressed={fit === id} className={focus === i ? "chosen" : ""}
        onFocus={() => move(i)} onPointerEnter={() => move(i)} onClick={() => select(i)}>
        <span>{label}{id === "fit" ? " · Original" : id === "ratio-235" || id === "ratio-240" ? (fr ? " · Cinéma" : " · Cinema") : ""}</span>
        <span>{fit === id ? "✓" : ""}</span>
      </button>)}
    {home && <button type="button" className={focus === choices.length ? "chosen" : ""}
      onFocus={() => move(choices.length)} onPointerEnter={() => move(choices.length)} onClick={switchEngine}>
      <span>{fr ? "Lecteur" : "Player"}</span><b>{html ? "HTML5" : "Samsung AVPlay"}</b>
    </button>}
    <p>{home && html ? (fr ? "HTML5 expérimental · certains flux peuvent être incompatibles." : "Experimental HTML5 · some streams may not play.") :
      (fr ? "Ajuster conserve les proportions. Les formats manuels forcent le ratio." : "Fit preserves proportions. Manual ratios override them.")}</p>
    <button type="button" className="tri-close" onClick={onClose}>↩ {t("common.back")}</button>
  </div>;
}
