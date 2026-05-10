"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

export function StreakCardBuilder() {
  const [username, setUsername] = useState("cyrus-krispin");
  const [theme, setTheme] = useState<Theme>("dark");
  const [hideBorder, setHideBorder] = useState(false);
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(subscribeToOrigin, getBrowserOrigin, getServerOrigin);

  const endpointPath = useMemo(() => {
    const params = new URLSearchParams({
      username: username.trim(),
      theme,
    });

    if (hideBorder) {
      params.set("hide_border", "true");
    }

    return `/api/leetcode/streak?${params.toString()}`;
  }, [hideBorder, theme, username]);

  const absoluteUrl = `${origin}${endpointPath}`;
  const markdown = `![LeetCode streak](${absoluteUrl || endpointPath})`;

  async function copyMarkdown() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <main className="app-shell">
      <section className="builder-surface" aria-labelledby="page-title">
        <div className="title-block">
          <p className="eyebrow">Statfolio</p>
          <h1 id="page-title">LeetCode streak card</h1>
        </div>

        <div className="builder-grid">
          <form className="control-panel" onSubmit={(event) => event.preventDefault()}>
            <label className="field">
              <span>LeetCode username</span>
              <input
                autoComplete="off"
                inputMode="text"
                maxLength={32}
                onChange={(event) => setUsername(event.target.value)}
                spellCheck={false}
                type="text"
                value={username}
              />
            </label>

            <div className="field">
              <span>Theme</span>
              <div className="segmented" aria-label="Theme">
                <button
                  aria-pressed={theme === "dark"}
                  className={theme === "dark" ? "active" : ""}
                  onClick={() => setTheme("dark")}
                  type="button"
                >
                  Dark
                </button>
                <button
                  aria-pressed={theme === "light"}
                  className={theme === "light" ? "active" : ""}
                  onClick={() => setTheme("light")}
                  type="button"
                >
                  Light
                </button>
              </div>
            </div>

            <label className="checkbox-row">
              <input
                checked={hideBorder}
                onChange={(event) => setHideBorder(event.target.checked)}
                type="checkbox"
              />
              <span>Hide border</span>
            </label>

            <div className="markdown-box">
              <div className="markdown-heading">
                <span>README Markdown</span>
                <button onClick={copyMarkdown} type="button">
                  {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <textarea readOnly rows={3} value={markdown} />
            </div>
          </form>

          <div className="preview-panel">
            <div className="preview-bar">
              <span>Live SVG</span>
              <a href={endpointPath} rel="noreferrer" target="_blank">
                <ExternalLink aria-hidden="true" />
                Open
              </a>
            </div>
            <div className="preview-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Generated LeetCode streak card"
                height="160"
                src={endpointPath}
                width="460"
              />
            </div>
            <code>{endpointPath}</code>
          </div>
        </div>
      </section>
    </main>
  );
}

function subscribeToOrigin() {
  return () => {};
}

function getBrowserOrigin() {
  return window.location.origin;
}

function getServerOrigin() {
  return "";
}
