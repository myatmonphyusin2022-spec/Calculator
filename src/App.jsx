import { useState, useEffect, useCallback } from "react";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500&display=swap";

const injectFont = () => {
  if (!document.getElementById("calc-fonts")) {
    const link = document.createElement("link");
    link.id = "calc-fonts";
    link.rel = "stylesheet";
    link.href = FONT_URL;
    document.head.appendChild(link);
  }
};

const styles = `
  @keyframes popIn {
    0%   { transform: scale(0.92); opacity: 0; }
    60%  { transform: scale(1.04); }
    100% { transform: scale(1);    opacity: 1; }
  }
  @keyframes slideUp {
    from { transform: translateY(8px); opacity: 0; }
    to   { transform: translateY(0);   opacity: 1; }
  }
  @keyframes ripple {
    0%   { transform: scale(0); opacity: 0.4; }
    100% { transform: scale(4); opacity: 0; }
  }
  @keyframes resultPop {
    0%   { transform: scale(0.95); opacity: 0.5; }
    60%  { transform: scale(1.02); }
    100% { transform: scale(1);    opacity: 1; }
  }
  .calc-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0a0a0f;
    font-family: 'DM Sans', sans-serif;
    padding: 1rem;
  }
  .calc-body {
    width: 360px;
    background: #111118;
    border-radius: 32px;
    border: 1px solid rgba(255,255,255,0.07);
    padding: 28px 24px 32px;
    box-shadow:
      0 0 0 1px rgba(255,255,255,0.04),
      0 40px 80px rgba(0,0,0,0.7),
      0 8px 32px rgba(0,0,0,0.5);
    animation: popIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
  }
  .display-area {
    min-height: 120px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: flex-end;
    padding: 8px 8px 20px;
    gap: 6px;
    overflow: hidden;
  }
  .display-expr {
    font-family: 'DM Mono', monospace;
    font-size: 15px;
    font-weight: 300;
    color: rgba(255,255,255,0.3);
    letter-spacing: 0.02em;
    min-height: 20px;
    animation: slideUp 0.2s ease both;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .display-main {
    font-family: 'DM Mono', monospace;
    font-weight: 300;
    color: #fff;
    letter-spacing: -0.02em;
    line-height: 1;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: font-size 0.15s ease;
  }
  .display-main.result-anim {
    animation: resultPop 0.25s cubic-bezier(0.34,1.56,0.64,1) both;
  }
  .divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0.08) 70%, transparent);
    margin-bottom: 20px;
    border-radius: 1px;
  }
  .btn-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }
  .btn {
    position: relative;
    overflow: hidden;
    border: none;
    cursor: pointer;
    height: 74px;
    border-radius: 18px;
    font-family: 'DM Sans', sans-serif;
    font-size: 18px;
    font-weight: 400;
    transition:
      transform 0.1s ease,
      box-shadow 0.15s ease,
      filter 0.15s ease;
    outline: none;
  }
  .btn:active {
    transform: scale(0.93);
  }
  .btn-zero {
    grid-column: span 2;
    text-align: left;
    padding-left: 28px;
    font-size: 20px;
  }
  .btn-util {
    background: #252530;
    color: rgba(255,255,255,0.7);
    box-shadow: 0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06);
  }
  .btn-util:hover {
    filter: brightness(1.2);
    box-shadow: 0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1);
  }
  .btn-num {
    background: #1c1c26;
    color: rgba(255,255,255,0.88);
    box-shadow: 0 2px 8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .btn-num:hover {
    background: #222230;
    box-shadow: 0 4px 16px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07);
  }
  .btn-op {
    background: #2a1f4a;
    color: #b89aff;
    box-shadow: 0 2px 12px rgba(100,60,200,0.2), inset 0 1px 0 rgba(180,140,255,0.1);
    border: 1px solid rgba(150,100,255,0.15);
  }
  .btn-op:hover {
    background: #321e5c;
    box-shadow: 0 4px 20px rgba(120,70,230,0.3), inset 0 1px 0 rgba(180,140,255,0.15);
  }
  .btn-eq {
    background: linear-gradient(160deg, #7c4dff 0%, #5b32e0 100%);
    color: #fff;
    font-size: 22px;
    box-shadow: 0 4px 20px rgba(100,60,220,0.45), inset 0 1px 0 rgba(255,255,255,0.18);
  }
  .btn-eq:hover {
    filter: brightness(1.12);
    box-shadow: 0 6px 28px rgba(110,70,240,0.55), inset 0 1px 0 rgba(255,255,255,0.22);
  }
  .btn-eq:active {
    transform: scale(0.92);
    box-shadow: 0 2px 10px rgba(100,60,220,0.35);
  }
  .ripple-el {
    position: absolute;
    border-radius: 50%;
    background: rgba(255,255,255,0.18);
    width: 60px;
    height: 60px;
    margin-top: -30px;
    margin-left: -30px;
    animation: ripple 0.5s linear forwards;
    pointer-events: none;
  }
  .btn-label {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }
  .btn-zero .btn-label {
    justify-content: flex-start;
    padding-left: 28px;
  }
  .status-dot {
    display: flex;
    gap: 6px;
    margin-bottom: 18px;
    padding-left: 4px;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
`;

function RippleBtn({ children, onClick, className, "aria-label": ariaLabel }) {
  const [ripples, setRipples] = useState([]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((r) => [...r, { x, y, id }]);
    setTimeout(() => setRipples((r) => r.filter((rip) => rip.id !== id)), 550);
    onClick?.();
  };

  return (
    <button
      className={`btn ${className}`}
      onClick={handleClick}
      aria-label={ariaLabel}
    >
      {ripples.map((rip) => (
        <span
          key={rip.id}
          className="ripple-el"
          style={{ top: rip.y, left: rip.x }}
        />
      ))}
      <span className="btn-label">{children}</span>
    </button>
  );
}

function getFontSize(val) {
  if (val.length > 14) return "28px";
  if (val.length > 10) return "38px";
  if (val.length > 7) return "48px";
  return "60px";
}

export default function Calculator() {
  const [input, setInput] = useState("0");
  const [expr, setExpr] = useState("");
  const [justResult, setJustResult] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  injectFont();

  const handle = useCallback(
    (btn) => {
      setInput((prev) => {
        if (btn === "AC") {
          setExpr("");
          setJustResult(false);
          return "0";
        }

        if (btn === "DEL") {
          setJustResult(false);
          if (prev.length === 1 || prev === "Error") return "0";
          return prev.slice(0, -1);
        }

        if (btn === "=") {
          try {
            const raw = prev.replace(/×/g, "*").replace(/÷/g, "/");
            // eslint-disable-next-line no-new-func
            const result = Function(`"use strict"; return (${raw})`)();
            const formatted = Number.isFinite(result)
              ? parseFloat(result.toFixed(10)).toString()
              : "Error";
            setExpr(prev + " =");
            setJustResult(true);
            setAnimKey((k) => k + 1);
            return formatted;
          } catch {
            setExpr("");
            setJustResult(false);
            return "Error";
          }
        }

        const ops = ["+", "-", "×", "÷", "*", "/"];
        const display = btn === "*" ? "×" : btn === "/" ? "÷" : btn;
        const isOp = ops.includes(display) || ops.includes(btn);
        const lastChar = prev[prev.length - 1];
        const lastIsOp = ops.includes(lastChar);

        if (isOp && lastIsOp) {
          setJustResult(false);
          return prev.slice(0, -1) + display;
        }

        if (btn === ".") {
          const parts = prev.split(/[+\-×÷*/]/);
          if (parts[parts.length - 1].includes(".")) return prev;
        }

        if (prev === "Error") {
          setExpr("");
          setJustResult(false);
          return display;
        }

        if (justResult && !isOp) {
          setExpr("");
          setJustResult(false);
          return display === "0" ? "0" : display;
        }

        setJustResult(false);
        return prev === "0" && !isOp && btn !== "." ? display : prev + display;
      });
    },
    [justResult],
  );

  useEffect(() => {
    const map = {
      0: "0",
      1: "1",
      2: "2",
      3: "3",
      4: "4",
      5: "5",
      6: "6",
      7: "7",
      8: "8",
      9: "9",
      "+": "+",
      "-": "-",
      "*": "*",
      "/": "/",
      ".": ".",
      "%": "%",
      Enter: "=",
      "=": "=",
      Backspace: "DEL",
      Escape: "AC",
    };
    const onKey = (e) => {
      if (map[e.key]) handle(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handle]);

  const buttons = [
    { label: "AC", kind: "util" },
    { label: "DEL", kind: "util" },
    { label: "%", kind: "util" },
    { label: "÷", kind: "op", val: "/" },
    { label: "7", kind: "num" },
    { label: "8", kind: "num" },
    { label: "9", kind: "num" },
    { label: "×", kind: "op", val: "*" },
    { label: "4", kind: "num" },
    { label: "5", kind: "num" },
    { label: "6", kind: "num" },
    { label: "−", kind: "op", val: "-" },
    { label: "1", kind: "num" },
    { label: "2", kind: "num" },
    { label: "3", kind: "num" },
    { label: "+", kind: "op" },
    { label: "0", kind: "num", zero: true },
    { label: ".", kind: "num" },
    { label: "=", kind: "eq" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="calc-wrap">
        <div className="calc-body">
          <div className="status-dot" aria-hidden="true">
            <div className="dot" style={{ background: "#ff5f57" }} />
            <div className="dot" style={{ background: "#febc2e" }} />
            <div className="dot" style={{ background: "#28c840" }} />
          </div>

          <div className="display-area" aria-live="polite" aria-atomic="true">
            <div className="display-expr" key={expr}>
              {expr || "\u00A0"}
            </div>
            <div
              className={`display-main${justResult ? " result-anim" : ""}`}
              key={animKey}
              style={{ fontSize: getFontSize(input) }}
            >
              {input}
            </div>
          </div>

          <div className="divider" />

          <div className="btn-grid">
            {buttons.map(({ label, kind, val, zero }) => (
              <RippleBtn
                key={label}
                className={`btn-${kind}${zero ? " btn-zero" : ""}`}
                aria-label={label}
                onClick={() => handle(val ?? label)}
              >
                {label}
              </RippleBtn>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
