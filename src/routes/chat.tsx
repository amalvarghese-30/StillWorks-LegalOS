import {
  Hash, Lock, Paperclip, Plus, Search, Send, Smile, Star, Bell, BellOff, Pin, Archive,
  Reply, MoreHorizontal, Edit3, Trash2, Forward, Copy, Bookmark, ChevronDown, ChevronRight,
  Users, Megaphone, Ticket, Briefcase, FileText, CheckSquare, Image as ImageIcon, File as FileIcon,
  FileSpreadsheet, FileArchive, Code2, MapPin, Mic, Video, Phone, ScreenShare,
  X, Check, CheckCheck, AlertTriangle, RotateCw, Download, ExternalLink, Info, AtSign,
  Link2, PinOff, Filter, PanelRightOpen, PanelRightClose, Loader2, ChevronLeft,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Btn, Badge } from "@/components/page";
import { EmojiPicker } from "@/components/emoji-picker";
import { UserProfileDrawer, type UserProfileRef } from "@/components/user-profile-drawer";
import { useRealtime, useTypingEmitter, useTypingIn } from "@/lib/realtime";
import { usePresenceFor } from "@/lib/presence";

/* ------------------------------------------------------------------ */
/* Data model                                                          */
/* ------------------------------------------------------------------ */

type Category = "channels" | "matters" | "tasks" | "tickets" | "departments" | "groups" | "announcements" | "dms" | "archived";

type Room = {
  id: string;
  name: string;
  icon: any;
  category: Category;
  unread: number;
  mentions?: number;
  pinned?: boolean;
  favorite?: boolean;
  muted?: boolean;
  archived?: boolean;
  members: number;
  purpose?: string;
  private?: boolean;
};

const ROOMS: Room[] = [
  { id: "general",         name: "general",              icon: Hash,      category: "channels",      unread: 0,  members: 42, purpose: "Firm-wide announcements & watercooler" },
  { id: "litigation-team", name: "litigation-team",      icon: Hash,      category: "channels",      unread: 3,  mentions: 1, favorite: true, pinned: true, members: 12, purpose: "Litigation practice group" },
  { id: "ip-practice",     name: "ip-practice",          icon: Hash,      category: "channels",      unread: 0,  members: 8,  purpose: "IP & tech" },
  { id: "corporate",       name: "corporate",            icon: Hash,      category: "channels",      unread: 0,  members: 15 },
  { id: "announcements",   name: "announcements",        icon: Megaphone, category: "announcements", unread: 1,  members: 42, purpose: "Read-only, partners post" },
  { id: "CS-2041",         name: "CS-2041 · Kaur v. Meridian", icon: Briefcase, category: "matters", unread: 2, mentions: 1, pinned: true, members: 6 },
  { id: "CS-2118",         name: "CS-2118 · Aeon Labs",  icon: Briefcase, category: "matters",       unread: 0,  members: 4 },
  { id: "CS-2087",         name: "CS-2087 · Northwind",  icon: Briefcase, category: "matters",       unread: 0,  members: 5 },
  { id: "T-8421",          name: "T-8421 · Motion revision", icon: CheckSquare, category: "tasks",   unread: 0,  members: 3 },
  { id: "TK-1408",         name: "TK-1408 · SLA breach", icon: Ticket,    category: "tickets",       unread: 1,  members: 4 },
  { id: "dep-litigation",  name: "Litigation dept.",     icon: Users,     category: "departments",   unread: 0,  members: 12 },
  { id: "dep-accounts",    name: "Accounts dept.",       icon: Users,     category: "departments",   unread: 0,  members: 4 },
  { id: "grp-hearings",    name: "Hearings war-room",    icon: Users,     category: "groups",        unread: 0,  private: true, members: 6 },
  { id: "dm-rohan",        name: "Rohan Mehta",          icon: Users,     category: "dms",           unread: 2,  members: 2 },
  { id: "dm-anika",        name: "Anika Rao",            icon: Users,     category: "dms",           unread: 0,  members: 2 },
  { id: "dm-meera",        name: "Meera Nair",           icon: Users,     category: "dms",           unread: 0,  members: 2 },
  { id: "dm-vikram",       name: "Vikram Iyer",          icon: Users,     category: "dms",           unread: 0,  members: 2 },
  { id: "archived-cs-2019",name: "CS-2019 · Closed",     icon: Briefcase, category: "archived",      unread: 0,  archived: true, members: 3 },
];

type MessageState = "sending" | "sent" | "delivered" | "read" | "failed";
type MessageKind = "text" | "image" | "pdf" | "docx" | "xlsx" | "zip" | "code" | "system" | "status" | "voice" /* [FUTURE] */ | "location" | "video" /* [FUTURE] */;

type Reaction = { emoji: string; users: string[] };
type Attachment = {
  kind: MessageKind;
  name: string;
  size?: string;
  meta?: string;
  code?: string;
  language?: string;
  href?: string;
};
type Msg = {
  id: string;
  from: string;
  time: string;
  body?: string;
  kind: MessageKind;
  state: MessageState;
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  starred?: boolean;
  forwarded?: boolean;
  reactions?: Reaction[];
  attachments?: Attachment[];
  mentions?: string[];
  replyTo?: { from: string; excerpt: string };
  threadCount?: number;
  system?: boolean;
};

const MSGS_BY_ROOM: Record<string, Msg[]> = {
  "litigation-team": [
    { id: "m1", from: "System",       time: "09:00", kind: "system", state: "read", body: "Anika Rao and 2 others joined #litigation-team" },
    { id: "m2", from: "Rohan Mehta",  time: "10:14", kind: "text",   state: "read",
      body: "Uploaded Motion v4 with all opposing-party corrections. Please review §3.2 before we send." },
    { id: "m3", from: "Rohan Mehta",  time: "10:14", kind: "pdf",    state: "read",
      attachments: [{ kind: "pdf", name: "Motion_to_Dismiss_v4.pdf", size: "412 KB", meta: "12 pages · v4" }] },
    { id: "m4", from: "Anika Rao",    time: "10:22", kind: "text",   state: "read",
      body: "Reviewed. §3.2 sub-clause (b) still cites the wrong precedent — Chandra v. State [2019] instead of [2021].",
      reactions: [{ emoji: "👀", users: ["Priya", "Rohan"] }], replyTo: { from: "Rohan Mehta", excerpt: "Motion_to_Dismiss_v4.pdf" } },
    { id: "m5", from: "Priya Sharma", time: "10:31", kind: "text",   state: "read", pinned: true,
      body: "Good catch. Let's fix that and get the client sign-off before EOD.",
      reactions: [{ emoji: "👍", users: ["Rohan", "Anika", "Meera"] }, { emoji: "🚀", users: ["Vikram"] }],
      threadCount: 4 },
    { id: "m6", from: "Rohan Mehta",  time: "10:33", kind: "text",   state: "read", body: "On it. Will push v5 by 3pm." },
    { id: "m7", from: "System",       time: "10:35", kind: "system", state: "read",
      body: "Task T-8421 status changed → In review by Priya Sharma" },
    { id: "m8", from: "Meera Nair",   time: "11:02", kind: "text",   state: "delivered",
      body: "Bundling exhibits for the 22 Jul hearing. Anyone need physical copies?",
      mentions: ["Rohan Mehta"] },
    { id: "m9", from: "Meera Nair",   time: "11:03", kind: "xlsx",   state: "delivered",
      attachments: [{ kind: "xlsx", name: "Hearing_Exhibits_Index.xlsx", size: "88 KB", meta: "38 rows" }] },
    { id: "m10", from: "Vikram Iyer", time: "11:10", kind: "code",   state: "delivered",
      body: "Here's the redline diff I ran locally:",
      attachments: [{ kind: "code", name: "diff.txt", language: "diff",
        code: `- Chandra v. State [2019]\n+ Chandra v. State [2021]\n- as per §3.2(b)\n+ as per §3.2(b) read with §3.3(a)` }] },
    { id: "m11", from: "Anika Rao",   time: "11:12", kind: "image",  state: "sent",
      attachments: [{ kind: "image", name: "clause_scan.jpg", size: "1.2 MB", meta: "3024 × 4032" }] },
    { id: "m12", from: "Sarah Thomas",time: "11:14", kind: "text",   state: "sent", edited: true,
      body: "I've asked the client's GC for a 4pm slot. Standing by.",
      reactions: [{ emoji: "🎉", users: ["Rohan"] }] },
    { id: "m13", from: "You",         time: "11:15", kind: "text",   state: "read",
      body: "Perfect — let's target that. I'll take the redline pass at 2pm." },
    { id: "m14", from: "You",         time: "11:16", kind: "text",   state: "sending",
      body: "@Rohan Mehta please make sure §4.4 references are updated too.", mentions: ["Rohan Mehta"] },
    { id: "m15", from: "You",         time: "11:16", kind: "text",   state: "failed",
      body: "One last thing on citations —" },
  ],
};

const DEFAULT_MSGS: Msg[] = [
  { id: "d1", from: "System", time: "10:00", kind: "system", state: "read", body: "This is the start of your conversation." },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ChatPage() {
  const [activeId, setActiveId] = useState<string>("litigation-team");
  const [tab, setTab] = useState<"conversation" | "thread" | "shared" | "pinned" | "members" | "info">("conversation");
  const [rightOpen, setRightOpen] = useState(true);
  const [rooms, setRooms] = useState(ROOMS);
  const [openCats, setOpenCats] = useState<Record<Category, boolean>>({
    channels: true, matters: true, tasks: true, tickets: true, departments: false,
    announcements: false, groups: false, dms: true, archived: false,
  });
  const [query, setQuery] = useState("");
  const [profileFor, setProfileFor] = useState<UserProfileRef | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "room">("list");

  const active = rooms.find((r) => r.id === activeId) ?? rooms[0]!;

  const openDrawer = (name: string) => {
    setProfileFor({ id: "u-" + name.split(" ")[0]!.toLowerCase(), name, role: "Team member" });
  };

  const filteredRooms = useMemo(() => {
    if (!query.trim()) return rooms;
    return rooms.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));
  }, [rooms, query]);

  const toggleFav = (id: string) => setRooms((r) => r.map((x) => x.id === id ? { ...x, favorite: !x.favorite } : x));
  const toggleMute = (id: string) => setRooms((r) => r.map((x) => x.id === id ? { ...x, muted: !x.muted } : x));

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden md:grid-cols-12" data-mobile-view={mobileView}>
      <div className={`${mobileView === "list" ? "flex" : "hidden"} col-span-1 min-h-0 flex-col md:col-span-2 md:flex`}>
        <ChannelList
          rooms={filteredRooms}
          activeId={activeId}
          onSelect={(id) => { setActiveId(id); setTab("conversation"); setMobileView("room"); }}
          openCats={openCats}
          setOpenCats={setOpenCats}
          query={query}
          setQuery={setQuery}
        />
      </div>
      <div className={`${mobileView === "room" ? "flex" : "hidden"} col-span-1 min-h-0 flex-col md:flex ${rightOpen ? "md:col-span-7" : "md:col-span-10"}`}>
        <Conversation
          room={active}
          tab={tab}
          setTab={setTab}
          rightOpen={rightOpen}
          onToggleRight={() => setRightOpen((v) => !v)}
          onFav={() => toggleFav(active.id)}
          onMute={() => toggleMute(active.id)}
          onOpenProfile={openDrawer}
          onMobileBack={() => setMobileView("list")}
        />
      </div>
      {rightOpen && (
        <div className="col-span-3 hidden min-h-0 flex-col md:flex">
          <ContextPane
            room={active}
            tab={tab}
            setTab={setTab}
            onOpenProfile={openDrawer}
          />
        </div>
      )}
      {profileFor && <UserProfileDrawer user={profileFor} onClose={() => setProfileFor(null)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Left column — channel list                                          */
/* ------------------------------------------------------------------ */

const CAT_LABEL: Record<Category, string> = {
  channels: "Channels",
  matters: "Matter rooms",
  tasks: "Task rooms",
  tickets: "Ticket rooms",
  departments: "Departments",
  announcements: "Announcements",
  groups: "Private groups",
  dms: "Direct messages",
  archived: "Archived",
};
const CAT_ORDER: Category[] = ["announcements", "channels", "matters", "tasks", "tickets", "departments", "groups", "dms", "archived"];

function ChannelList({
  rooms, activeId, onSelect, openCats, setOpenCats, query, setQuery,
}: {
  rooms: Room[];
  activeId: string;
  onSelect: (id: string) => void;
  openCats: Record<Category, boolean>;
  setOpenCats: React.Dispatch<React.SetStateAction<Record<Category, boolean>>>;
  query: string;
  setQuery: (s: string) => void;
}) {
  const pinned = rooms.filter((r) => r.pinned && !r.archived);
  const favorites = rooms.filter((r) => r.favorite && !r.pinned && !r.archived);
  const unread = rooms.filter((r) => r.unread > 0 && !r.archived);

  const totalUnread = rooms.reduce((n, r) => n + r.unread, 0);

  return (
    <aside className="col-span-2 flex min-h-0 flex-col border-r border-border bg-surface-2/40">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <div className="text-[13px] font-semibold">Workspace</div>
        {totalUnread > 0 && (
          <span className="rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">{totalUnread}</span>
        )}
        <Btn variant="ghost" size="sm" className="ml-auto" title="New conversation"><Plus className="h-3.5 w-3.5" /></Btn>
      </div>
      <div className="border-b border-border p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            className="h-7 w-full rounded-md border border-border bg-surface pl-6 pr-2 text-[12px] focus:border-primary focus:outline-none"
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2 text-[12.5px]">
        {pinned.length > 0 && (
          <Section title="Pinned" icon={Pin}>
            {pinned.map((r) => <RoomRow key={r.id} room={r} active={r.id === activeId} onSelect={onSelect} />)}
          </Section>
        )}
        {favorites.length > 0 && (
          <Section title="Favorites" icon={Star}>
            {favorites.map((r) => <RoomRow key={r.id} room={r} active={r.id === activeId} onSelect={onSelect} />)}
          </Section>
        )}
        {unread.length > 0 && (
          <Section title={`Unread · ${unread.length}`}>
            {unread.map((r) => <RoomRow key={r.id} room={r} active={r.id === activeId} onSelect={onSelect} />)}
          </Section>
        )}
        {CAT_ORDER.map((cat) => {
          const list = rooms.filter((r) => r.category === cat && !r.archived || (cat === "archived" && r.archived));
          if (list.length === 0) return null;
          return (
            <CollapsibleSection
              key={cat}
              title={CAT_LABEL[cat]}
              open={openCats[cat]}
              onToggle={() => setOpenCats((s) => ({ ...s, [cat]: !s[cat] }))}
            >
              {list.map((r) => <RoomRow key={r.id} room={r} active={r.id === activeId} onSelect={onSelect} />)}
            </CollapsibleSection>
          );
        })}
      </div>
    </aside>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon?: any; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex items-center gap-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
        {Icon && <Icon className="h-3 w-3" />}
        {title}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function CollapsibleSection({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <button onClick={onToggle} className="flex w-full items-center gap-1 px-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground hover:text-foreground">
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        {title}
      </button>
      {open && <div className="mt-1 space-y-0.5">{children}</div>}
    </div>
  );
}

function RoomRow({ room, active, onSelect }: { room: Room; active: boolean; onSelect: (id: string) => void }) {
  const Icon = room.icon;
  const isDM = room.category === "dms";
  return (
    <div
      onClick={() => onSelect(room.id)}
      className={`group flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 ${active ? "bg-primary/15 text-foreground" : "hover:bg-surface"} ${room.muted ? "opacity-60" : ""}`}
    >
      {isDM ? (
        <span className="relative">
          <Avatar name={room.name} size={18} />
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-success ring-2 ring-sidebar" />
        </span>
      ) : (
        <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      )}
      <span className={`truncate ${room.unread > 0 && !active ? "font-semibold text-foreground" : ""}`}>{room.name}</span>
      {room.muted && <BellOff className="h-3 w-3 text-muted-foreground" />}
      {room.mentions ? (
        <span className="ml-auto rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white">@{room.mentions}</span>
      ) : room.unread > 0 ? (
        <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">{room.unread}</span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Middle column — conversation                                        */
/* ------------------------------------------------------------------ */

function Conversation({
  room, tab, setTab, rightOpen, onToggleRight, onFav, onMute, onOpenProfile, onMobileBack,
}: {
  room: Room;
  tab: string;
  setTab: (t: any) => void;
  rightOpen: boolean;
  onToggleRight: () => void;
  onFav: () => void;
  onMute: () => void;
  onOpenProfile: (name: string) => void;
  onMobileBack?: () => void;
}) {
  const messages = MSGS_BY_ROOM[room.id] ?? DEFAULT_MSGS;
  const [live, setLive] = useState<Msg[]>(messages);
  const [replyingTo, setReplyingTo] = useState<Msg | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [text, setText] = useState("");
  const emit = useTypingEmitter(room.id, "You");
  const typers = useTypingIn(room.id).filter((t) => t.id !== "me");
  const { state: socketState } = useRealtime();
  const listRef = useRef<HTMLDivElement>(null);
  const [showJump, setShowJump] = useState(false);

  useEffect(() => { setLive(messages); }, [room.id, messages]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [room.id, live.length]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => {
      const bottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      setShowJump(bottom > 400);
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const send = () => {
    const value = text.trim();
    if (!value) return;
    const now = new Date();
    const msg: Msg = {
      id: "m" + Math.random().toString(36).slice(2, 8),
      from: "You",
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      kind: "text",
      state: socketState === "connected" ? "sending" : "failed",
      body: value,
      replyTo: replyingTo ? { from: replyingTo.from, excerpt: (replyingTo.body ?? "attachment").slice(0, 80) } : undefined,
    };
    setLive((prev) => [...prev, msg]);
    setText("");
    setReplyingTo(null);
    emit(false);
    // simulate transitions
    if (socketState === "connected") {
      setTimeout(() => setLive((prev) => prev.map((m) => m.id === msg.id ? { ...m, state: "sent" } : m)), 400);
      setTimeout(() => setLive((prev) => prev.map((m) => m.id === msg.id ? { ...m, state: "delivered" } : m)), 900);
      setTimeout(() => setLive((prev) => prev.map((m) => m.id === msg.id ? { ...m, state: "read" } : m)), 2200);
    }
  };

  const react = (msgId: string, emoji: string) => {
    setLive((prev) => prev.map((m) => {
      if (m.id !== msgId) return m;
      const list = m.reactions ?? [];
      const existing = list.find((r) => r.emoji === emoji);
      if (existing) {
        if (existing.users.includes("You")) {
          const users = existing.users.filter((u) => u !== "You");
          return { ...m, reactions: users.length ? list.map((r) => r.emoji === emoji ? { ...r, users } : r) : list.filter((r) => r.emoji !== emoji) };
        }
        return { ...m, reactions: list.map((r) => r.emoji === emoji ? { ...r, users: [...r.users, "You"] } : r) };
      }
      return { ...m, reactions: [...list, { emoji, users: ["You"] }] };
    }));
  };

  const togglePin = (id: string) => setLive((prev) => prev.map((m) => m.id === id ? { ...m, pinned: !m.pinned } : m));
  const toggleStar = (id: string) => setLive((prev) => prev.map((m) => m.id === id ? { ...m, starred: !m.starred } : m));
  const deleteForEveryone = (id: string) => setLive((prev) => prev.map((m) => m.id === id ? { ...m, deleted: true, body: undefined, attachments: undefined } : m));
  const retry = (id: string) => {
    setLive((prev) => prev.map((m) => m.id === id ? { ...m, state: "sending" } : m));
    setTimeout(() => setLive((prev) => prev.map((m) => m.id === id ? { ...m, state: "sent" } : m)), 500);
  };

  const RoomIcon = room.icon;

  return (
    <section className="flex min-h-0 w-full flex-col">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 md:gap-3 md:px-4">
        {onMobileBack && (
          <button
            onClick={onMobileBack}
            className="-ml-1 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground md:hidden"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <RoomIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="truncate text-[14px] font-semibold">{room.name}</div>
        {room.private && <Lock className="h-3 w-3 shrink-0 text-muted-foreground" />}
        <span className="hidden truncate text-[12px] text-muted-foreground md:inline">· {room.members} members{room.purpose ? ` · ${room.purpose}` : ""}</span>
        <div className="ml-auto flex items-center gap-1">
          {/* [FUTURE] Voice/Video/Screen share buttons
          <Btn variant="ghost" size="sm" title="Voice call (coming soon)"><Phone className="h-3.5 w-3.5" /></Btn>
          <Btn variant="ghost" size="sm" title="Video call (coming soon)"><Video className="h-3.5 w-3.5" /></Btn>
          <Btn variant="ghost" size="sm" title="Screen share (coming soon)"><ScreenShare className="h-3.5 w-3.5" /></Btn>
          */}
          <span className="mx-1 h-4 w-px bg-border" />
          <Btn variant="ghost" size="sm" onClick={onFav} title={room.favorite ? "Unfavorite" : "Favorite"}>
            <Star className={`h-3.5 w-3.5 ${room.favorite ? "fill-warning text-warning" : ""}`} />
          </Btn>
          <Btn variant="ghost" size="sm" onClick={onMute} title={room.muted ? "Unmute" : "Mute"}>
            {room.muted ? <BellOff className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
          </Btn>
          <Btn variant="ghost" size="sm" title="Search in conversation"><Search className="h-3.5 w-3.5" /></Btn>
          <Btn variant="ghost" size="sm" onClick={onToggleRight} title={rightOpen ? "Hide details" : "Show details"}>
            {rightOpen ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
          </Btn>
        </div>
      </header>

      <div ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-2">
        <LoadOlder />
        <DateDivider label="Yesterday" />
        <UnreadDivider />
        <DateDivider label="Today" />
        {live.map((m, i) => (
          <Message
            key={m.id}
            msg={m}
            prev={live[i - 1] ?? null}
            onReply={() => setReplyingTo(m)}
            onReact={(e) => react(m.id, e)}
            onPin={() => togglePin(m.id)}
            onStar={() => toggleStar(m.id)}
            onDeleteAll={() => deleteForEveryone(m.id)}
            onRetry={() => retry(m.id)}
            onOpenProfile={onOpenProfile}
          />
        ))}
        <TypingRow typers={typers.map((t) => t.name)} />

        {showJump && (
          <button
            onClick={() => {
              const el = listRef.current;
              if (el) el.scrollTop = el.scrollHeight;
            }}
            className="sticky bottom-2 ml-auto mr-2 flex h-7 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 text-[11.5px] font-medium shadow-md hover:bg-accent"
          >
            <ChevronDown className="h-3 w-3" /> Jump to latest
          </button>
        )}
      </div>

      <Composer
        room={room}
        text={text}
        setText={(v) => { setText(v); emit(v.length > 0); }}
        onSend={send}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        showEmoji={showEmoji}
        setShowEmoji={setShowEmoji}
      />
    </section>
  );
}

function LoadOlder() {
  return (
    <div className="flex items-center justify-center py-2 text-[11px] text-muted-foreground">
      <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> Loading older messages…
    </div>
  );
}

function DateDivider({ label }: { label: string }) {
  return (
    <div className="my-3 flex items-center gap-2 text-[11px] text-muted-foreground">
      <div className="h-px flex-1 bg-border" /> {label} <div className="h-px flex-1 bg-border" />
    </div>
  );
}
function UnreadDivider() {
  return (
    <div className="my-3 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-destructive">
      <div className="h-px flex-1 bg-destructive/40" /> New <div className="h-px flex-1 bg-destructive/40" />
    </div>
  );
}

function TypingRow({ typers }: { typers: string[] }) {
  if (typers.length === 0) return null;
  const label =
    typers.length === 1 ? `${typers[0]} is typing…`
    : typers.length === 2 ? `${typers[0]} and ${typers[1]} are typing…`
    : `${typers[0]} and ${typers.length - 1} others are typing…`;
  return (
    <div className="sticky bottom-0 mt-2 flex items-center gap-2 py-1 text-[11.5px] italic text-muted-foreground">
      <span className="inline-flex items-center gap-0.5">
        <Dot delay={0} /><Dot delay={0.15} /><Dot delay={0.3} />
      </span>
      {label}
    </div>
  );
}
function Dot({ delay }: { delay: number }) {
  return <span className="inline-block h-1 w-1 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${delay}s` }} />;
}

/* ------------------------------------------------------------------ */
/* Message                                                             */
/* ------------------------------------------------------------------ */

function Message({
  msg, prev, onReply, onReact, onPin, onStar, onDeleteAll, onRetry, onOpenProfile,
}: {
  msg: Msg;
  prev: Msg | null;
  onReply: () => void;
  onReact: (e: string) => void;
  onPin: () => void;
  onStar: () => void;
  onDeleteAll: () => void;
  onRetry: () => void;
  onOpenProfile: (name: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showQuick, setShowQuick] = useState(false);

  if (msg.system) {
    return (
      <div className="my-1.5 text-center text-[11.5px] italic text-muted-foreground">
        <Info className="mr-1 inline h-3 w-3" /> {msg.body} · {msg.time}
      </div>
    );
  }

  const same = prev && prev.from === msg.from && !prev.system;

  return (
    <article
      onMouseEnter={() => setShowQuick(true)}
      onMouseLeave={() => { setShowQuick(false); setMenuOpen(false); }}
      className={`group relative -mx-2 flex gap-2.5 rounded-md px-2 py-1 hover:bg-surface ${msg.pinned ? "border-l-2 border-warning/50 bg-warning/5" : ""} ${msg.state === "failed" ? "bg-destructive/5" : ""}`}
    >
      <div className="w-8 shrink-0">
        {!same && (
          <button onClick={() => onOpenProfile(msg.from)} title={`Open ${msg.from}'s profile`}>
            <Avatar name={msg.from} size={32} />
          </button>
        )}

      </div>
      <div className="min-w-0 flex-1">
        {!same && (
          <div className="flex items-baseline gap-2">
            <button onClick={() => onOpenProfile(msg.from)} className="text-[13px] font-semibold hover:underline">{msg.from}</button>
            <span className="font-mono text-[11px] text-muted-foreground">{msg.time}</span>
            {msg.pinned && <Badge tone="warning">Pinned</Badge>}
            {msg.starred && <Badge tone="warning"><Star className="mr-0.5 h-2.5 w-2.5 fill-current" /> Starred</Badge>}
            {msg.forwarded && <Badge tone="info"><Forward className="mr-0.5 h-2.5 w-2.5" /> Forwarded</Badge>}
            {msg.edited && <span className="text-[10.5px] text-muted-foreground">(edited)</span>}
          </div>
        )}

        {msg.replyTo && (
          <div className="mb-1 flex items-start gap-2 border-l-2 border-primary/40 bg-surface/60 px-2 py-1 text-[11.5px] text-muted-foreground">
            <Reply className="mt-0.5 h-3 w-3" />
            <span><span className="font-medium text-foreground">{msg.replyTo.from}</span> · {msg.replyTo.excerpt}</span>
          </div>
        )}

        {msg.deleted ? (
          <div className="italic text-[12.5px] text-muted-foreground">This message was deleted.</div>
        ) : (
          <>
            {msg.body && (
              <div className="whitespace-pre-wrap text-[13.5px] leading-relaxed">
                {renderBody(msg.body, msg.mentions)}
              </div>
            )}
            {msg.attachments && (
              <div className="mt-1.5 flex flex-wrap gap-2">
                {msg.attachments.map((a, i) => <AttachmentCard key={i} a={a} />)}
              </div>
            )}
          </>
        )}

        {msg.reactions && msg.reactions.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {msg.reactions.map((r) => (
              <button
                key={r.emoji}
                onClick={() => onReact(r.emoji)}
                title={r.users.join(", ")}
                className={`inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-[11px] ${r.users.includes("You") ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-surface"}`}
              >
                <span>{r.emoji}</span>
                <span className="font-mono tabular-nums">{r.users.length}</span>
              </button>
            ))}
            <button onClick={() => onReact("👍")} className="inline-flex h-5 items-center rounded-full border border-border bg-surface px-1.5 text-[11px] text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100">
              <Smile className="h-3 w-3" />
            </button>
          </div>
        )}

        {msg.threadCount && msg.threadCount > 0 && (
          <button className="mt-1.5 inline-flex h-6 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[11.5px] font-medium text-primary hover:bg-accent">
            <Reply className="h-3 w-3" />
            {msg.threadCount} replies
            <span className="text-muted-foreground">· last 4m ago</span>
          </button>
        )}

        <MessageState state={msg.state} onRetry={onRetry} />
      </div>

      {showQuick && !msg.deleted && (
        <div className="absolute -top-3 right-2 flex h-7 items-center rounded-md border border-border bg-popover px-1 shadow-md">
          {["👍","❤️","🎉","👀","🚀"].map((e) => (
            <button key={e} onClick={() => onReact(e)} className="rounded p-1 text-[13px] hover:bg-surface" title={`React ${e}`}>{e}</button>
          ))}
          <span className="mx-0.5 h-4 w-px bg-border" />
          <button onClick={onReply} className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground" title="Reply"><Reply className="h-3.5 w-3.5" /></button>
          <button onClick={onPin} className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground" title={msg.pinned ? "Unpin" : "Pin"}>
            {msg.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
          </button>
          <button onClick={onStar} className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground" title={msg.starred ? "Unstar" : "Star"}>
            <Star className={`h-3.5 w-3.5 ${msg.starred ? "fill-warning text-warning" : ""}`} />
          </button>
          <button onClick={() => setMenuOpen((v) => !v)} className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground" title="More"><MoreHorizontal className="h-3.5 w-3.5" /></button>
          {menuOpen && (
            <div className="absolute right-0 top-8 z-10 w-52 rounded-md border border-border bg-popover py-1 shadow-md">
              {[
                { icon: Reply,     label: "Reply in thread" },
                { icon: Forward,   label: "Forward" },
                { icon: Copy,      label: "Copy text" },
                { icon: Bookmark,  label: "Bookmark" },
                { icon: Edit3,     label: "Edit" },
                { icon: Link2,     label: "Copy link to message" },
                { icon: ExternalLink, label: "Jump to original" },
              ].map((a) => (
                <button key={a.label} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12px] hover:bg-surface">
                  <a.icon className="h-3.5 w-3.5 text-muted-foreground" /> {a.label}
                </button>
              ))}
              <div className="my-1 border-t border-border" />
              <button className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12px] text-muted-foreground hover:bg-surface">
                <Trash2 className="h-3.5 w-3.5" /> Delete for me
              </button>
              <button onClick={onDeleteAll} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12px] text-destructive hover:bg-destructive/10">
                <Trash2 className="h-3.5 w-3.5" /> Delete for everyone
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function renderBody(text: string, mentions?: string[]) {
  if (!mentions || mentions.length === 0) return text;
  // Highlight @Mentions
  const parts: (string | React.ReactNode)[] = [];
  let rest = text;
  mentions.forEach((m) => {
    const tag = "@" + m;
    const idx = rest.indexOf(tag);
    if (idx === -1) return;
    parts.push(rest.slice(0, idx));
    parts.push(
      <span key={tag + Math.random()} className="rounded bg-primary/15 px-1 font-medium text-primary">{tag}</span>
    );
    rest = rest.slice(idx + tag.length);
  });
  parts.push(rest);
  return <>{parts}</>;
}

function MessageState({ state, onRetry }: { state: MessageState; onRetry: () => void }) {
  if (state === "read") return null;
  const map: Record<MessageState, React.ReactNode> = {
    sending:   <span className="inline-flex items-center gap-1 text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Sending</span>,
    sent:      <span className="inline-flex items-center gap-1 text-muted-foreground"><Check className="h-3 w-3" /> Sent</span>,
    delivered: <span className="inline-flex items-center gap-1 text-muted-foreground"><CheckCheck className="h-3 w-3" /> Delivered</span>,
    read:      <span className="inline-flex items-center gap-1 text-primary"><CheckCheck className="h-3 w-3" /> Read</span>,
    failed:    <span className="inline-flex items-center gap-1 text-destructive"><AlertTriangle className="h-3 w-3" /> Failed
      <button onClick={onRetry} className="ml-1 rounded border border-destructive/40 px-1 text-[10px] font-semibold text-destructive hover:bg-destructive/10">Retry</button>
    </span>,
  };
  return <div className="mt-0.5 text-[10.5px]">{map[state]}</div>;
}

/* ------------------------------------------------------------------ */
/* Attachments                                                         */
/* ------------------------------------------------------------------ */

function AttachmentCard({ a }: { a: Attachment }) {
  const iconMap: Record<MessageKind, any> = {
    image: ImageIcon, pdf: FileText, docx: FileText, xlsx: FileSpreadsheet, zip: FileArchive,
    code: Code2, voice: Mic, location: MapPin, video: Video, text: FileIcon, system: Info, status: Info,
  };
  const tone: Record<string, string> = {
    pdf: "text-destructive", docx: "text-info", xlsx: "text-success", zip: "text-warning", image: "text-chart-2", code: "text-chart-3",
  };
  const Icon = iconMap[a.kind] ?? FileIcon;

  if (a.kind === "image") {
    return (
      <div className="max-w-[260px] rounded-md border border-border bg-surface p-1">
        <div className="flex h-32 items-center justify-center rounded bg-muted/30 text-muted-foreground">
          <ImageIcon className="h-6 w-6" />
        </div>
        <div className="flex items-center justify-between px-1 pt-1">
          <span className="truncate text-[11.5px] text-muted-foreground">{a.name}{a.size ? ` · ${a.size}` : ""}</span>
          <Btn variant="ghost" size="sm"><Download className="h-3 w-3" /></Btn>
        </div>
      </div>
    );
  }

  if (a.kind === "code") {
    return (
      <div className="w-full max-w-[520px] overflow-hidden rounded-md border border-border bg-surface font-mono text-[11.5px]">
        <div className="flex items-center justify-between border-b border-border bg-surface-2 px-2 py-1">
          <span className="text-muted-foreground">{a.name} · {a.language ?? "text"}</span>
          <div className="flex gap-1">
            <Btn variant="ghost" size="sm"><Copy className="h-3 w-3" /></Btn>
            <Btn variant="ghost" size="sm"><Download className="h-3 w-3" /></Btn>
          </div>
        </div>
        <pre className="max-h-40 overflow-auto whitespace-pre-wrap px-3 py-2 text-foreground">{a.code}</pre>
      </div>
    );
  }

  return (
    <div className="flex max-w-[320px] items-center gap-2.5 rounded-md border border-border bg-surface px-2.5 py-2">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded border border-border bg-background ${tone[a.kind] ?? "text-muted-foreground"}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12.5px] font-medium">{a.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">
          {a.size ?? ""}{a.meta ? ` · ${a.meta}` : ""}
        </div>
      </div>
      <Btn variant="ghost" size="sm" title="Preview"><ExternalLink className="h-3 w-3" /></Btn>
      <Btn variant="ghost" size="sm" title="Download"><Download className="h-3 w-3" /></Btn>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Composer                                                            */
/* ------------------------------------------------------------------ */

function Composer({
  room, text, setText, onSend, replyingTo, onCancelReply, showEmoji, setShowEmoji,
}: {
  room: Room;
  text: string;
  setText: (s: string) => void;
  onSend: () => void;
  replyingTo: Msg | null;
  onCancelReply: () => void;
  showEmoji: boolean;
  setShowEmoji: (b: boolean) => void;
}) {
  const [drag, setDrag] = useState(false);
  const [queue, setQueue] = useState<{ name: string; size: string; pct: number; state: "uploading" | "done" | "failed" }[]>([]);
  const { state } = useRealtime();

  const addFakeFile = () => {
    const name = ["Contract_draft.docx","Exhibits.zip","Screenshot.png","Ledger.xlsx"][Math.floor(Math.random() * 4)]!;
    const size = ["82 KB","1.2 MB","640 KB","2.4 MB"][Math.floor(Math.random() * 4)]!;
    const id = Math.random();
    setQueue((q) => [...q, { name, size, pct: 0, state: "uploading" }]);
    let pct = 0;
    const it = setInterval(() => {
      pct += 20;
      setQueue((q) => q.map((f) => f.name === name ? { ...f, pct: Math.min(100, pct) } : f));
      if (pct >= 100) {
        clearInterval(it);
        setQueue((q) => q.map((f) => f.name === name ? { ...f, state: "done" } : f));
      }
    }, 220);
    void id;
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); addFakeFile(); }}
      className="relative border-t border-border p-3"
    >
      {drag && (
        <div className="absolute inset-2 z-10 flex flex-col items-center justify-center rounded-md border-2 border-dashed border-primary/60 bg-primary/5 text-[12.5px] font-semibold text-primary">
          <Upload className="mb-1 h-5 w-5" />
          Drop files to attach
        </div>
      )}

      {queue.length > 0 && (
        <div className="mb-2 space-y-1">
          {queue.map((f) => (
            <div key={f.name} className="flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1.5 text-[11.5px]">
              <FileIcon className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="truncate">{f.name} · {f.size}</span>
              <div className="ml-auto flex items-center gap-2">
                {f.state === "uploading" ? (
                  <>
                    <div className="h-1 w-24 overflow-hidden rounded bg-border">
                      <div className="h-full bg-primary transition-all" style={{ width: `${f.pct}%` }} />
                    </div>
                    <span className="w-8 font-mono tabular-nums text-muted-foreground">{f.pct}%</span>
                    <button onClick={() => setQueue((q) => q.filter((x) => x.name !== f.name))} className="rounded p-0.5 hover:bg-accent"><X className="h-3 w-3" /></button>
                  </>
                ) : f.state === "done" ? (
                  <span className="inline-flex items-center gap-1 text-success"><Check className="h-3 w-3" /> Ready</span>
                ) : (
                  <>
                    <span className="text-destructive">Failed</span>
                    <button className="rounded border border-border px-1.5 py-0.5 text-[10.5px]">Retry</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {replyingTo && (
        <div className="mb-2 flex items-start gap-2 rounded-md border-l-2 border-primary bg-surface px-2 py-1.5 text-[11.5px]">
          <Reply className="mt-0.5 h-3 w-3 text-primary" />
          <div className="min-w-0 flex-1">
            <div className="text-muted-foreground">Replying to <span className="font-medium text-foreground">{replyingTo.from}</span></div>
            <div className="truncate">{replyingTo.body ?? "(attachment)"}</div>
          </div>
          <button onClick={onCancelReply} className="rounded p-0.5 text-muted-foreground hover:bg-accent"><X className="h-3 w-3" /></button>
        </div>
      )}

      <div className="rounded-md border border-border bg-surface focus-within:border-primary">
        <div className="flex items-center gap-1.5 border-b border-border px-2 py-1 text-[11px] text-muted-foreground">
          <button className="rounded px-1 hover:bg-accent hover:text-foreground" title="Bold">B</button>
          <button className="rounded px-1 italic hover:bg-accent hover:text-foreground" title="Italic">I</button>
          <button className="rounded px-1 underline hover:bg-accent hover:text-foreground" title="Underline">U</button>
          <span className="mx-1 h-3 w-px bg-border" />
          <button className="rounded px-1 hover:bg-accent hover:text-foreground" title="Link">Link</button>
          <button className="rounded px-1 hover:bg-accent hover:text-foreground" title="Code">Code</button>
          <button className="rounded px-1 hover:bg-accent hover:text-foreground" title="Quote">Quote</button>
          <span className="ml-auto text-[10.5px]">
            Shift+Enter for newline · <span className="font-mono">Enter</span> to send
          </span>
        </div>
        <div className="relative flex items-end gap-1 p-2">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); }
            }}
            placeholder={`Message ${room.name}`}
            className="flex-1 resize-none bg-transparent text-[13.5px] placeholder:text-muted-foreground focus:outline-none"
          />
          <Btn variant="ghost" size="sm" onClick={addFakeFile} title="Attach"><Paperclip className="h-3.5 w-3.5" /></Btn>
          <Btn variant="ghost" size="sm" title="Mention"><AtSign className="h-3.5 w-3.5" /></Btn>
          <Btn variant="ghost" size="sm" onClick={() => setShowEmoji(!showEmoji)} title="Emoji"><Smile className="h-3.5 w-3.5" /></Btn>
          {/* [FUTURE] Voice message button
          <Btn variant="ghost" size="sm" title="Voice (coming soon)"><Mic className="h-3.5 w-3.5" /></Btn>
          */}
          <Btn variant="primary" size="sm" onClick={onSend} disabled={!text.trim()}><Send className="h-3.5 w-3.5" /></Btn>

          {showEmoji && (
            <div className="absolute bottom-12 right-2 z-20">
              <EmojiPicker onPick={(e) => { setText(text + e); setShowEmoji(false); }} onClose={() => setShowEmoji(false)} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between text-[10.5px] text-muted-foreground">
        <span>
          {state === "connected" ? "Connected · messages send instantly"
            : state === "offline" ? "Offline · messages will queue"
            : state === "reconnecting" ? "Reconnecting — hold on"
            : state === "connecting" ? "Connecting…"
            : "Disconnected"}
        </span>
        <span>{room.members} members · Encrypted in transit</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Right column — context pane (Thread / Shared / Pinned / Members)    */
/* ------------------------------------------------------------------ */

function ContextPane({
  room, tab, setTab, onOpenProfile,
}: {
  room: Room;
  tab: string;
  setTab: (t: any) => void;
  onOpenProfile: (name: string) => void;
}) {
  const p = usePresenceFor(room.id);
  return (
    <aside className="col-span-3 flex min-h-0 flex-col border-l border-border bg-surface-2/40">
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border px-2">
        {[
          { k: "thread",  l: "Thread" },
          { k: "shared",  l: "Files" },
          { k: "pinned",  l: "Pinned" },
          { k: "members", l: "Members" },
          { k: "info",    l: "About" },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`h-7 rounded px-2 text-[11.5px] font-medium ${tab === t.k ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t.l}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 text-[12.5px]">
        {tab === "thread"  && <ThreadPane onOpenProfile={onOpenProfile} />}
        {tab === "shared"  && <SharedPane />}
        {tab === "pinned"  && <PinnedPane />}
        {tab === "members" && <MembersPane members={room.members} viewers={p.viewers} onOpenProfile={onOpenProfile} />}
        {tab === "info"    && <AboutPane room={room} />}
      </div>
    </aside>
  );
}

function ThreadPane({ onOpenProfile }: { onOpenProfile: (n: string) => void }) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        <span>Thread · 4 replies</span>
        <span className="normal-case text-[11px] text-primary">2 unread</span>
      </div>
      <div className="rounded-md border border-border bg-background p-3">
        <div className="flex items-center gap-2">
          <button onClick={() => onOpenProfile("Priya Sharma")}><Avatar name="Priya Sharma" size={22} /></button>
          <span className="font-semibold">Priya Sharma</span>
          <span className="ml-auto font-mono text-[11px] text-muted-foreground">10:31</span>
        </div>
        <p className="mt-2 leading-relaxed">Let's fix that and get the client sign-off before EOD.</p>
      </div>
      <div className="mt-3 space-y-2">
        <ThreadReply name="Rohan Mehta"  time="10:33" body="On it." onOpenProfile={onOpenProfile} />
        <ThreadReply name="Anika Rao"    time="10:40" body="I've flagged the two clauses inline in the doc." onOpenProfile={onOpenProfile} />
        <ThreadReply name="Sarah Thomas" time="10:44" body="Client's GC agreed to 4pm slot." onOpenProfile={onOpenProfile} />
        <ThreadReply name="Priya Sharma" time="10:52" body="Great, let's freeze the redline after Rohan's push." onOpenProfile={onOpenProfile} />
      </div>
      <div className="mt-3 rounded-md border border-border bg-surface p-2">
        <textarea rows={2} placeholder="Reply in thread…" className="w-full resize-none bg-transparent text-[12.5px] placeholder:text-muted-foreground focus:outline-none" />
        <div className="mt-1 flex items-center justify-between">
          <label className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <input type="checkbox" className="h-3 w-3" /> Also send to channel
          </label>
          <Btn variant="primary" size="sm"><Send className="h-3 w-3" /> Reply</Btn>
        </div>
      </div>
    </>
  );
}
function ThreadReply({ name, time, body, onOpenProfile }: { name: string; time: string; body: string; onOpenProfile: (n: string) => void }) {
  return (
    <div className="flex gap-2">
      <button onClick={() => onOpenProfile(name)}><Avatar name={name} size={20} /></button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="text-[12.5px] font-semibold">{name}</span>
          <span className="font-mono text-[10.5px] text-muted-foreground">{time}</span>
        </div>
        <div className="text-[12.5px]">{body}</div>
      </div>
    </div>
  );
}

function SharedPane() {
  const [sub, setSub] = useState<"files" | "images" | "links">("files");
  return (
    <>
      <div className="mb-2 flex gap-1">
        {(["files","images","links"] as const).map((k) => (
          <button key={k} onClick={() => setSub(k)} className={`h-6 rounded px-2 text-[11px] font-medium ${sub === k ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            {k[0]!.toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>
      {sub === "files" && (
        <div className="space-y-1.5">
          <FileRow name="Motion_to_Dismiss_v4.pdf" meta="Rohan · 412 KB · today" />
          <FileRow name="Hearing_Exhibits_Index.xlsx" meta="Meera · 88 KB · today" />
          <FileRow name="Case_notes_draft.docx" meta="Anika · 210 KB · yesterday" />
          <FileRow name="Exhibits_bundle.zip" meta="Meera · 4.1 MB · 2d ago" />
        </div>
      )}
      {sub === "images" && (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex h-16 items-center justify-center rounded border border-border bg-surface text-muted-foreground">
              <ImageIcon className="h-4 w-4" />
            </div>
          ))}
        </div>
      )}
      {sub === "links" && (
        <div className="space-y-1.5">
          {["indiankanoon.org/doc/…","bombayhighcourt.nic.in/…","sci.gov.in/…"].map((l) => (
            <div key={l} className="flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1.5 text-[12px]">
              <Link2 className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{l}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function FileRow({ name, meta }: { name: string; meta: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1.5">
      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] font-medium">{name}</div>
        <div className="truncate text-[10.5px] text-muted-foreground">{meta}</div>
      </div>
      <Btn variant="ghost" size="sm"><Download className="h-3 w-3" /></Btn>
    </div>
  );
}

function PinnedPane() {
  return (
    <div className="space-y-2">
      <div className="rounded-md border border-warning/30 bg-warning/5 p-2">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] text-warning">
          <Pin className="h-3 w-3" /> Pinned by Priya Sharma · today
        </div>
        <div className="text-[12.5px]">Let's fix that and get the client sign-off before EOD.</div>
      </div>
      <div className="rounded-md border border-warning/30 bg-warning/5 p-2">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] text-warning">
          <Pin className="h-3 w-3" /> Pinned by Sarah Thomas · yesterday
        </div>
        <div className="text-[12.5px]">Hearing bundle deadline is 21 Jul EOD.</div>
      </div>
    </div>
  );
}

function MembersPane({
  members, viewers, onOpenProfile,
}: {
  members: number;
  viewers: any[];
  onOpenProfile: (n: string) => void;
}) {
  const roster = [
    { name: "Priya Sharma",  role: "Senior Lawyer",  status: "online" },
    { name: "Rohan Mehta",   role: "Lawyer",         status: "online" },
    { name: "Anika Rao",     role: "Jr. Lawyer",     status: "busy"   },
    { name: "Meera Nair",    role: "Documentation",  status: "online" },
    { name: "Vikram Iyer",   role: "Associate",      status: "away"   },
    { name: "Sarah Thomas",  role: "Sr. Lawyer",     status: "online" },
    { name: "Amal Verma",    role: "Paralegal",      status: "online" },
    { name: "John Fernandes",role: "Doc Executive",  status: "offline"},
  ];
  return (
    <>
      <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        <span>{members} members · {roster.filter((r) => r.status === "online").length} online</span>
        <Btn variant="ghost" size="sm"><Plus className="h-3 w-3" /> Add</Btn>
      </div>
      <div className="space-y-1">
        {roster.map((m) => {
          const dot = m.status === "online" ? "bg-success" : m.status === "busy" ? "bg-warning" : m.status === "away" ? "bg-muted-foreground" : "bg-border-strong";
          return (
            <button
              key={m.name}
              onClick={() => onOpenProfile(m.name)}
              className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-surface"
            >
              <span className="relative">
                <Avatar name={m.name} size={22} />
                <span className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background ${dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium">{m.name}</div>
                <div className="truncate text-[10.5px] text-muted-foreground">{m.role} · {m.status}</div>
              </div>
              <MoreHorizontal className="h-3 w-3 text-muted-foreground" />
            </button>
          );
        })}
      </div>
    </>
  );
}

function AboutPane({ room }: { room: Room }) {
  return (
    <div className="space-y-3">
      <section>
        <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">About</div>
        <div className="text-[12.5px]">{room.purpose ?? "No description set."}</div>
      </section>
      <section>
        <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Details</div>
        <div className="grid grid-cols-2 gap-2 text-[12px]">
          <div className="text-muted-foreground">Type</div><div>{room.category}</div>
          <div className="text-muted-foreground">Members</div><div>{room.members}</div>
          <div className="text-muted-foreground">Created</div><div>3 Feb 2024</div>
          <div className="text-muted-foreground">Retention</div><div>90 days</div>
          <div className="text-muted-foreground">Encryption</div><div>In transit + at rest</div>
        </div>
      </section>
      <section>
        <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Actions</div>
        <div className="flex flex-wrap gap-1.5">
          <Btn variant="outline" size="sm"><Bell className="h-3 w-3" /> Notification prefs</Btn>
          <Btn variant="outline" size="sm"><Users className="h-3 w-3" /> Manage members</Btn>
          <Btn variant="outline" size="sm"><Archive className="h-3 w-3" /> Archive</Btn>
        </div>
      </section>
    </div>
  );
}

/* Upload icon isn't exported here, alias it lazily to avoid extra import lines */
function Upload(props: any) { return <FileIcon {...props} />; }
