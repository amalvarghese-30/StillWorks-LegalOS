import tkinter as tk
from tkinter import ttk, messagebox, simpledialog, filedialog
import json, os, threading, time, calendar
from datetime import datetime, timedelta
import winsound

try:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment
    EXCEL_OK = True
except ImportError:
    EXCEL_OK = False

import sys
if getattr(sys, 'frozen', False):
    # Running as EXE (PyInstaller)
    BASE_DIR = os.path.dirname(sys.executable)
else:
    # Running as Python script
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE     = os.path.join(BASE_DIR, "SSAssociates_tasks.json")
SETTINGS_FILE = os.path.join(BASE_DIR, "SSAssociates_settings.json")
AGENTS_FILE   = os.path.join(BASE_DIR, "SSAssociates_agents.json")

THEMES = {
    "⚡ Electric": {
        "BG":"#080b12","PANEL":"#0e1120","CARD":"#141828","CARD2":"#1a1f30",
        "ACCENT":"#00d4ff","ACCENT2":"#0099bb","GOLD":"#ffd60a","GREEN":"#00f593",
        "ORANGE":"#ff8c00","RED":"#ff3366","PURPLE":"#c77dff","PINK":"#ff6eb4",
        "MUTED":"#2a3050","TEXT":"#eef2ff","TEXT2":"#8899bb","BORDER":"#1e2540",
        "TODAY_HL":"#081a10","DUE_HL":"#1a0810","SOON_HL":"#1a1200",
        "SCROLLBG":"#0e1120","THUMB":"#2a3050"
    },
    "🌿 Forest": {
        "BG":"#070f09","PANEL":"#0c1a0e","CARD":"#111f14","CARD2":"#162419",
        "ACCENT":"#4ade80","ACCENT2":"#22c55e","GOLD":"#fbbf24","GREEN":"#86efac",
        "ORANGE":"#fb923c","RED":"#f87171","PURPLE":"#c084fc","PINK":"#f472b6",
        "MUTED":"#1a3020","TEXT":"#ecfdf5","TEXT2":"#6b9e7a","BORDER":"#1a3020",
        "TODAY_HL":"#082010","DUE_HL":"#200808","SOON_HL":"#201200",
        "SCROLLBG":"#0c1a0e","THUMB":"#1a3020"
    },
    "🌊 Ocean": {
        "BG":"#060c18","PANEL":"#0a1228","CARD":"#0f1a35","CARD2":"#142040",
        "ACCENT":"#38bdf8","ACCENT2":"#0ea5e9","GOLD":"#fbbf24","GREEN":"#34d399",
        "ORANGE":"#fb923c","RED":"#f87171","PURPLE":"#a78bfa","PINK":"#f472b6",
        "MUTED":"#1a2a50","TEXT":"#e0f2fe","TEXT2":"#5a8aaa","BORDER":"#1a2a50",
        "TODAY_HL":"#062018","DUE_HL":"#200610","SOON_HL":"#201200",
        "SCROLLBG":"#0a1228","THUMB":"#1a2a50"
    },
    "🔥 Crimson": {
        "BG":"#0f0608","PANEL":"#1a0a0c","CARD":"#220e10","CARD2":"#2a1214",
        "ACCENT":"#ff6b6b","ACCENT2":"#ee4444","GOLD":"#ffd700","GREEN":"#51cf66",
        "ORANGE":"#ff922b","RED":"#ff4444","PURPLE":"#cc5de8","PINK":"#f783ac",
        "MUTED":"#3a1518","TEXT":"#fff0f0","TEXT2":"#aa6066","BORDER":"#3a1518",
        "TODAY_HL":"#082010","DUE_HL":"#2a0808","SOON_HL":"#2a1200",
        "SCROLLBG":"#1a0a0c","THUMB":"#3a1518"
    },
    "🌙 Midnight": {
        "BG":"#05050a","PANEL":"#09091a","CARD":"#0e0e22","CARD2":"#12122a",
        "ACCENT":"#818cf8","ACCENT2":"#6366f1","GOLD":"#fde68a","GREEN":"#86efac",
        "ORANGE":"#fdba74","RED":"#fca5a5","PURPLE":"#d8b4fe","PINK":"#f9a8d4",
        "MUTED":"#1a1a35","TEXT":"#f0f0ff","TEXT2":"#5a5a90","BORDER":"#1a1a35",
        "TODAY_HL":"#082010","DUE_HL":"#1a0808","SOON_HL":"#1a1000",
        "SCROLLBG":"#09091a","THUMB":"#1a1a35"
    },
    "☀️ Light Pro": {
        "BG":"#f0f4f8","PANEL":"#ffffff","CARD":"#ffffff","CARD2":"#f8fafc",
        "ACCENT":"#2563eb","ACCENT2":"#1d4ed8","GOLD":"#d97706","GREEN":"#059669",
        "ORANGE":"#ea580c","RED":"#dc2626","PURPLE":"#7c3aed","PINK":"#db2777",
        "MUTED":"#cbd5e1","TEXT":"#0f172a","TEXT2":"#64748b","BORDER":"#e2e8f0",
        "TODAY_HL":"#f0fdf4","DUE_HL":"#fef2f2","SOON_HL":"#fffbeb",
        "SCROLLBG":"#f0f4f8","THUMB":"#cbd5e1"
    },
    "🔶 SEMrush": {
        "BG":"#1a1a2e","PANEL":"#16213e","CARD":"#1e2a45","CARD2":"#243050",
        "ACCENT":"#ff6b2b","ACCENT2":"#e85d20","GOLD":"#ffb347","GREEN":"#4caf50",
        "ORANGE":"#ff6b2b","RED":"#f44336","PURPLE":"#9c27b0","PINK":"#e91e63",
        "MUTED":"#2a3a5c","TEXT":"#e8edf5","TEXT2":"#7a8fb0","BORDER":"#253050",
        "TODAY_HL":"#0a2010","DUE_HL":"#2a0a08","SOON_HL":"#2a1800",
        "SCROLLBG":"#16213e","THUMB":"#2a3a5c"
    },
    "🍎 iOS Style": {
        "BG":"#f2f2f7","PANEL":"#ffffff","CARD":"#ffffff","CARD2":"#f9f9fb",
        "ACCENT":"#007aff","ACCENT2":"#0062cc","GOLD":"#ff9500","GREEN":"#34c759",
        "ORANGE":"#ff6b00","RED":"#ff3b30","PURPLE":"#af52de","PINK":"#ff2d55",
        "MUTED":"#d1d1d6","TEXT":"#000000","TEXT2":"#6c6c70","BORDER":"#e5e5ea",
        "TODAY_HL":"#f0fff4","DUE_HL":"#fff0f0","SOON_HL":"#fffbf0",
        "SCROLLBG":"#f2f2f7","THUMB":"#c7c7cc"
    },
    "🟠 Dashboard Pro": {
        "BG":"#1c1e26","PANEL":"#23262f","CARD":"#2a2d38","CARD2":"#30333f",
        "ACCENT":"#f5a623","ACCENT2":"#e09010","GOLD":"#f5a623","GREEN":"#2ecc71",
        "ORANGE":"#f5a623","RED":"#e74c3c","PURPLE":"#9b59b6","PINK":"#e91e63",
        "MUTED":"#353845","TEXT":"#e8eaf0","TEXT2":"#8890a8","BORDER":"#353845",
        "TODAY_HL":"#0d2010","DUE_HL":"#200d0d","SOON_HL":"#201500",
        "SCROLLBG":"#23262f","THUMB":"#353845"
    },
}

PRIORITIES     = {"🔴 High":"RED","🟡 Medium":"ORANGE","🟢 Low":"GREEN"}
STATUSES       = ["Pending","In Progress","Done"]
CATEGORIES     = ["Agreement","Sale Deed / Soc Doc","CIDCO Doc","CIDCO Transfer",
                  "CIDCO Mortgage","CIDCO Other","Other Documents","Other Work",
                  "All Work","Court Case","Meeting","Personal"]
STAFF          = ["Self","Adv Kiran","Rashmi","Komal","Omkar","Anurag","Pooja"]
CHECKLIST_ITEMS= ["Agreement","Sale Deed / Soc Doc","CIDCO Doc","CIDCO Transfer",
                  "CIDCO Mortgage","Other Work","Heirship Matters","Other Court Work"]

def load_json(path, default):
    if os.path.exists(path):
        try:
            with open(path,encoding="utf-8") as f: return json.load(f)
        except: pass
    return default

def save_json(path, data):
    with open(path,"w",encoding="utf-8") as f: json.dump(data,f,indent=2,ensure_ascii=False)

def now_str(): return datetime.now().strftime("%Y-%m-%d %H:%M")

def beep():
    try: winsound.MessageBeep(winsound.MB_ICONEXCLAMATION)
    except: pass

# ── Smooth Scrollable Frame ───────────────────────────────────────────────────
class ScrollFrame(tk.Frame):
    def __init__(self, parent, bg, **kw):
        super().__init__(parent, bg=bg, **kw)
        self.canvas = tk.Canvas(self, bg=bg, highlightthickness=0, bd=0)
        self.vbar   = ttk.Scrollbar(self, orient="vertical", command=self._scroll_cmd)
        self.canvas.configure(yscrollcommand=self.vbar.set)
        self.vbar.pack(side="right", fill="y")
        self.canvas.pack(side="left", fill="both", expand=True)
        self.inner  = tk.Frame(self.canvas, bg=bg)
        self._win   = self.canvas.create_window((0,0), window=self.inner, anchor="nw")
        self.inner.bind("<Configure>", self._on_inner)
        self.canvas.bind("<Configure>", self._on_canvas)
        # Bind scroll to canvas AND inner frame and all children
        self.canvas.bind("<MouseWheel>", self._on_scroll)
        self.canvas.bind("<Enter>", self._bind_scroll)
        self.canvas.bind("<Leave>", self._unbind_scroll)

    def _scroll_cmd(self, *args):
        self.canvas.yview(*args)

    def _bind_scroll(self, event):
        self.canvas.bind_all("<MouseWheel>", self._on_scroll)

    def _unbind_scroll(self, event):
        self.canvas.unbind_all("<MouseWheel>")

    def _on_scroll(self, event):
        self.canvas.yview_scroll(int(-1*(event.delta/120)), "units")

    def _on_inner(self, event):
        self.canvas.configure(scrollregion=self.canvas.bbox("all"))

    def _on_canvas(self, event):
        self.canvas.itemconfig(self._win, width=event.width)

    def scroll_top(self):
        self.canvas.yview_moveto(0)

# ── Calendar Picker ───────────────────────────────────────────────────────────
class CalendarPicker(tk.Toplevel):
    def __init__(self, parent, callback, T):
        super().__init__(parent)
        self.callback=callback; self.T=T
        self.title("📅 Select Date & Time")
        self.configure(bg=T["PANEL"])
        self.resizable(False,False); self.grab_set()
        today=datetime.now()
        self.year,self.month,self.selected=today.year,today.month,None
        self._build()

    def _build(self):
        T=self.T
        tk.Label(self,text="SELECT DATE & TIME",font=("Segoe UI",10,"bold"),
                 bg=T["PANEL"],fg=T["ACCENT"]).pack(pady=(12,4))
        hdr=tk.Frame(self,bg=T["PANEL"]); hdr.pack(fill="x",padx=12,pady=4)
        tk.Button(hdr,text="◀",font=("Segoe UI",11),bg=T["CARD"],fg=T["ACCENT"],
                  relief="flat",cursor="hand2",command=self._prev,padx=8).pack(side="left")
        self.mlbl=tk.Label(hdr,text="",font=("Segoe UI",11,"bold"),
                           bg=T["PANEL"],fg=T["TEXT"],width=18)
        self.mlbl.pack(side="left",expand=True)
        tk.Button(hdr,text="▶",font=("Segoe UI",11),bg=T["CARD"],fg=T["ACCENT"],
                  relief="flat",cursor="hand2",command=self._next,padx=8).pack(side="right")
        tf=tk.Frame(self,bg=T["PANEL"]); tf.pack(pady=6)
        tk.Label(tf,text="🕐 Time:",font=("Segoe UI",9),bg=T["PANEL"],fg=T["TEXT2"]).pack(side="left",padx=6)
        self.hv=tk.StringVar(value="09"); self.mv=tk.StringVar(value="00")
        for var,to in [(self.hv,23),(self.mv,59)]:
            tk.Spinbox(tf,from_=0,to=to,width=3,format="%02.0f",textvariable=var,
                       font=("Segoe UI",11),bg=T["CARD"],fg=T["TEXT"],
                       buttonbackground=T["CARD"],relief="flat").pack(side="left",padx=2)
            if var==self.hv: tk.Label(tf,text=":",bg=T["PANEL"],fg=T["TEXT"],
                                      font=("Segoe UI",13,"bold")).pack(side="left")
        self.cf=tk.Frame(self,bg=T["PANEL"]); self.cf.pack(padx=12,pady=4)
        for i,d in enumerate(["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]):
            tk.Label(self.cf,text=d,font=("Segoe UI",8,"bold"),width=5,
                     bg=T["PANEL"],fg=T["ACCENT"]).grid(row=0,column=i,pady=2)
        self._draw()
        tk.Button(self,text="  ✔  CONFIRM  ",font=("Segoe UI",10,"bold"),
                  bg=T["ACCENT"],fg=T["BG"],relief="flat",cursor="hand2",
                  command=self._confirm).pack(fill="x",padx=12,pady=10)

    def _draw(self):
        T=self.T
        for w in self.cf.winfo_children():
            if int(w.grid_info().get("row",0))>0: w.destroy()
        self.mlbl.config(text=datetime(self.year,self.month,1).strftime("%B  %Y"))
        today=datetime.now()
        for r,week in enumerate(calendar.monthcalendar(self.year,self.month)):
            for c,day in enumerate(week):
                if day==0:
                    tk.Label(self.cf,text="",width=5,bg=T["PANEL"]).grid(row=r+1,column=c)
                else:
                    is_today=(day==today.day and self.month==today.month and self.year==today.year)
                    is_sel=self.selected==day
                    if is_sel:   bg,fg=T["ACCENT"],T["BG"]
                    elif is_today: bg,fg=T["GOLD"],T["BG"]
                    else:          bg,fg=T["CARD"],T["TEXT"]
                    tk.Button(self.cf,text=str(day),width=5,font=("Segoe UI",9),
                              bg=bg,fg=fg,relief="flat",cursor="hand2",
                              command=lambda d=day:self._pick(d)).grid(row=r+1,column=c,padx=1,pady=1)

    def _pick(self,day): self.selected=day; self._draw()
    def _prev(self):
        self.month-=1
        if self.month<1: self.month=12; self.year-=1
        self._draw()
    def _next(self):
        self.month+=1
        if self.month>12: self.month=1; self.year+=1
        self._draw()
    def _confirm(self):
        if not self.selected:
            messagebox.showwarning("Select Date","Please click a date!"); return
        h=self.hv.get().zfill(2); m=self.mv.get().zfill(2)
        self.callback(f"{self.year}-{self.month:02d}-{self.selected:02d} {h}:{m}")
        self.destroy()

# ── Main Application ──────────────────────────────────────────────────────────
class SSAssociates(tk.Tk):
    def __init__(self):
        super().__init__()
        self.settings = load_json(SETTINGS_FILE, {"theme":"⚡ Electric"})
        self.T        = THEMES.get(self.settings.get("theme","⚡ Electric"), THEMES["⚡ Electric"])
        self.tasks    = load_json(DATA_FILE, [])
        self.agents   = load_json(AGENTS_FILE, [])
        self._traces  = []

        self.title("S S ASSOCIATES LEGAL TECH LLP — Work Manager Pro")
        self.geometry("1350x860"); self.minsize(1100,700)
        self.configure(bg=self.T["BG"])

        self.filter_status    = tk.StringVar(value="All")
        self.filter_priority  = tk.StringVar(value="All")
        self.filter_category  = tk.StringVar(value="All")
        self.search_var       = tk.StringVar()
        self.stat_filter      = tk.StringVar(value="")
        self.staff_filter_vars= {s:tk.BooleanVar(value=False) for s in STAFF}

        self._style()
        self._build_ui()
        self._setup_traces()
        self.refresh_list()
        self.refresh_clock()
        threading.Thread(target=self._reminder_loop, daemon=True).start()

    # ── Theme & Style ─────────────────────────────────────────────────────────
    def _style(self):
        T=self.T; s=ttk.Style(self); s.theme_use("clam")
        s.configure("TCombobox", fieldbackground=T["CARD"], background=T["CARD"],
                    foreground=T["TEXT"], selectbackground=T["ACCENT"],
                    selectforeground=T["BG"], borderwidth=0, arrowcolor=T["TEXT2"])
        s.configure("Vertical.TScrollbar", background=T["THUMB"],
                    troughcolor=T["SCROLLBG"], borderwidth=0,
                    arrowcolor=T["TEXT2"], relief="flat")
        s.map("Vertical.TScrollbar", background=[("active",T["ACCENT"])])

    def _setup_traces(self):
        for var,tid in self._traces:
            try: var.trace_remove("write",tid)
            except: pass
        self._traces=[]
        for var in [self.search_var,self.filter_status,self.filter_priority,
                    self.filter_category,self.stat_filter]:
            tid=var.trace_add("write",lambda *a:self.after(10,self.refresh_list))
            self._traces.append((var,tid))
        for v in self.staff_filter_vars.values():
            tid=v.trace_add("write",lambda *a:self.after(10,self.refresh_list))
            self._traces.append((v,tid))

    def _rebuild(self):
        for w in self.winfo_children(): w.destroy()
        self._style(); self._build_ui(); self._setup_traces()
        self.refresh_list(); self.refresh_clock()

    def apply_theme(self, name):
        self.T=THEMES[name]; self.settings["theme"]=name
        save_json(SETTINGS_FILE, self.settings)
        self.configure(bg=self.T["BG"]); self._rebuild()

    # ── Build UI ──────────────────────────────────────────────────────────────
    def _build_ui(self):
        T=self.T
        # ── TOP BAR ──────────────────────────────────────────────────────────
        top=tk.Frame(self, bg=T["PANEL"], height=64)
        top.pack(fill="x"); top.pack_propagate(False)
        # Left — logo
        lf=tk.Frame(top, bg=T["PANEL"]); lf.pack(side="left", padx=16, pady=8)
        tk.Label(lf, text="⚖", font=("Segoe UI",26), bg=T["PANEL"],
                 fg=T["GOLD"]).pack(side="left", padx=(0,10))
        tf2=tk.Frame(lf, bg=T["PANEL"]); tf2.pack(side="left")
        tk.Label(tf2, text="S S ASSOCIATES LEGAL TECH LLP",
                 font=("Segoe UI",13,"bold"), bg=T["PANEL"],
                 fg=T["GOLD"]).pack(anchor="w")
        tk.Label(tf2, text="WORK MANAGER PRO",
                 font=("Segoe UI",8), bg=T["PANEL"],
                 fg=T["TEXT2"]).pack(anchor="w")
        # Right — clock + theme
        rf=tk.Frame(top, bg=T["PANEL"]); rf.pack(side="right", padx=16)
        self.clock_lbl=tk.Label(rf, text="", font=("Segoe UI",10),
                                bg=T["PANEL"], fg=T["ACCENT"])
        self.clock_lbl.pack(side="right", padx=(12,0))
        tk.Label(rf, text="🎨", font=("Segoe UI",11),
                 bg=T["PANEL"], fg=T["TEXT2"]).pack(side="right")
        self.theme_cb=ttk.Combobox(rf, values=list(THEMES.keys()),
                                   state="readonly", font=("Segoe UI",9), width=13)
        self.theme_cb.set(self.settings.get("theme","⚡ Electric"))
        self.theme_cb.pack(side="right", padx=4)
        self.theme_cb.bind("<<ComboboxSelected>>",
                           lambda e:self.apply_theme(self.theme_cb.get()))

        # Separator
        tk.Frame(self, bg=T["ACCENT"], height=2).pack(fill="x")

        # ── STAT CARDS ────────────────────────────────────────────────────────
        stat_row=tk.Frame(self, bg=T["BG"]); stat_row.pack(fill="x", padx=12, pady=(10,0))
        self.stat_btns={}
        stat_defs=[("TOTAL","",T["ACCENT"],"📋"),("PENDING","Pending",T["ORANGE"],"⏳"),
                   ("IN PROG","In Progress",T["PURPLE"],"🔄"),("DONE","Done",T["GREEN"],"✅"),
                   ("TODAY","today",T["GOLD"],"📅"),("OVERDUE","overdue",T["RED"],"⚠️")]
        for label,fval,color,icon in stat_defs:
            f=tk.Frame(stat_row, bg=T["CARD"], cursor="hand2")
            f.pack(side="left", expand=True, fill="x", padx=4, pady=2)
            # Top accent line
            tk.Frame(f, bg=color, height=3).pack(fill="x")
            tk.Label(f, text=icon+" "+label, font=("Segoe UI",8,"bold"),
                     bg=T["CARD"], fg=T["TEXT2"]).pack(pady=(8,0))
            lbl=tk.Label(f, text="0", font=("Segoe UI",22,"bold"),
                         bg=T["CARD"], fg=color); lbl.pack()
            hint=tk.Label(f, text="click to filter", font=("Segoe UI",7),
                          bg=T["CARD"], fg=T["MUTED"]); hint.pack(pady=(0,6))
            self.stat_btns[label]=(f,lbl)
            for w in [f,lbl,hint]:
                w.bind("<Button-1>",lambda e,fv=fval:self._stat_click(fv))
                w.configure(cursor="hand2")

        # ── STAFF ROW ─────────────────────────────────────────────────────────
        sr=tk.Frame(self, bg=T["BG"]); sr.pack(fill="x", padx=12, pady=(6,0))
        self.staff_boxes={}
        sc_list=[T["ACCENT"],T["GREEN"],T["ORANGE"],T["PURPLE"],T["GOLD"],T["RED"],T["PINK"]]
        for i,s in enumerate(STAFF):
            col=sc_list[i%len(sc_list)]
            sf=tk.Frame(sr, bg=T["CARD"], cursor="hand2")
            sf.pack(side="left", expand=True, fill="x", padx=4, pady=2)
            tk.Frame(sf, bg=col, height=2).pack(fill="x")
            tk.Label(sf, text="👤", font=("Segoe UI",9),
                     bg=T["CARD"], fg=col).pack(pady=(6,0))
            tk.Label(sf, text=s, font=("Segoe UI",8,"bold"),
                     bg=T["CARD"], fg=T["TEXT"]).pack()
            cnt=tk.Label(sf, text="0", font=("Segoe UI",14,"bold"),
                         bg=T["CARD"], fg=col); cnt.pack()
            det=tk.Label(sf, text="P:0 I:0 D:0", font=("Segoe UI",7),
                         bg=T["CARD"], fg=T["TEXT2"]); det.pack(pady=(0,6))
            self.staff_boxes[s]=(cnt,det)
            for w in [sf,cnt,det]:
                w.bind("<Button-1>",lambda e,st=s:self._filter_by_staff(st))
                w.configure(cursor="hand2")

        # Thin separator
        tk.Frame(self, bg=T["BORDER"], height=1).pack(fill="x", pady=(8,0))

        # ── MAIN BODY ─────────────────────────────────────────────────────────
        body=tk.Frame(self, bg=T["BG"]); body.pack(fill="both", expand=True, padx=12, pady=8)

        # Left sidebar (fixed width)
        sidebar=tk.Frame(body, bg=T["PANEL"], width=310)
        sidebar.pack(side="left", fill="y", padx=(0,8)); sidebar.pack_propagate(False)
        self._build_sidebar(sidebar)

        # Right task area
        right=tk.Frame(body, bg=T["BG"]); right.pack(side="left", fill="both", expand=True)
        self._build_task_panel(right)

    def _stat_click(self, fval):
        if fval=="":
            self.stat_filter.set("")
            self.filter_status.set("All"); self.filter_priority.set("All")
            self.filter_category.set("All"); self.search_var.set("")
            for v in self.staff_filter_vars.values(): v.set(False)
        elif self.stat_filter.get()==fval:
            self.stat_filter.set("")
        else:
            self.stat_filter.set(fval)

    def _filter_by_staff(self, staff):
        for s,v in self.staff_filter_vars.items(): v.set(s==staff)

    # ── SIDEBAR ───────────────────────────────────────────────────────────────
    def _build_sidebar(self, p):
        T=self.T
        sf=ScrollFrame(p, bg=T["PANEL"]); sf.pack(fill="both", expand=True)
        fr=sf.inner

        def sec(txt, color=None):
            tk.Frame(fr, bg=T["BORDER"], height=1).pack(fill="x", padx=10, pady=(10,4))
            tk.Label(fr, text=txt, font=("Segoe UI",9,"bold"),
                     bg=T["PANEL"], fg=color or T["ACCENT"]).pack(anchor="w", padx=12)

        def lbl(txt):
            tk.Label(fr, text=txt, font=("Segoe UI",8),
                     bg=T["PANEL"], fg=T["TEXT2"]).pack(anchor="w", padx=12, pady=(6,0))

        def inp(val=""):
            e=tk.Entry(fr, font=("Segoe UI",10), bg=T["CARD"], fg=T["TEXT"],
                       insertbackground=T["ACCENT"], relief="flat", bd=0,
                       highlightthickness=1, highlightbackground=T["BORDER"],
                       highlightcolor=T["ACCENT"])
            e.pack(fill="x", padx=12, pady=(2,0)); e.insert(0,val); return e

        def cmb(vals, default, editable=False):
            c=ttk.Combobox(fr, values=vals, font=("Segoe UI",10),
                           state="normal" if editable else "readonly")
            c.set(default); c.pack(fill="x", padx=12, pady=(2,4)); return c

        # Header
        tk.Label(fr, text="✦  ADD NEW TASK", font=("Segoe UI",11,"bold"),
                 bg=T["PANEL"], fg=T["ACCENT"]).pack(pady=(14,2))

        lbl("Task Title  ★"); self.e_title=inp()
        lbl("Client / Party Name"); self.e_client=inp()

        lbl("Description")
        self.e_desc=tk.Text(fr, font=("Segoe UI",9), bg=T["CARD"], fg=T["TEXT"],
                            insertbackground=T["ACCENT"], relief="flat", bd=0,
                            highlightthickness=1, highlightbackground=T["BORDER"],
                            highlightcolor=T["ACCENT"], height=3, wrap="word")
        self.e_desc.pack(fill="x", padx=12, pady=(2,4))

        lbl("Deadline")
        df=tk.Frame(fr, bg=T["PANEL"]); df.pack(fill="x", padx=12, pady=(2,4))
        self.e_deadline=tk.Entry(df, font=("Segoe UI",10), bg=T["CARD"], fg=T["TEXT"],
                                 insertbackground=T["ACCENT"], relief="flat", bd=0,
                                 highlightthickness=1, highlightbackground=T["BORDER"])
        self.e_deadline.pack(side="left", fill="x", expand=True)
        tk.Button(df, text="📅", font=("Segoe UI",11), bg=T["CARD"], fg=T["GOLD"],
                  relief="flat", cursor="hand2", bd=0,
                  command=lambda:CalendarPicker(self,
                      lambda v:(self.e_deadline.delete(0,"end"),
                                self.e_deadline.insert(0,v)),T)).pack(side="left", padx=(4,0))

        lbl("Priority");    self.cb_priority=cmb(list(PRIORITIES.keys()), "🟡 Medium")
        lbl("Category");    self.cb_category=cmb(CATEGORIES, "All Work")
        lbl("Assigned To"); self.cb_staff=cmb(STAFF, "Self")

        lbl("Agent (optional)")
        ag_row=tk.Frame(fr, bg=T["PANEL"]); ag_row.pack(fill="x", padx=12, pady=(2,0))
        self.cb_agent=ttk.Combobox(ag_row, values=["None"]+self.agents,
                                   font=("Segoe UI",10))
        self.cb_agent.set("None"); self.cb_agent.pack(side="left", fill="x", expand=True)
        tk.Button(ag_row, text="+", font=("Segoe UI",11,"bold"), bg=T["ACCENT"],
                  fg=T["BG"], relief="flat", cursor="hand2", padx=6,
                  command=self._add_agent).pack(side="left", padx=(4,0))

        # Checklist
        sec("✅  TASK CHECKLIST", T["GREEN"])
        self.chk_vars={}
        chk_frame=tk.Frame(fr, bg=T["PANEL"]); chk_frame.pack(fill="x", padx=12, pady=2)
        for i,item in enumerate(CHECKLIST_ITEMS):
            var=tk.BooleanVar(); self.chk_vars[item]=var
            col_idx=i%2; row_idx=i//2
            tk.Checkbutton(chk_frame, text=item, variable=var,
                           font=("Segoe UI",8), bg=T["PANEL"], fg=T["TEXT"],
                           selectcolor=T["ACCENT"], activebackground=T["PANEL"],
                           activeforeground=T["ACCENT"]).grid(row=row_idx, column=col_idx,
                           sticky="w", padx=4, pady=1)

        # Add button
        tk.Frame(fr, bg=T["BORDER"], height=1).pack(fill="x", padx=10, pady=8)
        tk.Button(fr, text="＋  ADD TASK", font=("Segoe UI",11,"bold"),
                  bg=T["ACCENT"], fg=T["BG"], relief="flat", cursor="hand2",
                  activebackground=T["ACCENT2"], pady=8,
                  command=self.add_task).pack(fill="x", padx=12, pady=(0,4))

        # Call Reminder
        sec("📞  CALL REMINDER", T["PURPLE"])
        lbl("Call Person"); self.e_call_name=inp()
        lbl("Phone Number"); self.e_call_number=inp()
        lbl("Note"); self.e_call_note=inp()
        lbl("Remind At")
        crf=tk.Frame(fr, bg=T["PANEL"]); crf.pack(fill="x", padx=12, pady=(2,4))
        self.e_call_time=tk.Entry(crf, font=("Segoe UI",10), bg=T["CARD"], fg=T["TEXT"],
                                  insertbackground=T["ACCENT"], relief="flat", bd=0,
                                  highlightthickness=1, highlightbackground=T["BORDER"])
        self.e_call_time.pack(side="left", fill="x", expand=True)
        tk.Button(crf, text="📅", font=("Segoe UI",11), bg=T["CARD"], fg=T["GOLD"],
                  relief="flat", cursor="hand2",
                  command=lambda:CalendarPicker(self,
                      lambda v:(self.e_call_time.delete(0,"end"),
                                self.e_call_time.insert(0,v)),T)).pack(side="left", padx=4)
        tk.Button(fr, text="📞  ADD CALL REMINDER", font=("Segoe UI",10,"bold"),
                  bg=T["PURPLE"], fg=T["BG"], relief="flat", cursor="hand2", pady=6,
                  command=self.add_call_reminder).pack(fill="x", padx=12, pady=(0,4))

        # Filters
        sec("🔍  FILTERS", T["GOLD"])
        self.filter_badge_sb=tk.Label(fr, text="", font=("Segoe UI",8),
                                      bg=T["PANEL"], fg=T["ACCENT"], wraplength=270)
        self.filter_badge_sb.pack(anchor="w", padx=12)
        tk.Button(fr, text="✖ Clear All Filters", font=("Segoe UI",8),
                  bg=T["CARD"], fg=T["RED"], relief="flat", cursor="hand2",
                  command=self.clear_filters).pack(anchor="w", padx=12, pady=(2,4))

        lbl("Status"); ttk.Combobox(fr, textvariable=self.filter_status,
            values=["All"]+STATUSES, state="readonly",
            font=("Segoe UI",9)).pack(fill="x", padx=12, pady=(2,4))
        lbl("Priority"); ttk.Combobox(fr, textvariable=self.filter_priority,
            values=["All"]+list(PRIORITIES.keys()), state="readonly",
            font=("Segoe UI",9)).pack(fill="x", padx=12, pady=(2,4))
        lbl("Category"); ttk.Combobox(fr, textvariable=self.filter_category,
            values=["All"]+CATEGORIES, state="readonly",
            font=("Segoe UI",9)).pack(fill="x", padx=12, pady=(2,4))
        lbl("Search")
        tk.Entry(fr, textvariable=self.search_var, font=("Segoe UI",9),
                 bg=T["CARD"], fg=T["TEXT"], insertbackground=T["ACCENT"],
                 relief="flat", bd=0, highlightthickness=1,
                 highlightbackground=T["BORDER"]).pack(fill="x", padx=12, pady=(2,8))

        lbl("Staff Filter")
        sgrid=tk.Frame(fr, bg=T["PANEL"]); sgrid.pack(fill="x", padx=12, pady=(2,8))
        for i,s in enumerate(STAFF):
            var=self.staff_filter_vars[s]
            tk.Checkbutton(sgrid, text=s, variable=var,
                           font=("Segoe UI",8), bg=T["PANEL"], fg=T["TEXT"],
                           selectcolor=T["ACCENT"], activebackground=T["PANEL"]
                           ).grid(row=i//2, column=i%2, sticky="w", padx=4, pady=1)

    # ── TASK PANEL ────────────────────────────────────────────────────────────
    def _build_task_panel(self, p):
        T=self.T
        # Header row
        hdr=tk.Frame(p, bg=T["BG"]); hdr.pack(fill="x", pady=(0,6))
        tk.Label(hdr, text="TASK LIST", font=("Segoe UI",12,"bold"),
                 bg=T["BG"], fg=T["TEXT"]).pack(side="left")
        self.task_count_lbl=tk.Label(hdr, text="", font=("Segoe UI",9),
                                     bg=T["BG"], fg=T["TEXT2"])
        self.task_count_lbl.pack(side="left", padx=8)
        tk.Button(hdr, text="🗑 Clear Done", font=("Segoe UI",8), bg=T["CARD"],
                  fg=T["RED"], relief="flat", cursor="hand2", padx=8, pady=4,
                  command=self.delete_done).pack(side="right", padx=4)
        tk.Button(hdr, text="📥 Import", font=("Segoe UI",8), bg=T["CARD"],
                  fg=T["ACCENT"], relief="flat", cursor="hand2", padx=8, pady=4,
                  command=self.import_excel).pack(side="right", padx=4)
        tk.Button(hdr, text="📊 Export Excel", font=("Segoe UI",8), bg=T["CARD"],
                  fg=T["GREEN"], relief="flat", cursor="hand2", padx=8, pady=4,
                  command=self.export_excel).pack(side="right", padx=4)

        # Legend + filter badge
        lfr=tk.Frame(p, bg=T["BG"]); lfr.pack(fill="x", pady=(0,4))
        for col,lbl2 in [(T["GREEN"],"Today"),(T["RED"],"Overdue"),
                         (T["GOLD"],"Due Soon"),(T["PURPLE"],"📞 Call")]:
            tk.Frame(lfr, bg=col, width=8, height=8).pack(side="left", padx=(0,3))
            tk.Label(lfr, text=lbl2, font=("Segoe UI",8),
                     bg=T["BG"], fg=T["TEXT2"]).pack(side="left", padx=(0,10))
        self.filter_badge=tk.Label(lfr, text="", font=("Segoe UI",8),
                                   bg=T["BG"], fg=T["GOLD"])
        self.filter_badge.pack(side="left", padx=8)

        # ── Scrollable task list ──────────────────────────────────────────────
        self.task_scroll=ScrollFrame(p, bg=T["BG"])
        self.task_scroll.pack(fill="both", expand=True)
        self.task_frame=self.task_scroll.inner

    # ── TASK CRUD ─────────────────────────────────────────────────────────────
    def add_task(self):
        title=self.e_title.get().strip()
        if not title: messagebox.showwarning("Missing","Task title is required!"); return
        client=self.e_client.get().strip()
        desc=self.e_desc.get("1.0","end").strip()
        deadline=self.e_deadline.get().strip()
        if deadline:
            try: datetime.strptime(deadline,"%Y-%m-%d %H:%M")
            except: messagebox.showerror("Format Error","Use 📅 calendar!"); return
        agent=self.cb_agent.get(); agent="" if agent=="None" else agent
        task={"id":int(time.time()*1000),"title":title,"client":client,"desc":desc,
              "deadline":deadline,"priority":self.cb_priority.get(),
              "category":self.cb_category.get(),"staff":self.cb_staff.get(),
              "agent":agent,"status":"Pending","created":now_str(),
              "checklist":{item:self.chk_vars[item].get() for item in CHECKLIST_ITEMS},
              "reminded":False,"dl_warned":False,"remind_at":"","is_call":False,"files":[self.file1_var.get(), self.file2_var.get()]}
        self.tasks.insert(0,task); save_json(DATA_FILE,self.tasks)
        self._clear_form(); self.refresh_list()
        messagebox.showinfo("✅ Added",f"Task added:\n{title}")

    def _clear_form(self):
        for w in [self.e_title,self.e_client,self.e_deadline]: w.delete(0,"end")
        self.e_desc.delete("1.0","end")
        self.cb_priority.set("🟡 Medium"); self.cb_category.set("All Work")
        self.cb_staff.set("Self"); self.cb_agent.set("None")
        for v in self.chk_vars.values(): v.set(False)

    def add_call_reminder(self):
        name=self.e_call_name.get().strip()
        if not name: messagebox.showwarning("Missing","Call person name required!"); return
        ct=self.e_call_time.get().strip()
        if not ct: messagebox.showwarning("Missing","Set a reminder time!"); return
        try: datetime.strptime(ct,"%Y-%m-%d %H:%M")
        except: messagebox.showerror("Error","Use 📅 calendar!"); return
        task={"id":int(time.time()*1000),"title":"📞 CALL: "+name,
              "client":name,"desc":"📱 "+self.e_call_number.get().strip()+" | "+self.e_call_note.get().strip(),
              "deadline":ct,"priority":"🔴 High","category":"Other Work",
              "staff":"Self","agent":"","status":"Pending","created":now_str(),
              "checklist":{i:False for i in CHECKLIST_ITEMS},
              "reminded":False,"dl_warned":False,"remind_at":ct,"is_call":True}
        self.tasks.insert(0,task); save_json(DATA_FILE,self.tasks)
        for w in [self.e_call_name,self.e_call_number,self.e_call_note,self.e_call_time]:
            w.delete(0,"end")
        self.refresh_list()
        messagebox.showinfo("📞 Reminder Set","Call reminder added for:\n"+name+"\nAt: "+ct)

    def _add_agent(self):
        name=simpledialog.askstring("Add Agent","Agent Name:")
        if name and name.strip():
            name=name.strip()
            if name not in self.agents: self.agents.append(name); save_json(AGENTS_FILE,self.agents)
            self.cb_agent["values"]=["None"]+self.agents; self.cb_agent.set(name)

    def refresh_list(self):
        T=self.T
        for w in self.task_frame.winfo_children(): w.destroy()
        now=datetime.now(); today=now.strftime("%Y-%m-%d")
        q=self.search_var.get().lower()
        fs=self.filter_status.get(); fp=self.filter_priority.get()
        fcat=self.filter_category.get(); stat_f=self.stat_filter.get()
        sf_active=[s for s,v in self.staff_filter_vars.items() if v.get()]

        def passes(t):
            if fs!="All" and t["status"]!=fs: return False
            if fp!="All" and t["priority"]!=fp: return False
            if fcat!="All" and t.get("category","")!=fcat: return False
            if sf_active and t.get("staff","") not in sf_active: return False
            if q and not any(q in str(t.get(k,"")).lower()
                             for k in ["title","desc","staff","category","client","agent"]): return False
            if stat_f:
                if stat_f in STATUSES and t["status"]!=stat_f: return False
                if stat_f=="today":
                    if not t.get("deadline","").startswith(today): return False
                if stat_f=="overdue":
                    if not t.get("deadline") or t["status"]=="Done": return False
                    try:
                        if datetime.strptime(t["deadline"],"%Y-%m-%d %H:%M")>=now: return False
                    except: return False
            return True

        shown=[t for t in self.tasks if passes(t)]

        # Badge
        badges=[]
        if stat_f: badges.append("📊 "+stat_f.upper())
        if fs!="All": badges.append("Status:"+fs)
        if fp!="All": badges.append("Priority:"+fp)
        if fcat!="All": badges.append("Cat:"+fcat)
        if sf_active: badges.append("Staff:"+",".join(sf_active))
        if q: badges.append("Search:'"+q+"'")
        badge_txt=("🔍 "+(" | ".join(badges))) if badges else ""
        self.filter_badge.config(text=badge_txt)
        try: self.filter_badge_sb.config(text=badge_txt)
        except: pass

        if not shown:
            tk.Label(self.task_frame,
                     text="No tasks found.\nTry clearing filters or add a new task.",
                     font=("Segoe UI",11), bg=T["BG"], fg=T["MUTED"],
                     justify="center").pack(pady=50)
        else:
            for t in shown: self._task_card(t)

        self.task_count_lbl.config(text=f"({len(shown)} of {len(self.tasks)} tasks)")

        # Update stats
        total=len(self.tasks)
        pending=sum(1 for t in self.tasks if t["status"]=="Pending")
        inprog =sum(1 for t in self.tasks if t["status"]=="In Progress")
        done   =sum(1 for t in self.tasks if t["status"]=="Done")
        today_c=sum(1 for t in self.tasks
                    if t.get("deadline","").startswith(today) and t["status"]!="Done")
        try: overdue=sum(1 for t in self.tasks
                         if t.get("deadline") and t["status"]!="Done"
                         and datetime.strptime(t["deadline"],"%Y-%m-%d %H:%M")<now)
        except: overdue=0
        stat_map={"Pending":"PENDING","In Progress":"IN PROG","Done":"DONE",
                  "today":"TODAY","overdue":"OVERDUE","":"TOTAL"}
        active_lbl=stat_map.get(stat_f,"")
        for label,val in [("TOTAL",total),("PENDING",pending),("IN PROG",inprog),
                          ("DONE",done),("TODAY",today_c),("OVERDUE",overdue)]:
            if label in self.stat_btns:
                fr2,lw=self.stat_btns[label]; lw.config(text=str(val))
                fr2.config(highlightthickness=3 if label==active_lbl and stat_f!="" else 0)

        # Staff boxes
        for s,(cnt_lbl,det_lbl) in self.staff_boxes.items():
            st=[t for t in self.tasks if t.get("staff","")==s]
            p2=sum(1 for t in st if t["status"]=="Pending")
            i2=sum(1 for t in st if t["status"]=="In Progress")
            d2=sum(1 for t in st if t["status"]=="Done")
            cnt_lbl.config(text=str(len(st)))
            det_lbl.config(text=f"P:{p2} I:{i2} D:{d2}")

    def _task_card(self, task):
        T=self.T
        now=datetime.now(); today=now.strftime("%Y-%m-%d"); dl=task.get("deadline","")
        overdue=due_today=due_soon=False; is_call=task.get("is_call",False)
        if dl and task["status"]!="Done":
            try:
                dt=datetime.strptime(dl,"%Y-%m-%d %H:%M")
                overdue=dt<now; due_today=dl.startswith(today) and not overdue
                due_soon=not overdue and not due_today and (dt-now).total_seconds()<=86400
            except: pass

        if is_call:              cbg,border=T["CARD2"],T["PURPLE"]
        elif task["status"]=="Done": cbg,border=T["CARD"],T["GREEN"]
        elif overdue:            cbg,border=T["DUE_HL"],T["RED"]
        elif due_today:          cbg,border=T["TODAY_HL"],T["GREEN"]
        elif due_soon:           cbg,border=T["SOON_HL"],T["GOLD"]
        else:                    cbg,border=T["CARD"],T["BORDER"]

        pri_key=task["priority"]
        pc=T.get({"🔴 High":"RED","🟡 Medium":"ORANGE","🟢 Low":"GREEN"}.get(pri_key,"MUTED"),T["MUTED"])

        # Card
        outer=tk.Frame(self.task_frame, bg=T["BG"])
        outer.pack(fill="x", pady=3, padx=2)
        card=tk.Frame(outer, bg=cbg, highlightthickness=1, highlightbackground=border)
        card.pack(fill="x")
        # Left colored bar
        tk.Frame(card, bg=pc, width=4).pack(side="left", fill="y")
        body=tk.Frame(card, bg=cbg); body.pack(side="left", fill="both", expand=True, padx=12, pady=8)

        # Row 1 — Title
        r1=tk.Frame(body, bg=cbg); r1.pack(fill="x")
        tk.Label(r1, text=task["title"], font=("Segoe UI",11,"bold"),
                 bg=cbg, fg=T["TEXT"], anchor="w").pack(side="left")

        # Badges
        def badge(txt, bg, fg=None):
            if not txt: return
            tk.Label(r1, text=" "+txt+" ", font=("Segoe UI",7,"bold"),
                     bg=bg, fg=fg or T["BG"], padx=4, pady=2,
                     relief="flat").pack(side="left", padx=(4,0))

        badge(task["priority"], pc)
        badge(task.get("category",""), T["PURPLE"])
        badge("👤 "+task.get("staff",""), T["MUTED"], T["TEXT"])
        if task.get("agent"): badge("🧑‍💼 "+task["agent"], T["GREEN"])
        if is_call:   badge("📞 CALL", T["PURPLE"])
        if overdue:   badge("⚠ OVERDUE", T["RED"])
        if due_today: badge("📅 TODAY", T["GREEN"])
        if due_soon:  badge("⏰ SOON", T["GOLD"])

        # Row 2 — Client
        if task.get("client"):
            tk.Label(body, text="👨‍💼  "+task["client"],
                     font=("Segoe UI",9,"bold"), bg=cbg,
                     fg=T["ACCENT"], anchor="w").pack(fill="x", pady=(3,0))

        # Row 3 — Desc
        if task.get("desc"):
            tk.Label(body, text=task["desc"], font=("Segoe UI",9),
                     bg=cbg, fg=T["TEXT2"], anchor="w",
                     wraplength=620, justify="left").pack(fill="x", pady=(2,0))

        # Row 4 — Checklist ticks
        chk=task.get("checklist",{})
        done_chk=[k for k,v in chk.items() if v]
        if done_chk:
            clf=tk.Frame(body, bg=cbg); clf.pack(fill="x", pady=(4,0))
            for item in CHECKLIST_ITEMS:
                if chk.get(item):
                    tk.Label(clf, text="✔ "+item, font=("Segoe UI",8),
                             bg=cbg, fg=T["GREEN"]).pack(side="left", padx=(0,10))

        # Row 5 — Meta
        r5=tk.Frame(body, bg=cbg); r5.pack(fill="x", pady=(4,0))
        meta="🕐 "+task["created"]
        if dl: meta+="   ⏰ "+dl
        tk.Label(r5, text=meta, font=("Segoe UI",8),
                 bg=cbg, fg=T["MUTED"]).pack(side="left")

        # Row 6 — Actions
        r6=tk.Frame(body, bg=cbg); r6.pack(fill="x", pady=(6,0))
        sc={"Pending":T["ORANGE"],"In Progress":T["ACCENT"],"Done":T["GREEN"]}.get(task["status"],T["MUTED"])
        tk.Label(r6, text="● "+task["status"], font=("Segoe UI",8,"bold"),
                 bg=cbg, fg=sc).pack(side="left")

        btns=[("▶ Start","In Progress",T["ACCENT"]),
              ("✔ Done","Done",T["GREEN"])]
        for txt,st,col in btns:
            tk.Button(r6, text=txt, font=("Segoe UI",8), bg=cbg, fg=col,
                      relief="flat", cursor="hand2", padx=6,
                      command=lambda s=st,t=task:self.set_status(t,s)
                      ).pack(side="left", padx=(8,0))

        for txt,cmd,col in [("✎ Edit",lambda t=task:self.edit_task(t),T["TEXT2"]),
                            ("🔔",lambda t=task:self.set_reminder(t),T["GOLD"]),
                            ("✖",lambda t=task:self.delete_task(t),T["RED"])]:
            tk.Button(r6, text=txt, font=("Segoe UI",8), bg=cbg, fg=col,
                      relief="flat", cursor="hand2", padx=6,
                      command=cmd).pack(side="left", padx=(8,0))

    def set_status(self, task, status):
        task["status"]=status; save_json(DATA_FILE,self.tasks); self.refresh_list()

    def delete_task(self, task):
        if messagebox.askyesno("Delete","Delete '"+task["title"]+"'?"):
            self.tasks.remove(task); save_json(DATA_FILE,self.tasks); self.refresh_list()

    def delete_done(self):
        done=[t for t in self.tasks if t["status"]=="Done"]
        if not done: messagebox.showinfo("Info","No completed tasks."); return
        if messagebox.askyesno("Clear Done","Remove "+str(len(done))+" completed task(s)?"):
            self.tasks=[t for t in self.tasks if t["status"]!="Done"]
            save_json(DATA_FILE,self.tasks); self.refresh_list()

    def edit_task(self, task):
        T=self.T
        win=tk.Toplevel(self)
        win.title("✎ Edit — "+task.get("title","")[:40])
        win.configure(bg=T["PANEL"]); win.geometry("600x720")
        win.resizable(True,True); win.grab_set()

        sf=ScrollFrame(win, bg=T["PANEL"]); sf.pack(fill="both", expand=True)
        fr=sf.inner

        def L(txt):
            tk.Label(fr,text=txt,font=("Segoe UI",8),bg=T["PANEL"],
                     fg=T["TEXT2"]).pack(anchor="w",padx=16,pady=(8,0))
        def E(val=""):
            e=tk.Entry(fr,font=("Segoe UI",10),bg=T["CARD"],fg=T["TEXT"],
                       insertbackground=T["ACCENT"],relief="flat",bd=0,
                       highlightthickness=1,highlightbackground=T["BORDER"])
            e.pack(fill="x",padx=16,pady=(2,0)); e.insert(0,val); return e
        def C(vals,val):
            c=ttk.Combobox(fr,values=vals,state="readonly",font=("Segoe UI",10))
            c.set(val); c.pack(fill="x",padx=16,pady=(2,6)); return c

        tk.Label(fr,text="✎  EDIT TASK",font=("Segoe UI",12,"bold"),
                 bg=T["PANEL"],fg=T["ACCENT"]).pack(pady=(14,2))
        tk.Frame(fr,bg=T["BORDER"],height=1).pack(fill="x",padx=16,pady=4)

        L("Task Title ★"); et=E(task.get("title",""))
        L("Client / Party Name"); ec=E(task.get("client",""))
        L("Description")
        ed2=tk.Text(fr,font=("Segoe UI",9),bg=T["CARD"],fg=T["TEXT"],
                    insertbackground=T["ACCENT"],relief="flat",bd=0,
                    highlightthickness=1,highlightbackground=T["BORDER"],height=3,wrap="word")
        ed2.pack(fill="x",padx=16,pady=(2,6)); ed2.insert("1.0",task.get("desc",""))

        L("Deadline")
        df=tk.Frame(fr,bg=T["PANEL"]); df.pack(fill="x",padx=16,pady=(2,6))
        ed=tk.Entry(df,font=("Segoe UI",10),bg=T["CARD"],fg=T["TEXT"],
                    insertbackground=T["ACCENT"],relief="flat",bd=0,
                    highlightthickness=1,highlightbackground=T["BORDER"])
        ed.pack(side="left",fill="x",expand=True); ed.insert(0,task.get("deadline",""))
        tk.Button(df,text="📅",font=("Segoe UI",11),bg=T["CARD"],fg=T["GOLD"],
                  relief="flat",cursor="hand2",
                  command=lambda:CalendarPicker(win,
                      lambda v:(ed.delete(0,"end"),ed.insert(0,v)),T)).pack(side="left",padx=4)

        tk.Frame(fr,bg=T["BORDER"],height=1).pack(fill="x",padx=16,pady=6)

        # Staff transfer — radio buttons
        tk.Label(fr,text="👤  TRANSFER STAFF",font=("Segoe UI",10,"bold"),
                 bg=T["PANEL"],fg=T["GOLD"]).pack(anchor="w",padx=16)
        tk.Label(fr,text="Current: "+task.get("staff","Self"),font=("Segoe UI",8),
                 bg=T["PANEL"],fg=T["ACCENT"]).pack(anchor="w",padx=16,pady=(0,4))
        self._staff_var=tk.StringVar(value=task.get("staff","Self"))
        sc2=[T["ACCENT"],T["GREEN"],T["ORANGE"],T["PURPLE"],T["GOLD"],T["RED"],T["PINK"]]
        srow=tk.Frame(fr,bg=T["PANEL"]); srow.pack(fill="x",padx=16,pady=(0,8))
        for i,s in enumerate(STAFF):
            col=sc2[i%len(sc2)]
            is_sel=(s==task.get("staff","Self"))
            bf=tk.Frame(srow,bg=T["CARD"],highlightthickness=2,
                        highlightbackground=col if is_sel else T["BORDER"])
            bf.pack(side="left",expand=True,fill="x",padx=2)
            rb=tk.Radiobutton(bf,text=s,variable=self._staff_var,value=s,
                              font=("Segoe UI",8,"bold"),bg=T["CARD"],fg=col,
                              selectcolor=T["CARD"],activebackground=T["CARD"],
                              indicatoron=False,relief="flat",cursor="hand2",pady=6)
            rb.pack(fill="x")
            def upd(bf=bf,col=col,s=s,*a):
                bf.config(highlightbackground=col if self._staff_var.get()==s else T["BORDER"])
            self._staff_var.trace_add("write",upd)

        tk.Frame(fr,bg=T["BORDER"],height=1).pack(fill="x",padx=16,pady=4)
        L("Status");   cs=C(STATUSES,task["status"])
        L("Priority"); cp=C(list(PRIORITIES.keys()),task["priority"])
        L("Category"); cc=C(CATEGORIES,task.get("category","Agreement"))
        L("Agent")
        ca=ttk.Combobox(fr,values=["None"]+self.agents,font=("Segoe UI",10))
        ca.set(task.get("agent","None") or "None"); ca.pack(fill="x",padx=16,pady=(2,6))

        tk.Frame(fr,bg=T["BORDER"],height=1).pack(fill="x",padx=16,pady=4)
        tk.Label(fr,text="✅  CHECKLIST",font=("Segoe UI",10,"bold"),
                 bg=T["PANEL"],fg=T["GREEN"]).pack(anchor="w",padx=16,pady=(4,4))
        cv3={}; chkd=task.get("checklist",{})
        cgrid=tk.Frame(fr,bg=T["PANEL"]); cgrid.pack(fill="x",padx=20,pady=2)
        for i,item in enumerate(CHECKLIST_ITEMS):
            var=tk.BooleanVar(value=chkd.get(item,False)); cv3[item]=var
            tk.Checkbutton(cgrid,text=item,variable=var,font=("Segoe UI",9),
                           bg=T["PANEL"],fg=T["TEXT"],selectcolor=T["ACCENT"],
                           activebackground=T["PANEL"]).grid(
                           row=i//2,column=i%2,sticky="w",padx=4,pady=2)

        tk.Frame(fr,bg=T["BORDER"],height=1).pack(fill="x",padx=16,pady=8)

        def save():
            old_staff=task.get("staff","Self")
            new_staff=self._staff_var.get()
            task["title"]=et.get().strip() or task["title"]
            task["client"]=ec.get().strip()
            task["desc"]=ed2.get("1.0","end").strip()
            task["deadline"]=ed.get().strip()
            task["status"]=cs.get(); task["priority"]=cp.get()
            task["category"]=cc.get(); task["staff"]=new_staff
            av=ca.get(); task["agent"]="" if av=="None" else av
            task["checklist"]={item:cv3[item].get() for item in CHECKLIST_ITEMS}
            save_json(DATA_FILE,self.tasks); self.refresh_list()
            if new_staff!=old_staff:
                messagebox.showinfo("✅ Transferred",
                    "Task transferred!\nFrom: "+old_staff+"\nTo: "+new_staff)
            win.destroy()

        tk.Button(fr,text="💾  SAVE CHANGES",font=("Segoe UI",11,"bold"),
                  bg=T["ACCENT"],fg=T["BG"],relief="flat",cursor="hand2",pady=10,
                  command=save).pack(fill="x",padx=16,pady=(0,16))

    def set_reminder(self, task):
        m=simpledialog.askinteger("🔔 Reminder","Remind in how many minutes?",
                                  minvalue=1,maxvalue=1440)
        if m:
            task["remind_at"]=(datetime.now()+timedelta(minutes=m)).strftime("%Y-%m-%d %H:%M")
            task["reminded"]=False; save_json(DATA_FILE,self.tasks)
            messagebox.showinfo("✅ Set","Reminder set for "+str(m)+" min\n"+task["title"])

    def clear_filters(self):
        self.filter_status.set("All"); self.filter_priority.set("All")
        self.filter_category.set("All"); self.search_var.set("")
        self.stat_filter.set("")
        for v in self.staff_filter_vars.values(): v.set(False)

    def export_excel(self):
        if not EXCEL_OK:
            messagebox.showerror("Missing","Run: pip install openpyxl"); return
        path=os.path.join(os.path.expanduser("~"),"Desktop",
            "SSAssociates_"+datetime.now().strftime("%Y%m%d_%H%M%S")+".xlsx")
        try:
            wb=openpyxl.Workbook(); ws=wb.active; ws.title="Tasks"
            ws.merge_cells("A1:R1"); ws["A1"]="S S ASSOCIATES LEGAL TECH LLP"
            ws["A1"].font=Font(bold=True,size=14,color="F5A623")
            ws["A1"].fill=PatternFill("solid",fgColor="0A0C12")
            ws["A1"].alignment=Alignment(horizontal="center"); ws.row_dimensions[1].height=30
            ws.merge_cells("A2:R2"); ws["A2"]="Exported: "+now_str()+" | Total: "+str(len(self.tasks))
            ws["A2"].font=Font(size=9,color="8899BB")
            ws["A2"].fill=PatternFill("solid",fgColor="0E1120")
            ws["A2"].alignment=Alignment(horizontal="center")
            hdrs=["#","Title","Client","Agent","Category","Staff","Priority","Status",
                  "Deadline","Created","Description","Done Items","Agreement","Sale Deed",
                  "CIDCO Doc","CIDCO Transfer","CIDCO Mortgage","Other Work","Heirship","Court Work"]
            for col,h in enumerate(hdrs,1):
                c=ws.cell(row=3,column=col,value=h)
                c.fill=PatternFill("solid",fgColor="00D4FF")
                c.font=Font(bold=True,color="080B12",size=10)
                c.alignment=Alignment(horizontal="center")
            sc_map={"Done":"00F593","In Progress":"C77DFF","Pending":"FF8C00"}
            pc_map={"🔴 High":"FF3366","🟡 Medium":"FF8C00","🟢 Low":"00F593"}
            for i,t in enumerate(self.tasks):
                row=i+4; chk=t.get("checklist",{})
                dc=sum(1 for v in chk.values() if v)
                vals=[i+1,t["title"],t.get("client",""),t.get("agent",""),
                      t.get("category",""),t.get("staff",""),t["priority"],
                      t["status"],t.get("deadline",""),t["created"],t.get("desc",""),
                      str(dc)+"/"+str(len(CHECKLIST_ITEMS)),
                      "✔" if chk.get("Agreement") else "",
                      "✔" if chk.get("Sale Deed / Soc Doc") else "",
                      "✔" if chk.get("CIDCO Doc") else "",
                      "✔" if chk.get("CIDCO Transfer") else "",
                      "✔" if chk.get("CIDCO Mortgage") else "",
                      "✔" if chk.get("Other Work") else "",
                      "✔" if chk.get("Heirship Matters") else "",
                      "✔" if chk.get("Other Court Work") else ""]
                bg="141828" if i%2==0 else "1A1F30"
                for col,val in enumerate(vals,1):
                    c=ws.cell(row=row,column=col,value=val)
                    c.fill=PatternFill("solid",fgColor=bg)
                    c.font=Font(color="EEF2FF",size=9)
                    c.alignment=Alignment(horizontal="center",wrap_text=True)
                if sc_map.get(t["status"]):
                    ws.cell(row=row,column=8).font=Font(color=sc_map[t["status"]],bold=True,size=9)
                if pc_map.get(t["priority"]):
                    ws.cell(row=row,column=7).font=Font(color=pc_map[t["priority"]],bold=True,size=9)
            for col,w in enumerate([4,28,20,14,16,12,12,14,18,18,25,10,10,12,10,14,14,10,10,12],1):
                ws.column_dimensions[openpyxl.utils.get_column_letter(col)].width=w
            ws.freeze_panes="A4"; wb.save(path)
            messagebox.showinfo("✅ Exported","Saved to Desktop:\n"+os.path.basename(path))
        except Exception as e: messagebox.showerror("Error",str(e))

    def import_excel(self):
        if not EXCEL_OK:
            messagebox.showerror("Missing","Run: pip install openpyxl"); return
        from tkinter import filedialog
        path=filedialog.askopenfilename(title="Select Excel File",
            filetypes=[("Excel","*.xlsx *.xls"),("All","*.*")])
        if not path: return
        try:
            wb=openpyxl.load_workbook(path); ws=wb.active
            header_row=None; headers=[]
            for ridx,row in enumerate(ws.iter_rows(values_only=True),1):
                if row and any(str(c).strip().upper() in ["TITLE","STATUS"] for c in row if c):
                    header_row=ridx
                    headers=[str(c).strip().lower() if c else "" for c in row]; break
            if not header_row:
                messagebox.showerror("Error","Header row not found."); return
            def col(n):
                for i,h in enumerate(headers):
                    if n in h: return i
                return None
            tc=col("title"); sc=col("status"); pc=col("priority")
            catc=col("category"); stc=col("staff"); dlc=col("deadline")
            dc=col("description"); cc=col("client"); ac=col("agent")
            if tc is None: messagebox.showerror("Error","Title column not found."); return
            existing={t["title"].strip().lower() for t in self.tasks}
            added=skipped=0
            for row in ws.iter_rows(min_row=header_row+1,values_only=True):
                if not row or not row[tc]: continue
                title=str(row[tc]).strip()
                if not title or title.isdigit(): continue
                if title.lower() in existing: skipped+=1; continue
                def gv(c):
                    if c is None or c>=len(row) or not row[c]: return ""
                    s=str(row[c]).strip()
                    return "" if s in ["None","nan"] else s
                task={"id":int(time.time()*1000)+added,"title":title,
                      "client":gv(cc),"desc":gv(dc),
                      "deadline":gv(dlc) if gv(dlc) else "",
                      "priority":gv(pc) if gv(pc) in PRIORITIES else "🟡 Medium",
                      "category":gv(catc) if gv(catc) in CATEGORIES else "Other Work",
                      "staff":gv(stc) if gv(stc) in STAFF else "Self",
                      "agent":gv(ac),"status":gv(sc) if gv(sc) in STATUSES else "Pending",
                      "created":now_str(),
                      "checklist":{item:False for item in CHECKLIST_ITEMS},
                      "reminded":False,"dl_warned":False,"remind_at":"","is_call":False}
                self.tasks.append(task); existing.add(title.lower())
                added+=1; time.sleep(0.001)
            save_json(DATA_FILE,self.tasks); self.refresh_list()
            messagebox.showinfo("✅ Import Done",
                "Imported: "+str(added)+" tasks\nSkipped (duplicate): "+str(skipped))
        except Exception as e: messagebox.showerror("Import Error",str(e))

    def refresh_clock(self):
        self.clock_lbl.config(text=datetime.now().strftime("📅 %d %b %Y   🕐 %H:%M:%S"))
        self.after(1000,self.refresh_clock)

    def _reminder_loop(self):
        while True:
            time.sleep(30); now=datetime.now(); changed=False
            for task in self.tasks:
                ra=task.get("remind_at","")
                if ra and not task.get("reminded"):
                    try:
                        if now>=datetime.strptime(ra,"%Y-%m-%d %H:%M"):
                            task["reminded"]=True; changed=True; beep()
                            if task.get("is_call"):
                                self.after(0,lambda t=task:messagebox.showinfo(
                                    "📞 CALL REMINDER",
                                    "S S ASSOCIATES\n\nCALL: "+t.get("client",t["title"])+"\n"+t.get("desc","")))
                            else:
                                self.after(0,lambda t=task:messagebox.showinfo(
                                    "🔔 REMINDER",
                                    "S S ASSOCIATES\n\nTask: "+t["title"]+"\nStaff: "+t.get("staff","")))
                    except: pass
                dl=task.get("deadline","")
                if dl and task["status"]!="Done" and not task.get("dl_warned"):
                    try:
                        dt=datetime.strptime(dl,"%Y-%m-%d %H:%M")
                        diff=(dt-now).total_seconds()
                        if 0<diff<=900:
                            task["dl_warned"]=True; changed=True; beep()
                            self.after(0,lambda t=task,d=dt:messagebox.showwarning(
                                "⏰ DEADLINE",
                                "Task: "+t["title"]+"\nDue: "+d.strftime("%H:%M")+"\n\n~15 min left!"))
                    except: pass
            if changed: save_json(DATA_FILE,self.tasks)

if __name__=="__main__":
    app=SSAssociates(); app.mainloop()
