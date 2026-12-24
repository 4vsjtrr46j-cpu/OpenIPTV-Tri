import {findChrome} from "./cdp.mjs";
import {withBrowser} from "./browser.mjs";
import {serve,driver,XTREAM_SEED} from "./tri239-fixture.mjs";
import {writeFileSync} from "node:fs";
const host=await serve(process.cwd()+"/dist");
try{
 await withBrowser(findChrome(),["--headless=new","--disable-gpu","--no-first-run","--window-size=1920,1080"],"tri-test-",async cdp=>{
 await cdp.send("Page.enable");await cdp.send("Runtime.enable");
 await cdp.send("Emulation.setDeviceMetricsOverride",{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 await cdp.send("Page.addScriptToEvaluateOnNewDocument",{source:XTREAM_SEED});
 await cdp.send("Page.navigate",{url:"http://127.0.0.1:"+host.port+"/"});
 const d=driver(cdp,host.port);
 await d.waitFor('document.querySelectorAll(".tri-tile").length===3',6500);
 await d.evaluate("document.fonts.ready.then(()=>true)");await d.frame();
 const capture=async name=>{await d.frame();writeFileSync("build/"+name+"-2.3.9.png",Buffer.from((await cdp.send("Page.captureScreenshot",{format:"png"})).data,"base64"));};
 await d.press("Escape",27);
 await d.waitFor('document.querySelector(".tri-exit [data-choice]")?.textContent==="Rester"',3500);
 await capture("Rester");
 await d.press("ArrowRight",39);
 await d.waitFor('document.querySelector(".tri-exit [data-choice]")?.textContent==="Quitter"',3500);
 await capture("Quitter");
 await d.press("ArrowLeft",37);
 await d.press("Enter",13);
 await d.waitFor('!document.querySelector(".tri-exit")',3500);
 await d.press("Enter",13);
 await d.waitFor('document.querySelector(".tri-preview h3")!==null',7000);
 await d.press("ArrowDown",40);
 await d.waitFor('document.querySelector(".tri-preview h3")!==null',5000);
 await d.waitFor('document.querySelectorAll(".tri-row-info progress").length>=5',5000);
 await capture("Apercu");
 await d.press("ArrowRight",39);
 await d.waitFor('document.querySelector(".tri-grid .chosen")!==null',4000);
 await d.evaluate("Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished.catch(()=>{})))");
 await capture("Guide");
 await d.press("ArrowRight",39);
 await d.waitFor('document.querySelector(".tri-grid .chosen")?.textContent==="Les grands espaces"',3000);
 await d.press("ArrowLeft",37);
 await d.press("ArrowUp",38);
 await d.waitFor('document.querySelector(".tri-grid .chosen")?.textContent==="Le journal"',3000);
 await d.press("ArrowDown",40);
 await d.press("Escape",27);
 await d.waitFor('document.querySelector(".tri-preview h3")!==null',3500);
 console.log(await d.evaluate('document.querySelector(".tri-preview header").textContent'));
 })
}finally{await host.close()}
