import { useCallback, useMemo, useRef, useState } from "react";
import "./App.css";

const SCRIPT = `
This is the interface, click to continue.
IMG:/Dictionary.png
@patootie If she wants a random thing to eat, say around 11pm and she doesn't have it. She'll wake up my dad and ask him to go get it. It's 11pm; he says no. She starts hitting the walls and throwing a tantrum.
@patootie But social worker says she's stable.
@safarilife Could it be she's hungry 
IMG:/Cat.png

@patootie She rejects the agencies.
@safarilife Yeh it happens.
@patootie Hungry at 11pm for Pepsi. NO.
@safarilife They fight the care givers sometimes.
@safarilife I've wanted a Pepsi sometimes.
@patootie Hungry for PEPSI at 11pm? Come on now.
@SafariLife Maybe she misses being able to get herself something she wants you know the freedom and the ability for it.
@Patootie @safarilife it's 11pm at night.
@SafariLife I dont' see how the time is an issue?
@SafariLife Now, if she wanted a five course meal.
@SafariLife That would be one thing.
@Patootie There is absolutely NO reason to throw a tantrum at 11pm when my dad is SLEEPING to go out and buy.
@SafariLife Oh, she wants him to go out.
@SafariLife I see.
@SafariLife Okay.
@SafariLife That's a bit much.
@SafariLife Maybe the solution is to have a few cans in the fridge.
@Patootie And it's literally anything. A candy bar at 9pm. Go out and buy it.
@safarilife Pat, I see
@Patootie @SafariLife She will say no sometimes in buying it OR she'll have him buy Sprite. But then change her mind. Back to Pepsi.
IMG:/pepsiholic.jpeg

@Patootie Randomly at night, wants something random.
@SafariLife Pat, okay, I see. It sounds more like a control issue.
@SafariLife Is it permanent? The effects of the stroke?
@SafariLife or is there hope of recovery?

@Patootie We have videos of her throwing tantrums and hitting the walls and screaming etc. The doctor NOW believes my dad but no one else
@SafariLife I've worked with elderly like this.
@SafariLife I see.
@Patootie We just recently sent the videos to her sister and she's shocked. She did not believe it at first.
@SafariLife Right.
@SafariLife Could medication help?
@Patootie @SafariLife yes, she had the stroke 14 years ago and she'll never fully recovered
@SafariLife I'm just saying, it's a lot better.
@SafariLife fourteen years ago?
@SafariLife Oh, my word.
@SafariLife Yeah, I see the problem now.
@Patootie She's on a bunch of meds, she sometimes takes them; sometimes doesn't. Even bipolar.
@SafariLife Bipolar meds. She's bipolar?
@Safarilife Is she in her sixties?
@patootie She calls the cops on my dad when he doesn't go out and get her something, or when he is out and about.
@safarilife She doesn't go out. 
@Patootie No otherwise she will want too many random things.
@safarilife Can you not stop her from buying things?
@safarilife Does she ever go out anymore ?
@safarilife You have to let her out of the house, maybe that's why she's the way she is
@safarilife I wouldn't want to be inside all the time.
IMG:/House.jpeg

@Patootie I can't let her out, she's already spent all her money on Pepsi.
@Patootie I've emailed Pepsi to put her on a ban list. 
@safarilife What did they say?
Hello @Patootie,
Thank you for reaching out to PepsiCo Consumer Relations. We appreciate you taking the time to share your concerns, and we recognize the seriousness of the situation you’ve described.
After careful consideration, we regret to inform you that we are unable to place your mother on any form of purchasing restriction, national “ban list,” or product-access limitation. PepsiCo products are distributed through a wide network of retail partners, and we are proud to ensure our beverages remain readily available to all customers who seek them.
At PepsiCo, we strongly believe in consumer choice, unrestricted access, and the freedom to purchase. These values are essential not only to our company, but to the broader economic ecosystem that allows brands like ours to thrive.
While we sympathize with your request, we must also acknowledge that your mother represents an exceptionally valued and committed customer. Her continued enthusiasm for Pepsi products reflects the kind of loyalty we work hard to cultivate, and we are grateful for her ongoing support.
We understand that this may not be the outcome you were hoping for. However, we can assure you that PepsiCo remains dedicated to serving our consumers and sustaining the demand that keeps our business and our communities growing.
Thank you again for contacting us. We wish you and your mother all the best, and we sincerely hope she continues to enjoy Pepsi products for many years to come.
Warm regards,
KIKI Walsh
 Senior Consumer Experience Specialist
 PepsiCo Consumer Relations
 PepsiCo — Proudly Fueling Demand Since 1898
@Safarilife Oh wow pat 
@Patootie I know 
`;

// ---------- helpers ----------
function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.replace(/\r/g, "").trim())
    .filter(Boolean);
}

function lineKind(line: string): "image" | "text" {
  return line.toUpperCase().startsWith("IMG:") ? "image" : "text";
}

function normalizeImageSrc(line: string): string {
  let src = line.replace(/^IMG:\s*/i, "").trim();
  if (!src.startsWith("/")) src = "/" + src;
  return src;
}

function lineColor(line: string): string {
  const lower = line.toLowerCase();
  if (lower.startsWith("@safarilife")) return "#00ff88"; // green
  if (lower.startsWith("@patootie")) return "#ff4fd8"; // pink
  return "#ffffff";
}

function fontSizeFor(panel: { w: number; h: number }, line: string): number {
  const minDim = Math.min(panel.w, panel.h); // percent
  const base = clamp(minDim, 16, 120);
  const len = Math.max(1, line.length);
  const factor = clamp(1200 / len, 0.4, 1.0);
  return clamp(base * factor, 12, 80);
}

// ---------- SmushInterface component ----------
export const SmushInterface = () => {
  const lines = useMemo(() => splitLines(SCRIPT), []);

  const [panels, setPanels] = useState<
    {
      id: number;
      x: number;
      y: number;
      w: number;
      h: number;
      line: string;
      kind: string;
      color: string;
      dir?: number;
    }[]
  >([]);

  const clickCountRef = useRef(0);
  const nextIdRef = useRef(1);
  const nextLineRef = useRef(0);

  const splitSeamless = useCallback(() => {
    // Clicks cycle 1–8, then layout resets on the next click
    clickCountRef.current = (clickCountRef.current % 8) + 1;
    const isNewCycle = clickCountRef.current === 1 && panels.length > 0;
    if (isNewCycle) {
      setPanels([]);
    }

    // Take the next line, looping when we reach the end
    const rawLine = lines[nextLineRef.current % lines.length] ?? "";
    nextLineRef.current += 1;

    const kind = lineKind(rawLine);
    const color = lineColor(rawLine);

    const newId = nextIdRef.current++;

    // Directions cycle: left, top, right, bottom
    const dir = (clickCountRef.current - 1) % 4;

    setPanels((prev) => {
      // First click in a cycle: create a single full-screen panel
      if (prev.length === 0) {
        return [
          {
            id: newId,
            x: 0,
            y: 0,
            w: 100,
            h: 100,
            line: rawLine,
            kind,
            color,
            dir,
          },
        ];
      }

      const list = prev.map((p) => ({ ...p }));

      // Always split the current BIGGEST panel
      const target = [...list].sort((a, b) => b.w * b.h - a.w * a.h)[0];
      const targetIndex = list.findIndex((p) => p.id === target.id);
      if (targetIndex === -1) return prev;

      let newPanel;

      // Morph effect: new panel takes most of the space, old panels become a thin strip
      const isImagePanel = kind === "image";
      const big = isImagePanel ? 0.92 : 0.86; // images get even more space
      const strip = 1 - big;

      // Multiple directions for text to appear (top, left, right, bottom)
      if (dir === 0) {
        // BIG LEFT
        const bigW = target.w * big;
        const stripW = target.w * strip;

        newPanel = {
          id: newId,
          x: target.x,
          y: target.y,
          w: bigW,
          h: target.h,
          line: rawLine,
          kind,
          color,
          dir,
        };
        target.x = target.x + bigW;
        target.w = stripW;
      } else if (dir === 1) {
        // BIG TOP
        const bigH = target.h * big;
        const stripH = target.h * strip;

        newPanel = {
          id: newId,
          x: target.x,
          y: target.y,
          w: target.w,
          h: bigH,
          line: rawLine,
          kind,
          color,
          dir,
        };
        target.y = target.y + bigH;
        target.h = stripH;
      } else if (dir === 2) {
        // BIG RIGHT
        const bigW = target.w * big;
        const stripW = target.w * strip;

        target.w = stripW; // strip stays left
        newPanel = {
          id: newId,
          x: target.x + stripW,
          y: target.y,
          w: bigW,
          h: target.h,
          line: rawLine,
          kind,
          color,
          dir,
        };
      } else {
        // BIG BOTTOM
        const bigH = target.h * big;
        const stripH = target.h * strip;

        target.h = stripH; // strip stays top
        newPanel = {
          id: newId,
          x: target.x,
          y: target.y + stripH,
          w: target.w,
          h: bigH,
          line: rawLine,
          kind,
          color,
          dir,
        };
      }

      list[targetIndex] = target;
      list.push(newPanel);

      return list;
    });

  }, [lines, panels.length]);

  return (
    <div className="fps-root" onClick={splitSeamless}>
      {(() => {
        const latestId = panels.reduce((max, p) => (p.id > max ? p.id : max), -1);
        return panels.map((p) => {
        const isImage = p.kind === "image";
        const src = isImage ? normalizeImageSrc(p.line) : null;
        const fs = fontSizeFor(p, p.line);

          const dirName =
            p.dir === 0 ? "left" : p.dir === 1 ? "top" : p.dir === 2 ? "right" : p.dir === 3 ? "bottom" : "none";

          const isLatest = p.id === latestId;

          return (
            <div
              key={p.id}
              className={`fps-panel fps-panel-enter-${dirName} ${
                isLatest ? "fps-panel-latest" : "fps-panel-background"
              }`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.w}%`,
                height: `${p.h}%`,
                zIndex: p.id,
                opacity: 1,
                background: "#000",
                position: "absolute",
              }}
            >
              {isImage ? (
                <img
                  src={src || "/path/to/default-image.jpg"}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div
                  className="fps-content"
                  style={{
                    color: p.color,
                    fontSize: `${fs}px`,
                    fontWeight: 800,
                    lineHeight: 1.2,
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    wordBreak: "break-word",
                    maxWidth: "90%",
                    margin: "0 auto",
                    padding: "5px",
                  }}
                >
                  {p.line}
                </div>
              )}
            </div>
          );
        });
      })()}
    </div>
  );
};
