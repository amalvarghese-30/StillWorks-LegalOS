import { useEffect, useMemo, useState } from "react";

const CATEGORIES: { key: string; label: string; emoji: string[] }[] = [
  {
    key: "smileys",
    label: "Smileys",
    emoji: [
      "😀",
      "😃",
      "😄",
      "😁",
      "😆",
      "😅",
      "🤣",
      "😂",
      "🙂",
      "🙃",
      "😉",
      "😊",
      "😇",
      "🥰",
      "😍",
      "🤩",
      "😘",
      "😗",
      "😚",
      "😙",
      "🥲",
      "😋",
      "😛",
      "😜",
      "🤪",
      "😝",
      "🤗",
      "🤭",
      "🤫",
      "🤔",
    ],
  },
  {
    key: "gestures",
    label: "Gestures",
    emoji: [
      "👍",
      "👎",
      "👏",
      "🙌",
      "🤝",
      "🙏",
      "💪",
      "🤟",
      "✌️",
      "🤞",
      "🫶",
      "👌",
      "🤙",
      "🫡",
      "👋",
      "🖐️",
      "✋",
      "👊",
      "🤛",
      "🤜",
    ],
  },
  {
    key: "hearts",
    label: "Hearts",
    emoji: [
      "❤️",
      "🧡",
      "💛",
      "💚",
      "💙",
      "💜",
      "🤎",
      "🖤",
      "🤍",
      "💖",
      "💗",
      "💓",
      "💞",
      "💕",
      "❣️",
    ],
  },
  {
    key: "objects",
    label: "Objects",
    emoji: [
      "📌",
      "📍",
      "📎",
      "🔖",
      "📁",
      "📂",
      "📄",
      "📃",
      "📑",
      "📊",
      "📈",
      "📉",
      "🧾",
      "💼",
      "📅",
      "📆",
      "🗓️",
      "🗂️",
      "📚",
      "📖",
    ],
  },
  {
    key: "symbols",
    label: "Symbols",
    emoji: [
      "✅",
      "☑️",
      "❎",
      "⚠️",
      "🚨",
      "🔔",
      "🔕",
      "🎉",
      "🚀",
      "🔥",
      "⭐",
      "🌟",
      "💫",
      "💡",
      "👀",
      "💯",
      "✨",
      "⏰",
      "⏳",
      "🔒",
      "🔓",
      "🔑",
    ],
  },
];

const REC_KEY = "sw.emoji.recent";

export function EmojiPicker({
  onPick,
  onClose,
}: {
  onPick: (e: string) => void;
  onClose?: () => void;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(CATEGORIES[0]!.key);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REC_KEY);
      if (raw) setRecent(JSON.parse(raw));
    } catch {}
  }, []);

  const list = useMemo(() => {
    if (q.trim()) {
      return CATEGORIES.flatMap((c) => c.emoji).filter((e) => e.includes(q.trim()));
    }
    return CATEGORIES.find((c) => c.key === cat)?.emoji ?? [];
  }, [q, cat]);

  const pick = (e: string) => {
    onPick(e);
    const next = [e, ...recent.filter((x) => x !== e)].slice(0, 18);
    setRecent(next);
    try {
      localStorage.setItem(REC_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="w-[300px] rounded-md border border-border bg-popover p-2 text-[12.5px] shadow-md">
      <div className="mb-2 flex items-center gap-1">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search emoji"
          className="h-7 w-full rounded-md border border-border bg-surface px-2 text-[12px] focus:border-primary focus:outline-none"
          autoFocus
        />
        {onClose && (
          <button
            onClick={onClose}
            className="h-7 shrink-0 rounded px-2 text-[11px] text-muted-foreground hover:bg-surface hover:text-foreground"
          >
            Esc
          </button>
        )}
      </div>
      {recent.length > 0 && !q && (
        <>
          <div className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Recent
          </div>
          <div className="mb-2 grid grid-cols-9 gap-0.5">
            {recent.map((e, i) => (
              <button
                key={e + i}
                onClick={() => pick(e)}
                className="flex h-7 items-center justify-center rounded hover:bg-surface"
              >
                <span className="text-[15px] leading-none">{e}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {!q && (
        <div className="mb-1 flex gap-0.5 border-b border-border pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCat(c.key)}
              className={`h-6 rounded px-2 text-[10.5px] font-medium ${cat === c.key ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <div className="grid max-h-48 grid-cols-9 gap-0.5 overflow-y-auto">
        {list.map((e, i) => (
          <button
            key={e + i}
            onClick={() => pick(e)}
            className="flex h-7 items-center justify-center rounded hover:bg-surface"
          >
            <span className="text-[15px] leading-none">{e}</span>
          </button>
        ))}
        {list.length === 0 && (
          <div className="col-span-9 py-4 text-center text-[11.5px] text-muted-foreground">
            No matches
          </div>
        )}
      </div>
    </div>
  );
}
