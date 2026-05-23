import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { ThemeToggle } from "../components/ThemeToggle";

const CSS = `
.nexus-landing.theme-dark{
  --bg-0:#020308;--bg-1:#06091a;--bg-2:#0a1130;
  --ink:#e8efff;--ink-dim:#8a98c4;--ink-mute:#4a5680;
  --cyan:#00e5ff;--cyan-soft:#5ef6ff;--violet:#8a5cff;--magenta:#ff3df0;--amber:#ffb547;
  --line:rgba(120,180,255,.14);--line-strong:rgba(120,200,255,.32);
  --glass:rgba(10,18,42,.55);--glass-2:rgba(8,14,34,.72);
}
.nexus-landing.theme-light{
  --bg-0:#f8fafc;--bg-1:#f1f5f9;--bg-2:#e2e8f0;
  --ink:#1a202c;--ink-dim:#4a5568;--ink-mute:#a0aec0;
  --cyan:#0891b2;--cyan-soft:#06b6d4;--violet:#7c3aed;--magenta:#ec4899;--amber:#f59e0b;
  --line:rgba(0,0,0,.08);--line-strong:rgba(0,0,0,.15);
  --glass:rgba(255,255,255,.7);--glass-2:rgba(255,255,255,.85);
}
.nexus-landing *{box-sizing:border-box;margin:0;padding:0}
.nexus-landing{
  background:var(--bg-0);color:var(--ink);font-family:'Syne',sans-serif;overflow-x:hidden;-webkit-font-smoothing:antialiased;
  min-height:100vh;cursor:none;position:relative;
}
.nexus-landing.theme-dark{
  background:
    radial-gradient(ellipse 80% 50% at 50% -10%, rgba(80,60,200,.35), transparent 60%),
    radial-gradient(ellipse 60% 40% at 90% 30%, rgba(0,180,255,.18), transparent 60%),
    radial-gradient(ellipse 70% 50% at 10% 70%, rgba(180,40,200,.12), transparent 60%),
    linear-gradient(180deg,#020308 0%, #04061a 40%, #06091f 100%);
}
.nexus-landing.theme-light{
  background:
    radial-gradient(ellipse 80% 50% at 50% -10%, rgba(8,145,178,.08), transparent 60%),
    radial-gradient(ellipse 60% 40% at 90% 30%, rgba(124,58,237,.06), transparent 60%),
    radial-gradient(ellipse 70% 50% at 10% 70%, rgba(236,72,153,.04), transparent 60%),
    linear-gradient(180deg,#f8fafc 0%, #f1f5f9 40%, #e2e8f0 100%);
}
.nexus-landing.theme-dark::before{
  content:'';position:fixed;inset:0;pointer-events:none;z-index:1;
  background:repeating-linear-gradient(0deg, rgba(255,255,255,.012) 0 1px, transparent 1px 3px);
  mix-blend-mode:overlay;
}
.nexus-landing.theme-dark::after{
  content:'';position:fixed;inset:0;pointer-events:none;z-index:2;opacity:.35;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .12 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
  mix-blend-mode:overlay;
}
.nexus-landing.theme-light::before,.nexus-landing.theme-light::after{display:none}
.theme-light .orb{opacity:.15}
.theme-light .grid-floor{opacity:.3}
.theme-light .nx-cursor{mix-blend-mode:normal;border-color:var(--cyan)}
.theme-light .cursor-trail{mix-blend-mode:normal}
.nx-cursor{position:fixed;width:18px;height:18px;border:1px solid var(--cyan);border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);transition:width .25s,height .25s,background .25s;mix-blend-mode:screen}
.nx-cursor::after{content:'';position:absolute;inset:6px;background:var(--cyan);border-radius:50%;box-shadow:0 0 12px var(--cyan)}
.nx-cursor.big{width:48px;height:48px;background:rgba(0,229,255,.08)}
.cursor-trail{position:fixed;width:6px;height:6px;border-radius:50%;background:var(--cyan);pointer-events:none;z-index:9998;opacity:.7;mix-blend-mode:screen;box-shadow:0 0 8px var(--cyan)}

nav.hud{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:18px 36px;backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);background:linear-gradient(180deg, rgba(4,6,18,.65), rgba(4,6,18,.1));border-bottom:1px solid var(--line);font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.theme-light nav.hud{background:linear-gradient(180deg, rgba(255,255,255,.85), rgba(255,255,255,.6))}
.brand{display:flex;align-items:center;gap:12px;color:var(--ink)}
.brand-mark{width:28px;height:28px;position:relative;border:1px solid var(--cyan);transform:rotate(45deg);box-shadow:0 0 18px rgba(0,229,255,.4), inset 0 0 18px rgba(0,229,255,.15)}
.brand-mark::before,.brand-mark::after{content:'';position:absolute;background:var(--cyan);box-shadow:0 0 6px var(--cyan)}
.brand-mark::before{inset:6px 13px;width:2px}
.brand-mark::after{inset:13px 6px;height:2px}
.brand-name{font-family:'Syne',sans-serif;font-weight:700;font-size:16px;letter-spacing:.3em}
.brand-name span{color:var(--cyan)}
.nav-mid{display:flex;gap:32px;color:var(--ink-dim)}
.nav-mid a{color:inherit;text-decoration:none;position:relative;padding:6px 0}
.nav-mid a:hover{color:var(--cyan)}
.nav-mid a::before{content:'';position:absolute;left:-12px;top:50%;width:4px;height:4px;background:currentColor;transform:translateY(-50%) rotate(45deg);opacity:.4}
.nav-end{display:flex;align-items:center;gap:20px;color:var(--ink-dim)}
.status{display:flex;align-items:center;gap:8px}
.status-dot{width:6px;height:6px;border-radius:50%;background:#5dffb0;box-shadow:0 0 10px #5dffb0;animation:blink 2s infinite}
@keyframes blink{50%{opacity:.4}}
.nav-btn{border:1px solid var(--cyan);background:linear-gradient(180deg, rgba(0,229,255,.12), rgba(0,229,255,.02));color:var(--ink);padding:9px 18px;font:inherit;font-size:11px;cursor:none;letter-spacing:.2em;position:relative;transition:all .25s;clip-path:polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)}
.nav-btn:hover{background:linear-gradient(180deg, rgba(0,229,255,.3), rgba(0,229,255,.08));box-shadow:0 0 24px rgba(0,229,255,.5)}

.hero{position:relative;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:120px 40px 80px;overflow:hidden}
.grid-floor{position:absolute;left:50%;bottom:-20%;width:200%;height:80%;transform:translateX(-50%) perspective(900px) rotateX(70deg);background:linear-gradient(rgba(0,229,255,.18) 1px, transparent 1px) 0 0/60px 60px,linear-gradient(90deg, rgba(0,229,255,.18) 1px, transparent 1px) 0 0/60px 60px;mask-image:radial-gradient(ellipse at center, black 0%, transparent 70%);-webkit-mask-image:radial-gradient(ellipse at center, black 0%, transparent 70%);animation:gridmove 8s linear infinite;opacity:.7}
@keyframes gridmove{to{background-position:0 60px, 60px 0}}
.orb{position:absolute;border-radius:50%;filter:blur(60px);opacity:.55;pointer-events:none}
.orb-1{width:520px;height:520px;background:radial-gradient(circle,#00e5ff,transparent 70%);top:8%;left:-10%;animation:float1 14s ease-in-out infinite}
.orb-2{width:620px;height:620px;background:radial-gradient(circle,#8a5cff,transparent 70%);bottom:-15%;right:-10%;animation:float2 18s ease-in-out infinite}
.orb-3{width:380px;height:380px;background:radial-gradient(circle,#ff3df0,transparent 70%);top:30%;right:25%;opacity:.3;animation:float3 12s ease-in-out infinite}
@keyframes float1{50%{transform:translate(60px,-40px) scale(1.08)}}
@keyframes float2{50%{transform:translate(-50px,30px) scale(1.06)}}
@keyframes float3{50%{transform:translate(30px,40px) scale(1.05)}}
#particles{position:absolute;inset:0;z-index:3;pointer-events:none}
.hero-inner{position:relative;z-index:10;width:100%;max-width:1400px;display:grid;grid-template-columns:1.15fr .85fr;gap:60px;align-items:center}
.eyebrow{display:inline-flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.32em;color:var(--cyan);text-transform:uppercase;padding:8px 14px;border:1px solid rgba(0,229,255,.3);background:linear-gradient(90deg, rgba(0,229,255,.08), transparent);margin-bottom:32px;backdrop-filter:blur(6px)}
.eyebrow::before{content:'';width:6px;height:6px;background:var(--cyan);border-radius:50%;box-shadow:0 0 10px var(--cyan);animation:blink 1.5s infinite}
h1.kicker{font-family:'Syne',sans-serif;font-weight:800;font-size:clamp(48px, 7.2vw, 108px);line-height:.92;letter-spacing:-.04em;margin-bottom:28px}
h1.kicker .line{display:block;position:relative;overflow:hidden}
h1.kicker .line-inner{display:inline-block;animation:rise 1.1s cubic-bezier(.2,.7,.2,1) both}
h1.kicker .line:nth-child(2) .line-inner{animation-delay:.12s}
h1.kicker .line:nth-child(3) .line-inner{animation-delay:.24s}
@keyframes rise{from{transform:translateY(110%);opacity:0;filter:blur(8px)}to{transform:translateY(0);opacity:1;filter:blur(0)}}
h1 .glow{background:linear-gradient(180deg,#fff 0%, #c8e9ff 40%, #00e5ff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 24px rgba(0,229,255,.45))}
.theme-light h1 .glow{background:linear-gradient(180deg,#1a202c 0%, #0e7490 40%, #0891b2 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 12px rgba(8,145,178,.2))}
h1 .ital{font-style:italic;font-weight:500;color:var(--ink-dim);letter-spacing:-.02em}
.lede{font-family:'Syne',sans-serif;color:var(--ink-dim);font-size:18px;line-height:1.55;max-width:520px;margin-bottom:40px;font-weight:400}
.lede b{color:var(--ink);font-weight:600}
.console{position:relative;background:linear-gradient(180deg, rgba(8,14,34,.85), rgba(4,6,18,.85));border:1px solid var(--line-strong);padding:18px 18px 18px 22px;backdrop-filter:blur(20px) saturate(160%);box-shadow:0 0 0 1px rgba(0,229,255,.05) inset,0 30px 80px rgba(0,0,0,.45),0 0 60px rgba(0,229,255,.08);clip-path:polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));max-width:580px}
.theme-light .console{background:linear-gradient(180deg, rgba(255,255,255,.92), rgba(241,245,249,.92));box-shadow:0 0 0 1px rgba(0,0,0,.04) inset,0 20px 60px rgba(0,0,0,.08)}
.console::before{content:'';position:absolute;top:-1px;left:14px;right:14px;height:1px;background:linear-gradient(90deg, transparent, var(--cyan), transparent);animation:scan 3s ease-in-out infinite}
@keyframes scan{0%,100%{opacity:.3}50%{opacity:1}}
.console-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.25em;color:var(--ink-mute);text-transform:uppercase}
.console-head .dot-row{display:flex;gap:5px}
.console-head .dot-row i{width:7px;height:7px;border-radius:50%;background:var(--ink-mute);display:block}
.console-head .dot-row i:first-child{background:var(--cyan);box-shadow:0 0 8px var(--cyan)}
.console-input{display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:15px;color:var(--ink)}
.console-input .chev{color:var(--cyan);font-weight:700}
.console-input .type{flex:1;color:var(--ink)}
.console-input .caret{display:inline-block;width:9px;height:18px;background:var(--cyan);animation:caret 1s steps(2) infinite;vertical-align:middle;box-shadow:0 0 10px var(--cyan)}
@keyframes caret{50%{opacity:0}}
.console-actions{display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:14px;border-top:1px dashed var(--line)}
.console-meta{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--ink-mute);letter-spacing:.2em;text-transform:uppercase;display:flex;gap:14px}
.console-meta span::before{content:'■ ';color:var(--cyan)}
.deploy-btn{border:none;background:linear-gradient(135deg,#00e5ff,#5b8cff 60%, #8a5cff);color:#02061a;padding:10px 22px;font-family:'Syne',sans-serif;font-weight:700;font-size:13px;letter-spacing:.16em;text-transform:uppercase;cursor:none;clip-path:polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);transition:all .25s;position:relative}
.deploy-btn:hover{filter:brightness(1.15) saturate(1.2);box-shadow:0 0 32px rgba(0,229,255,.55)}
.deploy-btn::after{content:'→';margin-left:8px;display:inline-block}
.bracket-wrap{position:relative}
.bracket-wrap::before,.bracket-wrap::after{content:'';position:absolute;width:14px;height:14px;border:1px solid var(--cyan-soft);pointer-events:none;opacity:.6}
.bracket-wrap::before{top:-6px;left:-6px;border-right:none;border-bottom:none}
.bracket-wrap::after{bottom:-6px;right:-6px;border-left:none;border-top:none}

.holo-stage{position:relative;height:560px;perspective:1400px}
.holo-card{position:absolute;width:280px;background:linear-gradient(150deg, rgba(20,30,70,.7), rgba(8,12,30,.85));border:1px solid rgba(120,200,255,.28);backdrop-filter:blur(14px);padding:18px;clip-path:polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));box-shadow:0 0 0 1px rgba(0,229,255,.06) inset,0 25px 80px rgba(0,0,0,.5),0 0 40px rgba(0,229,255,.18);transform-style:preserve-3d;transition:transform .8s cubic-bezier(.2,.7,.2,1);animation:floatcard 6s ease-in-out infinite}
.theme-light .holo-card{background:linear-gradient(150deg, rgba(255,255,255,.9), rgba(241,245,249,.95));border-color:var(--line-strong);box-shadow:0 10px 40px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.04) inset}
.holo-card .corner{position:absolute;width:10px;height:10px;border:1px solid var(--cyan)}
.holo-card .c-tl{top:6px;left:6px;border-right:none;border-bottom:none}
.holo-card .c-br{bottom:6px;right:6px;border-left:none;border-top:none}
.holo-card .ttype{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.22em;color:var(--cyan);text-transform:uppercase;margin-bottom:10px;display:flex;justify-content:space-between}
.holo-card .ttype b{color:var(--ink-mute);font-weight:400}
.holo-card h3{font-family:'Syne',sans-serif;font-weight:700;font-size:18px;line-height:1.15;margin-bottom:10px}
.holo-card p{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--ink-dim);line-height:1.5;letter-spacing:.02em}
.holo-card .barz{display:flex;gap:3px;margin-top:14px;align-items:flex-end;height:28px}
.holo-card .barz i{flex:1;background:linear-gradient(180deg,var(--cyan),rgba(0,229,255,.2));display:block;animation:barwave 1.6s ease-in-out infinite}
.holo-card .barz i:nth-child(2){animation-delay:.1s}
.holo-card .barz i:nth-child(3){animation-delay:.2s}
.holo-card .barz i:nth-child(4){animation-delay:.3s}
.holo-card .barz i:nth-child(5){animation-delay:.4s}
.holo-card .barz i:nth-child(6){animation-delay:.5s}
.holo-card .barz i:nth-child(7){animation-delay:.6s}
.holo-card .barz i:nth-child(8){animation-delay:.7s}
@keyframes barwave{0%,100%{height:30%}50%{height:100%}}
@keyframes floatcard{50%{transform:translateY(-12px)}}
.hc-1{top:30px;left:10%;transform:rotate(-7deg);animation-delay:0s;border-color:rgba(0,229,255,.35)}
.hc-2{top:80px;right:5%;transform:rotate(5deg);animation-delay:.7s;border-color:rgba(138,92,255,.4)}
.hc-3{bottom:60px;left:25%;transform:rotate(-3deg);animation-delay:1.4s;border-color:rgba(255,61,240,.3)}
.hc-2 .ttype{color:var(--violet)}
.hc-2 .barz i{background:linear-gradient(180deg,var(--violet),rgba(138,92,255,.2))}
.hc-3 .ttype{color:var(--magenta)}
.hc-3 .barz i{background:linear-gradient(180deg,var(--magenta),rgba(255,61,240,.2))}
.holo-stage svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
.holo-stage svg path{stroke:var(--cyan);stroke-width:1;fill:none;stroke-dasharray:4 4;animation:dashflow 3s linear infinite;filter:drop-shadow(0 0 6px var(--cyan));opacity:.5}
@keyframes dashflow{to{stroke-dashoffset:-40}}

.hud-strip{position:absolute;left:40px;right:40px;bottom:30px;display:flex;justify-content:space-between;align-items:center;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.25em;color:var(--ink-mute);text-transform:uppercase;z-index:10}
.hud-strip .left,.hud-strip .right{display:flex;gap:24px}
.hud-strip span b{color:var(--cyan);font-weight:400}
.scroll-cue{display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--cyan)}
.scroll-cue .bar{width:1px;height:30px;background:linear-gradient(180deg,var(--cyan),transparent);animation:scrollbar 2s infinite}
@keyframes scrollbar{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}

section.nx-section{position:relative;padding:140px 40px;z-index:5}
.section-head{max-width:1400px;margin:0 auto 60px;display:flex;justify-content:space-between;align-items:flex-end;gap:40px;flex-wrap:wrap}
.section-tag{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.32em;color:var(--cyan);text-transform:uppercase;display:flex;align-items:center;gap:10px;margin-bottom:14px}
.section-tag::before{content:'';width:24px;height:1px;background:var(--cyan);box-shadow:0 0 6px var(--cyan)}
.section-head h2{font-family:'Syne',sans-serif;font-weight:700;font-size:clamp(36px,5vw,72px);line-height:1;letter-spacing:-.035em;max-width:760px}
.section-head h2 em{font-style:italic;font-weight:400;color:var(--ink-dim)}
.section-head .blurb{max-width:380px;font-family:'Syne',sans-serif;color:var(--ink-dim);font-size:15px;line-height:1.55}

.canvas-demo{position:relative;max-width:1400px;margin:0 auto;height:680px;background:radial-gradient(circle at 30% 40%, rgba(0,229,255,.08), transparent 50%),radial-gradient(circle at 70% 60%, rgba(138,92,255,.1), transparent 50%),linear-gradient(180deg, rgba(6,9,26,.95), rgba(2,3,8,.95));border:1px solid var(--line-strong);overflow:hidden;clip-path:polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px));box-shadow:0 60px 120px rgba(0,0,0,.6), 0 0 80px rgba(0,229,255,.06)}
.theme-light .canvas-demo{background:radial-gradient(circle at 30% 40%, rgba(8,145,178,.04), transparent 50%),radial-gradient(circle at 70% 60%, rgba(124,58,237,.04), transparent 50%),linear-gradient(180deg, #f8fafc, #f1f5f9);box-shadow:0 20px 60px rgba(0,0,0,.06)}
.canvas-grid{position:absolute;inset:-100px;background-image:linear-gradient(var(--line) 1px, transparent 1px),linear-gradient(90deg, var(--line) 1px, transparent 1px);background-size:50px 50px;animation:canvasdrift 30s linear infinite}
.canvas-grid::before{content:'';position:absolute;inset:0;background:radial-gradient(circle 20px at 50px 50px, rgba(0,229,255,.5), transparent 70%),radial-gradient(circle 20px at 250px 350px, rgba(138,92,255,.4), transparent 70%),radial-gradient(circle 20px at 750px 150px, rgba(255,61,240,.4), transparent 70%),radial-gradient(circle 20px at 1150px 500px, rgba(0,229,255,.5), transparent 70%);filter:blur(2px)}
@keyframes canvasdrift{to{transform:translate(50px,50px)}}
.c-toolbar{position:absolute;top:20px;left:50%;transform:translateX(-50%);z-index:20;display:flex;align-items:center;gap:4px;background:var(--glass-2);backdrop-filter:blur(20px) saturate(160%);border:1px solid var(--line-strong);padding:6px;clip-path:polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);box-shadow:0 20px 60px rgba(0,0,0,.5)}
.c-tool{width:38px;height:38px;display:flex;align-items:center;justify-content:center;color:var(--ink-dim);cursor:none;position:relative;transition:all .2s;background:transparent;border:none;font-family:'JetBrains Mono',monospace;font-size:14px}
.c-tool:hover{color:var(--cyan);background:rgba(0,229,255,.08)}
.c-tool.active{color:var(--cyan);background:linear-gradient(180deg, rgba(0,229,255,.15), rgba(0,229,255,.05));box-shadow:inset 0 0 0 1px rgba(0,229,255,.3), 0 0 20px rgba(0,229,255,.2)}
.c-tool svg{width:18px;height:18px}
.c-tool .tip{position:absolute;top:calc(100% + 10px);left:50%;transform:translateX(-50%);font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:var(--cyan);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s;padding:4px 8px;background:rgba(2,3,8,.9);border:1px solid var(--line-strong)}
.theme-light .c-tool .tip{background:rgba(255,255,255,.95);color:var(--cyan)}
.c-tool:hover .tip{opacity:1}
.c-divider{width:1px;height:24px;background:var(--line);margin:0 4px}
.c-zoom{position:absolute;bottom:20px;right:20px;z-index:20;display:flex;flex-direction:column;align-items:stretch;gap:2px;background:var(--glass-2);backdrop-filter:blur(20px);border:1px solid var(--line-strong);font-family:'JetBrains Mono',monospace;font-size:11px;min-width:64px}
.c-zoom button{background:none;border:none;color:var(--ink-dim);padding:8px;cursor:none;font-family:inherit;font-size:14px}
.c-zoom button:hover{color:var(--cyan)}
.c-zoom .level{text-align:center;color:var(--cyan);padding:6px;border-block:1px solid var(--line);letter-spacing:.15em}
.c-minimap{position:absolute;bottom:20px;left:20px;z-index:20;width:200px;height:120px;background:var(--glass-2);backdrop-filter:blur(20px);border:1px solid var(--line-strong);padding:8px}
.c-minimap .mm-label{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:.22em;color:var(--ink-mute);text-transform:uppercase;margin-bottom:6px;display:flex;justify-content:space-between}
.c-minimap .mm-label b{color:var(--cyan);font-weight:400}
.c-minimap .mm-canvas{position:relative;height:90px;background:rgba(0,229,255,.04);border:1px solid var(--line)}
.c-minimap .mm-canvas i{position:absolute;background:var(--cyan);box-shadow:0 0 4px var(--cyan)}
.c-minimap .mm-canvas i:nth-child(1){top:20%;left:15%;width:6px;height:4px}
.c-minimap .mm-canvas i:nth-child(2){top:55%;left:35%;width:8px;height:5px;background:var(--violet);box-shadow:0 0 4px var(--violet)}
.c-minimap .mm-canvas i:nth-child(3){top:30%;left:60%;width:7px;height:4px;background:var(--magenta);box-shadow:0 0 4px var(--magenta)}
.c-minimap .mm-canvas i:nth-child(4){top:65%;left:75%;width:6px;height:4px}
.c-minimap .vp{position:absolute;border:1px solid var(--cyan);width:50%;height:60%;top:20%;left:25%;background:rgba(0,229,255,.05);box-shadow:0 0 12px rgba(0,229,255,.3) inset}
.ccard{position:absolute;background:linear-gradient(150deg, rgba(14,22,52,.85), rgba(6,10,28,.92));border:1px solid rgba(120,200,255,.28);backdrop-filter:blur(16px);padding:14px 16px;color:var(--ink);clip-path:polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));box-shadow:0 20px 60px rgba(0,0,0,.5), 0 0 30px rgba(0,229,255,.1);transition:transform .4s cubic-bezier(.2,.7,.2,1), box-shadow .4s}
.theme-light .ccard{background:linear-gradient(150deg, rgba(255,255,255,.92), rgba(248,250,252,.95));border-color:var(--line-strong);box-shadow:0 8px 30px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.03) inset}
.ccard:hover{transform:translateY(-4px) scale(1.03);box-shadow:0 30px 80px rgba(0,0,0,.6), 0 0 50px rgba(0,229,255,.3)}
.ccard .corn{position:absolute;width:8px;height:8px;border:1px solid var(--cyan)}
.ccard .corn.tl{top:4px;left:4px;border-right:none;border-bottom:none}
.ccard .corn.br{bottom:4px;right:4px;border-left:none;border-top:none}
.ccard .meta{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:.22em;color:var(--cyan);text-transform:uppercase;margin-bottom:8px;display:flex;justify-content:space-between}
.ccard .meta b{color:var(--ink-mute);font-weight:400}
.ccard h4{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;line-height:1.2;margin-bottom:6px}
.ccard p{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--ink-dim);line-height:1.5}
.ccard.violet{border-color:rgba(138,92,255,.4)}
.ccard.violet .meta,.ccard.violet .corn{color:var(--violet);border-color:var(--violet)}
.ccard.magenta{border-color:rgba(255,61,240,.35)}
.ccard.magenta .meta,.ccard.magenta .corn{color:var(--magenta);border-color:var(--magenta)}
.ccard.amber{border-color:rgba(255,181,71,.35)}
.ccard.amber .meta,.ccard.amber .corn{color:var(--amber);border-color:var(--amber)}
.cc1{top:90px;left:6%;width:240px;animation:floatcard 7s ease-in-out infinite}
.cc2{top:160px;left:32%;width:260px;animation:floatcard 8s ease-in-out infinite .5s}
.cc3{top:120px;right:8%;width:230px;animation:floatcard 7.5s ease-in-out infinite 1s}
.cc4{bottom:140px;left:14%;width:250px;animation:floatcard 6.5s ease-in-out infinite 1.4s}
.cc5{bottom:180px;right:22%;width:240px;animation:floatcard 8.5s ease-in-out infinite .8s}
.cc6{top:340px;left:50%;transform:translateX(-50%);width:230px;animation:floatcard 7s ease-in-out infinite 1.2s}
.c-connections{position:absolute;inset:0;z-index:5;pointer-events:none;width:100%;height:100%}
.c-connections path{stroke:rgba(0,229,255,.5);stroke-width:1.2;fill:none;stroke-dasharray:5 5;animation:dashflow 4s linear infinite;filter:drop-shadow(0 0 5px var(--cyan))}
.c-connections path.v{stroke:rgba(138,92,255,.5);filter:drop-shadow(0 0 5px var(--violet))}
.c-connections path.m{stroke:rgba(255,61,240,.45);filter:drop-shadow(0 0 5px var(--magenta))}
.ai-thinking{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:8;pointer-events:none;width:300px;height:300px;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .4s}
.ai-thinking.show{opacity:1}
.ai-thinking .ring{position:absolute;inset:0;border:1px solid rgba(0,229,255,.3);border-radius:50%;animation:ringpulse 3s ease-in-out infinite}
.ai-thinking .ring:nth-child(2){inset:30px;animation-delay:.4s;border-color:rgba(138,92,255,.3)}
.ai-thinking .ring:nth-child(3){inset:60px;animation-delay:.8s;border-color:rgba(255,61,240,.3)}
@keyframes ringpulse{0%,100%{transform:scale(.9);opacity:.4}50%{transform:scale(1.05);opacity:1}}
.ai-core{width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,#fff 0%,#00e5ff 30%,#5b8cff 60%,transparent 80%);box-shadow:0 0 60px var(--cyan), 0 0 120px var(--cyan);animation:pulsecore 2s ease-in-out infinite}
@keyframes pulsecore{50%{transform:scale(1.15);filter:brightness(1.2)}}
.user-cursor{position:absolute;z-index:15;pointer-events:none}
.user-cursor .arrow{width:14px;height:14px;color:var(--magenta);filter:drop-shadow(0 0 4px var(--magenta))}
.user-cursor .name{font-family:'JetBrains Mono',monospace;font-size:9px;color:#fff;background:var(--magenta);padding:2px 6px;letter-spacing:.15em;text-transform:uppercase;margin-left:14px;margin-top:-4px;white-space:nowrap}
.uc1{top:200px;left:38%;animation:cursormove 11s ease-in-out infinite}
.uc2{top:380px;right:30%;animation:cursormove 13s ease-in-out infinite reverse}
.uc2 .arrow,.uc2 .name{color:var(--cyan);filter:drop-shadow(0 0 4px var(--cyan))}
.uc2 .name{background:var(--cyan);color:#02061a}
@keyframes cursormove{0%,100%{transform:translate(0,0)}25%{transform:translate(80px,40px)}50%{transform:translate(40px,-30px)}75%{transform:translate(-50px,20px)}}
.annot{position:absolute;z-index:12;pointer-events:none}
.annot svg{width:100%;height:100%;overflow:visible}
.annot path{stroke:var(--magenta);stroke-width:2;fill:none;filter:drop-shadow(0 0 4px var(--magenta));stroke-dasharray:200;stroke-dashoffset:200;animation:drawpath 4s ease-out infinite}
@keyframes drawpath{0%{stroke-dashoffset:200}50%{stroke-dashoffset:0}100%{stroke-dashoffset:-200}}

.features{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(12,1fr);gap:20px}
.feat{background:linear-gradient(150deg, rgba(10,18,42,.6), rgba(4,6,18,.7));border:1px solid var(--line);backdrop-filter:blur(12px);padding:30px;position:relative;overflow:hidden;transition:all .4s cubic-bezier(.2,.7,.2,1);min-height:280px;display:flex;flex-direction:column;justify-content:space-between;gap:24px}
.theme-light .feat{background:linear-gradient(150deg, rgba(255,255,255,.8), rgba(241,245,249,.9));box-shadow:0 4px 20px rgba(0,0,0,.04)}
.feat::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(0,229,255,.12), transparent 50%);opacity:0;transition:opacity .4s;pointer-events:none}
.feat:hover{border-color:var(--line-strong);transform:translateY(-4px);box-shadow:0 30px 60px rgba(0,0,0,.4), 0 0 40px rgba(0,229,255,.1)}
.feat:hover::before{opacity:1}
.feat .num{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.25em;color:var(--cyan);text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}
.feat .num::after{content:'';flex:1;height:1px;background:var(--line);margin-left:14px}
.feat h3{font-family:'Syne',sans-serif;font-size:26px;font-weight:600;line-height:1.05;letter-spacing:-.02em}
.feat h3 em{font-style:italic;font-weight:400;color:var(--ink-dim)}
.feat p{font-family:'Syne',sans-serif;font-size:14px;color:var(--ink-dim);line-height:1.55}
.feat.span-6{grid-column:span 6}
.feat.span-4{grid-column:span 4}
.feat.span-3{grid-column:span 3}
.feat.span-8{grid-column:span 8}
.feat.span-5{grid-column:span 5}
.feat.span-7{grid-column:span 7}
.vis-cards-drop{height:140px;position:relative;overflow:hidden}
.vis-cards-drop i{position:absolute;width:60px;height:80px;background:linear-gradient(150deg, rgba(20,30,70,.7), rgba(8,12,30,.85));border:1px solid var(--cyan);clip-path:polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px));animation:dropin 4s ease-in-out infinite;box-shadow:0 0 20px rgba(0,229,255,.3)}
.theme-light .vis-cards-drop i{background:linear-gradient(150deg, rgba(255,255,255,.9), rgba(241,245,249,.95));box-shadow:0 4px 12px rgba(0,0,0,.06)}
.vis-cards-drop i:nth-child(1){left:10%;top:50%;animation-delay:0s}
.vis-cards-drop i:nth-child(2){left:30%;top:50%;animation-delay:.3s;border-color:var(--violet);box-shadow:0 0 20px rgba(138,92,255,.3)}
.vis-cards-drop i:nth-child(3){left:50%;top:50%;animation-delay:.6s;border-color:var(--magenta);box-shadow:0 0 20px rgba(255,61,240,.3)}
.vis-cards-drop i:nth-child(4){left:70%;top:50%;animation-delay:.9s}
@keyframes dropin{0%{transform:translateY(-100px) rotate(0);opacity:0}30%{opacity:1}50%{transform:translateY(0) rotate(-3deg);opacity:1}100%{transform:translateY(0) rotate(-3deg);opacity:1}}
.vis-graph{height:160px;position:relative}
.vis-graph svg{position:absolute;inset:0;width:100%;height:100%}
.vis-graph .node{position:absolute;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#fff,#00e5ff 50%,transparent 80%);box-shadow:0 0 20px var(--cyan);animation:pulsenode 2s ease-in-out infinite}
.vis-graph .node.v{background:radial-gradient(circle,#fff,#8a5cff 50%,transparent 80%);box-shadow:0 0 20px var(--violet)}
.vis-graph .node.m{background:radial-gradient(circle,#fff,#ff3df0 50%,transparent 80%);box-shadow:0 0 20px var(--magenta)}
.vis-graph .n1{top:20%;left:20%}
.vis-graph .n2{top:55%;left:48%;animation-delay:.3s}
.vis-graph .n3{top:25%;right:18%;animation-delay:.6s}
.vis-graph .n4{bottom:15%;left:22%;animation-delay:.9s}
.vis-graph .n5{bottom:20%;right:25%;animation-delay:1.2s}
@keyframes pulsenode{50%{transform:scale(1.1);filter:brightness(1.3)}}
.vis-graph svg line{stroke:rgba(0,229,255,.4);stroke-width:1;stroke-dasharray:3 3;animation:dashflow 3s linear infinite}
.vis-draw{height:140px;position:relative;display:flex;align-items:center;justify-content:center}
.vis-draw svg{width:100%;height:100%}
.vis-draw path{stroke:var(--magenta);stroke-width:2;fill:none;filter:drop-shadow(0 0 4px var(--magenta));stroke-dasharray:300;stroke-dashoffset:300;animation:drawloop 4s ease-in-out infinite}
.vis-draw path.c{stroke:var(--cyan);filter:drop-shadow(0 0 4px var(--cyan));animation-delay:1s}
@keyframes drawloop{0%{stroke-dashoffset:300}50%{stroke-dashoffset:0}100%{stroke-dashoffset:-300}}
.vis-infinite{height:160px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}
.vis-infinite::before{content:'';position:absolute;inset:-50px;background-image:linear-gradient(var(--line) 1px, transparent 1px),linear-gradient(90deg, var(--line) 1px, transparent 1px);background-size:30px 30px;transform:perspective(400px) rotateX(50deg);animation:canvasdrift 8s linear infinite;mask-image:radial-gradient(ellipse at center, black 0%, transparent 70%);-webkit-mask-image:radial-gradient(ellipse at center, black 0%, transparent 70%)}
.vis-infinite span{font-family:'Syne',sans-serif;font-size:80px;color:var(--cyan);filter:drop-shadow(0 0 30px var(--cyan));position:relative;z-index:2;font-weight:300}

.process{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);gap:24px;position:relative}
.process::before{content:'';position:absolute;top:46px;left:0;right:0;height:1px;background:linear-gradient(90deg, transparent, var(--cyan), var(--violet), var(--magenta), transparent);box-shadow:0 0 12px var(--cyan);z-index:0}
.step{position:relative;z-index:2;padding-top:80px}
.step .step-dot{position:absolute;top:34px;left:0;width:24px;height:24px;border-radius:50%;background:var(--bg-0);border:1px solid var(--cyan);box-shadow:0 0 0 4px var(--bg-0), 0 0 20px var(--cyan)}
.step .step-dot::after{content:'';position:absolute;inset:6px;background:var(--cyan);border-radius:50%;box-shadow:0 0 10px var(--cyan)}
.step:nth-child(2) .step-dot{border-color:var(--violet);box-shadow:0 0 0 4px var(--bg-0), 0 0 20px var(--violet)}
.step:nth-child(2) .step-dot::after{background:var(--violet);box-shadow:0 0 10px var(--violet)}
.step:nth-child(3) .step-dot{border-color:var(--magenta);box-shadow:0 0 0 4px var(--bg-0), 0 0 20px var(--magenta)}
.step:nth-child(3) .step-dot::after{background:var(--magenta);box-shadow:0 0 10px var(--magenta)}
.step:nth-child(4) .step-dot{border-color:var(--amber);box-shadow:0 0 0 4px var(--bg-0), 0 0 20px var(--amber)}
.step:nth-child(4) .step-dot::after{background:var(--amber);box-shadow:0 0 10px var(--amber)}
.step .step-num{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.3em;color:var(--ink-mute);text-transform:uppercase;margin-bottom:10px}
.step h3{font-family:'Syne',sans-serif;font-size:24px;font-weight:600;letter-spacing:-.02em;margin-bottom:10px;line-height:1.1}
.step p{font-family:'Syne',sans-serif;font-size:14px;color:var(--ink-dim);line-height:1.55;margin-bottom:16px}
.step .step-tag{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.2em;color:var(--cyan);text-transform:uppercase;padding:4px 10px;border:1px solid var(--line-strong);display:inline-block}
.step:nth-child(2) .step-tag{color:var(--violet);border-color:rgba(138,92,255,.3)}
.step:nth-child(3) .step-tag{color:var(--magenta);border-color:rgba(255,61,240,.3)}
.step:nth-child(4) .step-tag{color:var(--amber);border-color:rgba(255,181,71,.3)}

.metrics{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);position:relative}
.metric{padding:40px;border-right:1px solid var(--line);position:relative}
.metric:last-child{border-right:none}
.metric .num{font-family:'Syne',sans-serif;font-size:72px;font-weight:700;letter-spacing:-.04em;line-height:1;background:linear-gradient(180deg,#fff,#00e5ff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px rgba(0,229,255,.3))}
.theme-light .metric .num{background:linear-gradient(180deg,#1a202c,#0891b2);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(8,145,178,.15))}
.metric .num sup{font-size:24px;color:var(--cyan);-webkit-text-fill-color:var(--cyan);margin-left:2px;filter:none}
.metric .lbl{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.28em;color:var(--ink-dim);text-transform:uppercase;margin-top:14px}
.metric .lbl::before{content:'';display:block;width:24px;height:1px;background:var(--cyan);margin-bottom:10px;box-shadow:0 0 4px var(--cyan)}

.cta{max-width:1400px;margin:0 auto;position:relative;padding:100px 60px;background:linear-gradient(150deg, rgba(0,40,80,.4), rgba(40,0,80,.3), rgba(80,0,60,.3));border:1px solid var(--line-strong);overflow:hidden;clip-path:polygon(0 0, calc(100% - 30px) 0, 100% 30px, 100% 100%, 30px 100%, 0 calc(100% - 30px));text-align:center}
.theme-light .cta{background:linear-gradient(150deg, rgba(8,145,178,.06), rgba(124,58,237,.06), rgba(236,72,153,.04))}
.cta::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 20% 30%, rgba(0,229,255,.2), transparent 50%),radial-gradient(circle at 80% 70%, rgba(138,92,255,.25), transparent 50%)}
.cta-grid{position:absolute;inset:-50px;background-image:linear-gradient(rgba(0,229,255,.06) 1px, transparent 1px),linear-gradient(90deg, rgba(0,229,255,.06) 1px, transparent 1px);background-size:60px 60px;transform:perspective(900px) rotateX(60deg);transform-origin:bottom;animation:canvasdrift 20s linear infinite;opacity:.6}
.cta-content{position:relative;z-index:2}
.cta h2{font-family:'Syne',sans-serif;font-weight:700;font-size:clamp(40px,5vw,80px);line-height:.95;letter-spacing:-.035em;margin-bottom:24px}
.cta h2 em{font-style:italic;font-weight:400;color:var(--cyan);filter:drop-shadow(0 0 20px var(--cyan))}
.cta p{font-family:'Syne',sans-serif;font-size:18px;color:var(--ink-dim);max-width:520px;margin:0 auto 40px;line-height:1.5}
.cta-actions{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}

.nx-footer{max-width:1400px;margin:60px auto 0;padding:40px 40px 30px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:30px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.25em;color:var(--ink-mute);text-transform:uppercase}
.nx-footer .left{display:flex;flex-direction:column;gap:8px}
.nx-footer .right{display:flex;gap:30px}
.nx-footer .right a{color:var(--ink-dim);text-decoration:none}
.nx-footer .right a:hover{color:var(--cyan)}
.nx-footer .coord{color:var(--cyan)}

@media (max-width:980px){
  .nexus-landing{cursor:auto}
  .nx-cursor,.cursor-trail{display:none}
  .hero-inner{grid-template-columns:1fr}
  .holo-stage{height:380px}
  .features .feat{grid-column:span 12 !important}
  .process{grid-template-columns:1fr;gap:40px}
  .process::before{display:none}
  .metrics{grid-template-columns:repeat(2,1fr)}
  .metric:nth-child(2){border-right:none}
  .nav-mid{display:none}
  .canvas-demo{height:540px}
  .cc1,.cc2,.cc3,.cc4,.cc5,.cc6{width:180px}
  .c-minimap{width:140px;height:90px}
}
`;

function LandingInner() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const cursorRef = useRef<HTMLDivElement>(null);
  const typedRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thinkRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Cursor
    const cursor = cursorRef.current;
    if (!cursor) return;
    let mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my;
    const onMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("mousemove", onMove);
    let animId: number;
    function loopCursor() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor!.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      animId = requestAnimationFrame(loopCursor);
    }
    loopCursor();

    // Trails
    let lastTrail = 0;
    const onTrail = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastTrail < 35) return;
      lastTrail = now;
      const t = document.createElement("div");
      t.className = "cursor-trail";
      t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px";
      document.body.appendChild(t);
      const start = performance.now();
      function fade() {
        const elapsed = performance.now() - start;
        if (elapsed > 700) { t.remove(); return; }
        t.style.opacity = String(0.7 * (1 - elapsed / 700));
        t.style.transform = `translate(-50%,-50%) scale(${1 - elapsed / 1400})`;
        requestAnimationFrame(fade);
      }
      fade();
    };
    window.addEventListener("mousemove", onTrail);

    // Big cursor
    const interactives = document.querySelectorAll("button, a, .ccard, .holo-card, .feat, .c-tool");
    const enter = () => cursor.classList.add("big");
    const leave = () => cursor.classList.remove("big");
    interactives.forEach(el => { el.addEventListener("mouseenter", enter); el.addEventListener("mouseleave", leave); });

    // Typing
    const prompts = [
      "How do neural fields enable emergent cognition?",
      "Map the future of quantum networking protocols",
      "What is the geometry of meaning in transformer models?",
      "Synthesize: predictive coding × sparse representations"
    ];
    let pi = 0, ci2 = 0, deleting = false;
    let typeTimeout: ReturnType<typeof setTimeout>;
    function typeLoop() {
      const typed = typedRef.current;
      if (!typed) return;
      const cur = prompts[pi];
      if (!deleting) {
        typed.textContent = cur.slice(0, ci2 + 1);
        ci2++;
        if (ci2 === cur.length) { deleting = true; typeTimeout = setTimeout(typeLoop, 2200); return; }
        typeTimeout = setTimeout(typeLoop, 35 + Math.random() * 40);
      } else {
        typed.textContent = cur.slice(0, ci2 - 1);
        ci2--;
        if (ci2 === 0) { deleting = false; pi = (pi + 1) % prompts.length; typeTimeout = setTimeout(typeLoop, 400); return; }
        typeTimeout = setTimeout(typeLoop, 18);
      }
    }
    typeLoop();

    // Particles
    const cvs = canvasRef.current;
    if (cvs) {
      const ctx = cvs.getContext("2d")!;
      function resize() { cvs!.width = cvs!.offsetWidth; cvs!.height = cvs!.offsetHeight; }
      resize(); window.addEventListener("resize", resize);
      const N = 70;
      const parts = Array.from({ length: N }, () => ({
        x: Math.random() * cvs!.width, y: Math.random() * cvs!.height,
        vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3,
        r: Math.random() * 1.5 + .4,
        hue: Math.random() < .6 ? 195 : Math.random() < .5 ? 260 : 300,
        a: Math.random() * .6 + .2
      }));
      
      function tick() {
        ctx.clearRect(0, 0, cvs!.width, cvs!.height);
        parts.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > cvs!.width) p.vx *= -1;
          if (p.y < 0 || p.y > cvs!.height) p.vy *= -1;
          ctx.beginPath();
          const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
          grd.addColorStop(0, `hsla(${p.hue},100%,70%,${p.a})`);
          grd.addColorStop(1, `hsla(${p.hue},100%,70%,0)`);
          ctx.fillStyle = grd;
          ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
          ctx.fill();
        });
        for (let i = 0; i < parts.length; i++) {
          for (let j = i + 1; j < parts.length; j++) {
            const dx = parts[i].x - parts[j].x, dy = parts[i].y - parts[j].y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 120) {
              ctx.strokeStyle = `hsla(195,100%,70%,${.15 * (1 - d / 120)})`;
              ctx.lineWidth = .5;
              ctx.beginPath(); ctx.moveTo(parts[i].x, parts[i].y); ctx.lineTo(parts[j].x, parts[j].y); ctx.stroke();
            }
          }
        }
        requestAnimationFrame(tick);
      }
      tick();
    }

    // Parallax
    const stage = stageRef.current;
    if (stage) {
      const cards = stage.querySelectorAll<HTMLElement>(".holo-card");
      const onStageMove = (e: MouseEvent) => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        cards.forEach((c, i) => {
          const depth = (i + 1) * 8;
          c.style.transform = `translate(${x * depth}px,${y * depth}px) rotateX(${y * -6}deg) rotateY(${x * 8}deg)`;
        });
      };
      stage.addEventListener("mousemove", onStageMove);
    }

    // AI thinking pulse
    let thinkState = false;
    const thinkInterval = setInterval(() => {
      thinkState = !thinkState;
      if (thinkRef.current) {
        if (thinkState) thinkRef.current.classList.add("show");
        else thinkRef.current.classList.remove("show");
      }
    }, 6000);

    // Feature card glow
    document.querySelectorAll<HTMLElement>(".feat").forEach(f => {
      f.addEventListener("mousemove", (e: MouseEvent) => {
        const r = f.getBoundingClientRect();
        f.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        f.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    });

    // Runtime clock
    const startTime = Date.now();
    const rtInterval = setInterval(() => {
      const s = Math.floor((Date.now() - startTime) / 1000);
      const hh = String(Math.floor(s / 3600)).padStart(2, "0");
      const mm = String(Math.floor(s / 60) % 60).padStart(2, "0");
      const ss = String(s % 60).padStart(2, "0");
      if (runtimeRef.current) runtimeRef.current.textContent = `${hh}:${mm}:${ss}`;
    }, 1000);

    // Intersection reveal
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).style.opacity = "1";
          (e.target as HTMLElement).style.transform = "translateY(0)";
          io.unobserve(e.target);
        }
      });
    }, { threshold: .15 });
    document.querySelectorAll<HTMLElement>(".feat,.step,.metric,.canvas-demo,.cta").forEach((el, i) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(30px)";
      el.style.transition = "opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1)";
      el.style.transitionDelay = (i % 4) * 0.08 + "s";
      io.observe(el);
    });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousemove", onTrail);
      clearTimeout(typeTimeout);
      clearInterval(thinkInterval);
      clearInterval(rtInterval);
      io.disconnect();
      interactives.forEach(el => { el.removeEventListener("mouseenter", enter); el.removeEventListener("mouseleave", leave); });
    };
  }, []);

  return (
    <div className={`nexus-landing theme-${theme}`}>
      <style>{CSS}</style>
      <div className="nx-cursor" ref={cursorRef}></div>

      {/* NAV */}
      <nav className="hud">
        <div className="brand">
          <div className="brand-mark"></div>
          <div className="brand-name">NEX<span>U</span>S</div>
        </div>
        <div className="nav-mid">
          <a href="#canvas">Canvas</a>
          <a href="#features">Capabilities</a>
          <a href="#process">Protocol</a>
          <a href="#metrics">Telemetry</a>
        </div>
        <div className="nav-end">
          <div className="status"><span className="status-dot"></span> Cortex Online</div>
          <ThemeToggle />
          <button className="nav-btn" onClick={() => navigate("/canvas")}>Launch Workspace</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
        <div className="grid-floor"></div>
        <canvas id="particles" ref={canvasRef}></canvas>

        <div className="hero-inner">
          <div className="hero-left">
            <div className="eyebrow">// Research Canvas · v4.7 // Beta Access Open</div>
            <h1 className="kicker">
              <div className="line"><span className="line-inner">Drop a prompt.</span></div>
              <div className="line"><span className="line-inner glow">Get a research board.</span></div>
              <div className="line"><span className="line-inner ital">Think at lightspeed.</span></div>
            </h1>
            <p className="lede">
              One prompt becomes a <b>spatial knowledge engine</b>. Nexus performs deep research, then materializes findings as holographic cards on an infinite canvas — connect, annotate, and orbit your understanding.
            </p>
            <div className="bracket-wrap">
              <div className="console">
                <div className="console-head">
                  <span>// nexus.cortex · prompt console</span>
                  <div className="dot-row"><i></i><i></i><i></i></div>
                </div>
                <div className="console-input">
                  <span className="chev">▸</span>
                  <span className="type" ref={typedRef}></span>
                  <span className="caret"></span>
                </div>
                <div className="console-actions">
                  <div className="console-meta">
                    <span>Depth: Maximum</span>
                    <span>Sources: 240+</span>
                  </div>
                  <button className="deploy-btn" onClick={() => navigate("/canvas")}>Synthesize</button>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <div className="holo-stage" ref={stageRef}>
              <svg viewBox="0 0 500 560" preserveAspectRatio="none">
                <path d="M 130 90 C 200 130, 280 70, 360 130" />
                <path d="M 360 130 C 320 230, 220 280, 200 380" />
                <path d="M 130 90 C 130 200, 180 320, 200 380" />
              </svg>
              <div className="holo-card hc-1">
                <span className="corner c-tl"></span><span className="corner c-br"></span>
                <div className="ttype"><span>// node-0142</span><b>0.92</b></div>
                <h3>Quantum Entanglement Theory</h3>
                <p>Non-local correlation between particles across arbitrary distance; foundational for quantum networking protocols.</p>
                <div className="barz"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              </div>
              <div className="holo-card hc-2">
                <span className="corner c-tl"></span><span className="corner c-br"></span>
                <div className="ttype"><span>// node-0277</span><b>0.87</b></div>
                <h3>Neural Field Dynamics</h3>
                <p>Continuous representation of cortical activity as a self-organizing field — emergent computation through spatial harmonics.</p>
                <div className="barz"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              </div>
              <div className="holo-card hc-3">
                <span className="corner c-tl"></span><span className="corner c-br"></span>
                <div className="ttype"><span>// node-0319</span><b>0.78</b></div>
                <h3>Emergent Cognition</h3>
                <p>Macro-scale intelligence arising from micro-scale interaction. Cross-disciplinary synthesis available.</p>
                <div className="barz"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              </div>
            </div>
          </div>
        </div>

        <div className="hud-strip">
          <div className="left">
            <span>SYS <b>NEXUS-04.7</b></span>
            <span>LAT <b>42.3° N</b></span>
            <span>NODES ACTIVE <b>1,284</b></span>
          </div>
          <div className="scroll-cue">
            <span style={{ fontSize: "9px", letterSpacing: ".3em" }}>SCROLL</span>
            <div className="bar"></div>
          </div>
          <div className="right">
            <span>RUNTIME <b ref={runtimeRef}>00:00:00</b></span>
            <span>CYCLE <b>∞</b></span>
          </div>
        </div>
      </section>

      {/* CANVAS DEMO */}
      <section className="nx-section" id="canvas">
        <div className="section-head">
          <div>
            <div className="section-tag">// 01 · Spatial Reasoning</div>
            <h2>An infinite canvas, <em>alive with intelligence.</em></h2>
          </div>
          <div className="blurb">Pan. Zoom. Connect. Every card is a living research synthesis — ready to be expanded, linked, or pulled apart.</div>
        </div>
        <div className="canvas-demo">
          <div className="canvas-grid"></div>
          <div className="c-toolbar">
            <button className="c-tool active"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3l7 17 2-7 7-2z"/></svg><span className="tip">Select</span></button>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 5h6v6H5zm8 8h6v6h-6zM5 13h6v6H5zm8-8h6v6h-6z"/></svg><span className="tip">Cards</span></button>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6M6 9v6M18 9v6M9 18h6"/></svg><span className="tip">Connect</span></button>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg><span className="tip">Annotate</span></button>
            <div className="c-divider"></div>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.6 4.6l2 2M17.4 17.4l2 2M4.6 19.4l2-2M17.4 6.6l2-2"/></svg><span className="tip">AI Synth</span></button>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 3v18"/></svg><span className="tip">Grid</span></button>
            <button className="c-tool"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg><span className="tip">Export</span></button>
          </div>
          <div className="c-minimap">
            <div className="mm-label"><span>// minimap</span><b>NAV</b></div>
            <div className="mm-canvas"><i></i><i></i><i></i><i></i><div className="vp"></div></div>
          </div>
          <div className="c-zoom">
            <button>+</button>
            <div className="level">100%</div>
            <button>−</button>
          </div>
          <svg className="c-connections" viewBox="0 0 1400 680" preserveAspectRatio="none">
            <path d="M 200 160 Q 350 200, 480 230" />
            <path className="v" d="M 600 230 Q 800 280, 1050 200" />
            <path d="M 480 230 Q 600 320, 700 410" />
            <path className="m" d="M 700 410 Q 500 460, 280 480" />
            <path className="v" d="M 1050 200 Q 1100 380, 1000 510" />
            <path d="M 700 410 Q 850 460, 1000 510" />
          </svg>
          <div className="ccard cc1">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// SOURCE_42</span><b>0.94</b></div>
            <h4>Cortical Resonance</h4>
            <p>Phase-locked oscillations across distributed neural ensembles enable binding.</p>
          </div>
          <div className="ccard violet cc2">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// SYNTH_17</span><b>0.89</b></div>
            <h4>Information Geometry</h4>
            <p>Riemannian manifolds of probability distributions reveal latent dimension structure.</p>
          </div>
          <div className="ccard magenta cc3">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// PAPER_91</span><b>0.81</b></div>
            <h4>Predictive Coding</h4>
            <p>Hierarchical Bayesian inference minimizes surprise across cortical layers.</p>
          </div>
          <div className="ccard cc4">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// QUERY_03</span><b>0.96</b></div>
            <h4>Sparse Representation</h4>
            <p>High-dimensional codes with low active fraction maximize capacity and separability.</p>
          </div>
          <div className="ccard amber cc5">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// NOTE_USER</span><b>★</b></div>
            <h4>Cross-link Hypothesis</h4>
            <p>What if predictive coding and sparse codes are dual implementations of the same principle?</p>
          </div>
          <div className="ccard violet cc6">
            <span className="corn tl"></span><span className="corn br"></span>
            <div className="meta"><span>// CLUSTER_β</span><b>0.85</b></div>
            <h4>Manifold Hypothesis</h4>
            <p>Natural data lies on low-dim manifolds embedded in high-dim ambient space.</p>
          </div>
          <div className="ai-thinking" ref={thinkRef}>
            <div className="ring"></div><div className="ring"></div><div className="ring"></div>
            <div className="ai-core"></div>
          </div>
          <div className="user-cursor uc1">
            <svg className="arrow" viewBox="0 0 14 14" fill="currentColor"><path d="M2 1l10 6-4 1-2 4z"/></svg>
            <div className="name">M. Voss</div>
          </div>
          <div className="user-cursor uc2">
            <svg className="arrow" viewBox="0 0 14 14" fill="currentColor"><path d="M2 1l10 6-4 1-2 4z"/></svg>
            <div className="name">K. Aram</div>
          </div>
          <div className="annot" style={{ top: "280px", left: "38%", width: "240px", height: "120px" }}>
            <svg viewBox="0 0 240 120"><path d="M10 60 Q 60 20, 120 60 T 230 50" /></svg>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="nx-section" id="features">
        <div className="section-head">
          <div>
            <div className="section-tag">// 02 · Capabilities</div>
            <h2>Built for the <em>way you actually think.</em></h2>
          </div>
          <div className="blurb">Not a chat window. Not a doc. A spatial reasoning environment engineered for researchers, strategists, and architects of ideas.</div>
        </div>
        <div className="features">
          <div className="feat span-6">
            <div className="num"><span>F.01 · Holographic Cards</span></div>
            <div className="vis-cards-drop"><i></i><i></i><i></i><i></i></div>
            <div><h3>Cards drop like <em>intelligent building blocks.</em></h3><p>Every research finding materializes as a structured visual node — title, source weight, confidence band, and depth layer.</p></div>
          </div>
          <div className="feat span-6">
            <div className="num"><span>F.02 · Spatial Connections</span></div>
            <div className="vis-graph">
              <svg viewBox="0 0 400 160" preserveAspectRatio="none">
                <line x1="100" y1="60" x2="220" y2="100" />
                <line x1="220" y1="100" x2="330" y2="55" />
                <line x1="100" y1="60" x2="120" y2="130" />
                <line x1="220" y1="100" x2="120" y2="130" />
                <line x1="220" y1="100" x2="310" y2="130" />
                <line x1="330" y1="55" x2="310" y2="130" />
              </svg>
              <div className="node n1"></div>
              <div className="node v n2"></div>
              <div className="node n3"></div>
              <div className="node m n4"></div>
              <div className="node v n5"></div>
            </div>
            <div><h3>Link ideas <em>across distance.</em></h3><p>Drag a thread between any two cards. The graph builds itself — semantic edges, citation paths, hypothesis chains.</p></div>
          </div>
          <div className="feat span-4">
            <div className="num"><span>F.03 · Annotate</span></div>
            <div className="vis-draw">
              <svg viewBox="0 0 280 140">
                <path d="M20 100 Q 60 30, 130 80 T 250 60" />
                <path className="c" d="M30 50 L 240 100" />
              </svg>
            </div>
            <div><h3>Draw on <em>everything.</em></h3><p>Freehand strokes. Sticky notes. Voice annotations. Mark up the canvas the way you mark up the world.</p></div>
          </div>
          <div className="feat span-4">
            <div className="num"><span>F.04 · Infinite Canvas</span></div>
            <div className="vis-infinite"><span>∞</span></div>
            <div><h3>No edges. <em>No ceilings.</em></h3><p>Zoom from constellation to molecule. Inertial pan. Smooth at any depth.</p></div>
          </div>
          <div className="feat span-4">
            <div className="num"><span>F.05 · AI Synthesis</span></div>
            <div className="vis-graph" style={{ height: "140px" }}>
              <svg viewBox="0 0 280 140"><line x1="50" y1="40" x2="140" y2="70"/><line x1="140" y1="70" x2="230" y2="50"/><line x1="140" y1="70" x2="100" y2="115"/><line x1="140" y1="70" x2="200" y2="110"/></svg>
              <div className="node" style={{ top: "20%", left: "15%", width: "24px", height: "24px" }}></div>
              <div className="node v" style={{ top: "42%", left: "48%" }}></div>
              <div className="node" style={{ top: "25%", right: "15%", width: "24px", height: "24px" }}></div>
              <div className="node m" style={{ bottom: "10%", left: "32%", width: "24px", height: "24px" }}></div>
              <div className="node v" style={{ bottom: "15%", right: "25%", width: "24px", height: "24px" }}></div>
            </div>
            <div><h3>Deep synthesis, <em>not search.</em></h3><p>240+ sources cross-referenced in seconds. Tension, agreement, gaps surfaced.</p></div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="nx-section" id="process">
        <div className="section-head">
          <div>
            <div className="section-tag">// 03 · Protocol</div>
            <h2>From prompt to <em>understanding</em> in four moves.</h2>
          </div>
          <div className="blurb">A pipeline tuned for cognitive resonance. Every stage transparent, every output editable.</div>
        </div>
        <div className="process">
          <div className="step">
            <div className="step-dot"></div>
            <div className="step-num">// PHASE_01</div>
            <h3>Drop your prompt.</h3>
            <p>A question, a fragment, a research brief. The system parses intent, decomposes scope, plans the dive.</p>
            <span className="step-tag">Input</span>
          </div>
          <div className="step">
            <div className="step-dot"></div>
            <div className="step-num">// PHASE_02</div>
            <h3>Cortex dives deep.</h3>
            <p>Parallel agents scour journals, web, datasets, and prior canvases. Sources weighted, claims triangulated.</p>
            <span className="step-tag">Synthesize</span>
          </div>
          <div className="step">
            <div className="step-dot"></div>
            <div className="step-num">// PHASE_03</div>
            <h3>Cards materialize.</h3>
            <p>Findings crystalize into nodes on your canvas — pre-linked, pre-clustered, ready to be reshaped.</p>
            <span className="step-tag">Manifest</span>
          </div>
          <div className="step">
            <div className="step-dot"></div>
            <div className="step-num">// PHASE_04</div>
            <h3>You orbit the idea.</h3>
            <p>Pan, draw, annotate, ask follow-ups inline. The canvas grows with you — never reset, always live.</p>
            <span className="step-tag">Inhabit</span>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section className="nx-section" id="metrics" style={{ paddingTop: "60px", paddingBottom: "60px" }}>
        <div className="metrics">
          <div className="metric"><div className="num">240<sup>+</sup></div><div className="lbl">Sources per dive</div></div>
          <div className="metric"><div className="num">12<sup>s</sup></div><div className="lbl">Avg synthesis time</div></div>
          <div className="metric"><div className="num">∞</div><div className="lbl">Canvas dimension</div></div>
          <div className="metric"><div className="num">94<sup>%</sup></div><div className="lbl">Recall confidence</div></div>
        </div>
      </section>

      {/* CTA */}
      <section className="nx-section">
        <div className="cta">
          <div className="cta-grid"></div>
          <div className="cta-content">
            <div className="section-tag" style={{ justifyContent: "center", display: "inline-flex", marginBottom: "24px" }}>// Initiate Sequence</div>
            <h2>Step into the <em>future of research.</em></h2>
            <p>Beta cohort opening for researchers, founders, and obsessive thinkers. First 500 get founder pricing for life.</p>
            <div className="cta-actions">
              <button className="deploy-btn" onClick={() => navigate("/canvas")}>Request Access</button>
              <button className="nav-btn" style={{ padding: "12px 22px" }}>Watch the Demo</button>
            </div>
          </div>
        </div>
      </section>

      <footer className="nx-footer">
        <div className="left">
          <div>// NEXUS RESEARCH CANVAS</div>
          <div className="coord">42.3601° N · 71.0589° W</div>
          <div>© 2026 — All cognitive surfaces reserved.</div>
        </div>
        <div className="right">
          <a href="#">System Status</a>
          <a href="#">Manifesto</a>
          <a href="#">Discord</a>
          <a href="#">Twitter</a>
        </div>
      </footer>
    </div>
  );
}

export function LandingPage() {
  return (
    <ThemeProvider>
      <LandingInner />
    </ThemeProvider>
  );
}
