import tkinter as tk
from tkinter import ttk, messagebox, simpledialog
import json
import os
import threading
import time
from datetime import datetime, timedelta
import winsound
import sys

# ── Data file path ────────────────────────────────────────────────────────────
DATA_FILE = os.path.join(os.path.expanduser("~"), "WorkManager_tasks.json")

# ── Colour palette (dark digital theme) ───────────────────────────────────────
BG        = "#0d0f14"
PANEL     = "#141720"
CARD      = "#1a1e2b"
ACCENT    = "#00d4ff"
ACCENT2   = "#7b5ea7"
GREEN     = "#00e676"
ORANGE    = "#ff9800"
RED       = "#ff3d3d"
MUTED     = "#4a5066"
TEXT      = "#e8eaf6"
TEXT2     = "#9ba3be"
BORDER    = "#252a3a"
FONT_MAIN = ("Consolas", 11)
FONT_HEAD = ("Consolas", 14, "bold")
FONT_BIG  = ("Consolas", 22, "bold")
FONT_SMALL= ("Consolas", 9)

PRIORITIES = {"🔴 High": RED, "🟡 Medium": ORANGE, "🟢 Low": GREEN}
STATUSES   = ["Pending", "In Progress", "Done"]

# ── Helpers ───────────────────────────────────────────────────────────────────
def load_tasks():
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return []

def save_tasks(tasks):
    with open(DATA_FILE, "w") as f:
        json.dump(tasks, f, indent=2)

def now_str():
    return datetime.now().strftime("%Y-%m-%d %H:%M")

def beep():
    try:
        winsound.MessageBeep(winsound.MB_ICONEXCLAMATION)
    except Exception:
        pass

# ── Main Application ──────────────────────────────────────────────────────────
class WorkManager(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("⚡ WorkManager Pro")
        self.geometry("1100x700")
        self.minsize(900, 600)
        self.configure(bg=BG)
        self.resizable(True, True)

        self.tasks = load_tasks()
        self.filter_status = tk.StringVar(value="All")
        self.filter_priority = tk.StringVar(value="All")
        self.search_var = tk.StringVar()
        self.search_var.trace("w", lambda *a: self.refresh_list())

        self._build_ui()
        self.refresh_list()
        self.refresh_clock()
        self._start_reminder_thread()

    # ── UI BUILD ─────────────────────────────────────────────────────────────
    def _build_ui(self):
        # Top bar
        topbar = tk.Frame(self, bg=PANEL, height=60)
        topbar.pack(fill="x", side="top")
        topbar.pack_propagate(False)

        tk.Label(topbar, text="⚡ WORK MANAGER PRO", font=FONT_HEAD,
                 bg=PANEL, fg=ACCENT).pack(side="left", padx=20, pady=10)

        self.clock_lbl = tk.Label(topbar, text="", font=FONT_MAIN,
                                  bg=PANEL, fg=ACCENT2)
        self.clock_lbl.pack(side="right", padx=20)

        # Stats bar
        stats_bar = tk.Frame(self, bg=BG)
        stats_bar.pack(fill="x", padx=16, pady=(10, 0))
        self.stat_total   = self._stat_card(stats_bar, "TOTAL",    "0", ACCENT)
        self.stat_pending = self._stat_card(stats_bar, "PENDING",  "0", ORANGE)
        self.stat_inprog  = self._stat_card(stats_bar, "IN PROG",  "0", ACCENT2)
        self.stat_done    = self._stat_card(stats_bar, "DONE",     "0", GREEN)
        self.stat_overdue = self._stat_card(stats_bar, "OVERDUE",  "0", RED)

        # Main layout
        main = tk.Frame(self, bg=BG)
        main.pack(fill="both", expand=True, padx=16, pady=10)

        # Left sidebar (add/filter)
        sidebar = tk.Frame(main, bg=PANEL, width=280)
        sidebar.pack(side="left", fill="y", padx=(0,10))
        sidebar.pack_propagate(False)
        self._build_sidebar(sidebar)

        # Right task list
        right = tk.Frame(main, bg=BG)
        right.pack(side="left", fill="both", expand=True)
        self._build_task_panel(right)

    def _stat_card(self, parent, label, value, color):
        frame = tk.Frame(parent, bg=CARD, bd=0, highlightthickness=1,
                         highlightbackground=color)
        frame.pack(side="left", expand=True, fill="x", padx=4, pady=2)
        tk.Label(frame, text=label, font=FONT_SMALL, bg=CARD,
                 fg=TEXT2).pack(pady=(8,0))
        lbl = tk.Label(frame, text=value, font=FONT_BIG, bg=CARD, fg=color)
        lbl.pack(pady=(0,8))
        return lbl

    def _build_sidebar(self, parent):
        tk.Label(parent, text="+ ADD TASK", font=FONT_HEAD,
                 bg=PANEL, fg=ACCENT).pack(pady=(16,8))

        self.e_title    = self._input(parent, "Task Title *")
        self.e_desc     = self._input(parent, "Description", height=3)
        self.e_deadline = self._input(parent, "Deadline  (YYYY-MM-DD HH:MM)")

        tk.Label(parent, text="Priority", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14)
        self.cb_priority = ttk.Combobox(parent, values=list(PRIORITIES.keys()),
                                        state="readonly", font=FONT_MAIN)
        self.cb_priority.set("🟡 Medium")
        self.cb_priority.pack(fill="x", padx=14, pady=(0,6))

        tk.Label(parent, text="Category", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14)
        self.e_category = ttk.Combobox(parent,
            values=["Work","Meeting","Urgent","Research","Personal","Other"],
            font=FONT_MAIN)
        self.e_category.set("Work")
        self.e_category.pack(fill="x", padx=14, pady=(0,10))

        btn = tk.Button(parent, text="⊕  ADD TASK", font=FONT_HEAD,
                        bg=ACCENT, fg=BG, relief="flat", cursor="hand2",
                        activebackground="#00b8d9", command=self.add_task)
        btn.pack(fill="x", padx=14, pady=4)

        # Divider
        tk.Frame(parent, bg=BORDER, height=1).pack(fill="x", padx=14, pady=14)

        # Filters
        tk.Label(parent, text="FILTERS", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14)

        tk.Label(parent, text="Status", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14, pady=(6,0))
        ttk.Combobox(parent, textvariable=self.filter_status,
                     values=["All"]+STATUSES, state="readonly",
                     font=FONT_SMALL).pack(fill="x", padx=14, pady=(0,4))
        self.filter_status.trace("w", lambda *a: self.refresh_list())

        tk.Label(parent, text="Priority", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14)
        ttk.Combobox(parent, textvariable=self.filter_priority,
                     values=["All"]+list(PRIORITIES.keys()), state="readonly",
                     font=FONT_SMALL).pack(fill="x", padx=14, pady=(0,4))
        self.filter_priority.trace("w", lambda *a: self.refresh_list())

        # Search
        tk.Label(parent, text="Search", font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14, pady=(6,0))
        tk.Entry(parent, textvariable=self.search_var, font=FONT_SMALL,
                 bg=CARD, fg=TEXT, insertbackground=ACCENT,
                 relief="flat", bd=4).pack(fill="x", padx=14, pady=(0,6))

        tk.Button(parent, text="✖  CLEAR FILTERS", font=FONT_SMALL,
                  bg=CARD, fg=TEXT2, relief="flat", cursor="hand2",
                  command=self.clear_filters).pack(fill="x", padx=14, pady=2)

    def _input(self, parent, placeholder, height=1):
        tk.Label(parent, text=placeholder, font=FONT_SMALL,
                 bg=PANEL, fg=TEXT2).pack(anchor="w", padx=14, pady=(6,0))
        if height == 1:
            w = tk.Entry(parent, font=FONT_MAIN, bg=CARD, fg=TEXT,
                         insertbackground=ACCENT, relief="flat", bd=4)
        else:
            w = tk.Text(parent, font=FONT_MAIN, bg=CARD, fg=TEXT,
                        insertbackground=ACCENT, relief="flat", bd=4,
                        height=height, wrap="word")
        w.pack(fill="x", padx=14, pady=(0,2))
        return w

    def _build_task_panel(self, parent):
        # Search header row
        header = tk.Frame(parent, bg=BG)
        header.pack(fill="x", pady=(0,6))
        tk.Label(header, text="TASK LIST", font=FONT_HEAD,
                 bg=BG, fg=TEXT).pack(side="left")
        tk.Button(header, text="🗑 Delete Done", font=FONT_SMALL,
                  bg=CARD, fg=RED, relief="flat", cursor="hand2",
                  command=self.delete_done).pack(side="right", padx=4)
        tk.Button(header, text="📤 Export", font=FONT_SMALL,
                  bg=CARD, fg=ACCENT2, relief="flat", cursor="hand2",
                  command=self.export_tasks).pack(side="right", padx=4)

        # Scrollable canvas
        outer = tk.Frame(parent, bg=BG)
        outer.pack(fill="both", expand=True)

        self.canvas = tk.Canvas(outer, bg=BG, highlightthickness=0)
        scrollbar = ttk.Scrollbar(outer, orient="vertical",
                                  command=self.canvas.yview)
        self.canvas.configure(yscrollcommand=scrollbar.set)
        scrollbar.pack(side="right", fill="y")
        self.canvas.pack(side="left", fill="both", expand=True)

        self.task_frame = tk.Frame(self.canvas, bg=BG)
        self.canvas_window = self.canvas.create_window(
            (0,0), window=self.task_frame, anchor="nw")

        self.task_frame.bind("<Configure>", self._on_frame_configure)
        self.canvas.bind("<Configure>", self._on_canvas_configure)
        self.canvas.bind_all("<MouseWheel>",
            lambda e: self.canvas.yview_scroll(-1*(e.delta//120), "units"))

    def _on_frame_configure(self, event):
        self.canvas.configure(scrollregion=self.canvas.bbox("all"))

    def _on_canvas_configure(self, event):
        self.canvas.itemconfig(self.canvas_window, width=event.width)

    # ── TASKS ────────────────────────────────────────────────────────────────
    def add_task(self):
        title = self.e_title.get().strip()
        if not title:
            messagebox.showwarning("Missing", "Task title is required!")
            return
        desc = self.e_desc.get("1.0","end").strip() if isinstance(
            self.e_desc, tk.Text) else self.e_desc.get().strip()
        deadline = self.e_deadline.get().strip()
        if deadline:
            try:
                datetime.strptime(deadline, "%Y-%m-%d %H:%M")
            except ValueError:
                messagebox.showerror("Format Error",
                    "Deadline must be YYYY-MM-DD HH:MM")
                return
        task = {
            "id": int(time.time()*1000),
            "title": title,
            "desc": desc,
            "deadline": deadline,
            "priority": self.cb_priority.get(),
            "category": self.e_category.get(),
            "status": "Pending",
            "created": now_str(),
            "reminded": False
        }
        self.tasks.insert(0, task)
        save_tasks(self.tasks)
        self._clear_form()
        self.refresh_list()

    def _clear_form(self):
        self.e_title.delete(0, "end")
        self.e_desc.delete("1.0", "end")
        self.e_deadline.delete(0, "end")
        self.cb_priority.set("🟡 Medium")
        self.e_category.set("Work")

    def refresh_list(self):
        for w in self.task_frame.winfo_children():
            w.destroy()

        q      = self.search_var.get().lower()
        fstat  = self.filter_status.get()
        fpri   = self.filter_priority.get()
        shown  = [t for t in self.tasks
                  if (fstat == "All" or t["status"] == fstat)
                  and (fpri  == "All" or t["priority"] == fpri)
                  and (not q or q in t["title"].lower()
                             or q in t.get("desc","").lower()
                             or q in t.get("category","").lower())]

        if not shown:
            tk.Label(self.task_frame, text="No tasks found.",
                     font=FONT_MAIN, bg=BG, fg=MUTED).pack(pady=40)
        else:
            for task in shown:
                self._task_card(task)

        # Stats
        total   = len(self.tasks)
        pending = sum(1 for t in self.tasks if t["status"]=="Pending")
        inprog  = sum(1 for t in self.tasks if t["status"]=="In Progress")
        done    = sum(1 for t in self.tasks if t["status"]=="Done")
        now     = datetime.now()
        overdue = sum(1 for t in self.tasks
                      if t.get("deadline") and t["status"]!="Done"
                      and datetime.strptime(t["deadline"],"%Y-%m-%d %H:%M") < now)
        self.stat_total.config(text=str(total))
        self.stat_pending.config(text=str(pending))
        self.stat_inprog.config(text=str(inprog))
        self.stat_done.config(text=str(done))
        self.stat_overdue.config(text=str(overdue))

    def _task_card(self, task):
        pri_color = PRIORITIES.get(task["priority"], MUTED)
        now = datetime.now()
        overdue = False
        if task.get("deadline") and task["status"] != "Done":
            try:
                dl = datetime.strptime(task["deadline"], "%Y-%m-%d %H:%M")
                overdue = dl < now
            except Exception:
                pass

        border_color = RED if overdue else (GREEN if task["status"]=="Done"
                       else BORDER)

        card = tk.Frame(self.task_frame, bg=CARD, bd=0,
                        highlightthickness=1,
                        highlightbackground=border_color)
        card.pack(fill="x", pady=4, padx=2)

        # Left accent bar
        tk.Frame(card, bg=pri_color, width=4).pack(side="left", fill="y")

        body = tk.Frame(card, bg=CARD)
        body.pack(side="left", fill="both", expand=True, padx=10, pady=8)

        # Row 1 – title + badges
        row1 = tk.Frame(body, bg=CARD)
        row1.pack(fill="x")
        tk.Label(row1, text=task["title"], font=FONT_HEAD,
                 bg=CARD, fg=TEXT, anchor="w").pack(side="left")
        self._badge(row1, task["priority"], pri_color)
        self._badge(row1, task["category"], ACCENT2)
        if overdue:
            self._badge(row1, "OVERDUE", RED)

        # Row 2 – desc
        if task.get("desc"):
            tk.Label(body, text=task["desc"], font=FONT_SMALL,
                     bg=CARD, fg=TEXT2, anchor="w",
                     wraplength=500, justify="left").pack(fill="x", pady=(2,0))

        # Row 3 – meta
        row3 = tk.Frame(body, bg=CARD)
        row3.pack(fill="x", pady=(4,0))
        created = f"🕐 Created: {task['created']}"
        deadline_txt = (f"  ⏰ Due: {task['deadline']}" if task.get("deadline")
                        else "")
        tk.Label(row3, text=created+deadline_txt, font=FONT_SMALL,
                 bg=CARD, fg=MUTED).pack(side="left")

        # Row 4 – status + actions
        row4 = tk.Frame(body, bg=CARD)
        row4.pack(fill="x", pady=(6,0))

        status_colors = {"Pending":ORANGE, "In Progress":ACCENT, "Done":GREEN}
        s_color = status_colors.get(task["status"], MUTED)
        tk.Label(row4, text=f"● {task['status']}", font=FONT_SMALL,
                 bg=CARD, fg=s_color).pack(side="left")

        # Action buttons
        for lbl, cmd in [
            ("▶ Start",    lambda t=task: self.set_status(t,"In Progress")),
            ("✔ Done",     lambda t=task: self.set_status(t,"Done")),
            ("✎ Edit",     lambda t=task: self.edit_task(t)),
            ("🔔 Remind",  lambda t=task: self.set_reminder(t)),
            ("✖ Delete",   lambda t=task: self.delete_task(t)),
        ]:
            col = RED if lbl=="✖ Delete" else ACCENT if "Done" in lbl else TEXT2
            tk.Button(row4, text=lbl, font=FONT_SMALL, bg=CARD, fg=col,
                      relief="flat", cursor="hand2", command=cmd,
                      activebackground=BORDER).pack(side="left", padx=(6,0))

    def _badge(self, parent, text, color):
        tk.Label(parent, text=f" {text} ", font=FONT_SMALL,
                 bg=color, fg=BG, relief="flat",
                 padx=4, pady=1).pack(side="left", padx=4)

    def set_status(self, task, status):
        task["status"] = status
        save_tasks(self.tasks)
        self.refresh_list()

    def delete_task(self, task):
        if messagebox.askyesno("Delete", f"Delete '{task['title']}'?"):
            self.tasks.remove(task)
            save_tasks(self.tasks)
            self.refresh_list()

    def delete_done(self):
        done = [t for t in self.tasks if t["status"]=="Done"]
        if not done:
            messagebox.showinfo("Info","No completed tasks to remove.")
            return
        if messagebox.askyesno("Clear Done",
                               f"Remove {len(done)} completed task(s)?"):
            self.tasks = [t for t in self.tasks if t["status"]!="Done"]
            save_tasks(self.tasks)
            self.refresh_list()

    def edit_task(self, task):
        win = tk.Toplevel(self)
        win.title("Edit Task")
        win.configure(bg=PANEL)
        win.geometry("450x380")
        win.grab_set()

        def lbl(txt): tk.Label(win, text=txt, font=FONT_SMALL,
                               bg=PANEL, fg=TEXT2).pack(anchor="w", padx=16, pady=(8,0))
        def entry(val=""):
            e = tk.Entry(win, font=FONT_MAIN, bg=CARD, fg=TEXT,
                         insertbackground=ACCENT, relief="flat", bd=4)
            e.pack(fill="x", padx=16)
            e.insert(0, val)
            return e

        lbl("Title"); e_title = entry(task["title"])
        lbl("Deadline"); e_dead = entry(task.get("deadline",""))
        lbl("Status")
        cb_st = ttk.Combobox(win, values=STATUSES, state="readonly",font=FONT_MAIN)
        cb_st.set(task["status"]); cb_st.pack(fill="x", padx=16)
        lbl("Priority")
        cb_pr = ttk.Combobox(win, values=list(PRIORITIES.keys()),
                             state="readonly", font=FONT_MAIN)
        cb_pr.set(task["priority"]); cb_pr.pack(fill="x", padx=16)

        def save():
            task["title"]    = e_title.get().strip() or task["title"]
            task["deadline"] = e_dead.get().strip()
            task["status"]   = cb_st.get()
            task["priority"] = cb_pr.get()
            save_tasks(self.tasks)
            self.refresh_list()
            win.destroy()

        tk.Button(win, text="💾  SAVE", font=FONT_HEAD, bg=ACCENT,
                  fg=BG, relief="flat", cursor="hand2",
                  command=save).pack(fill="x", padx=16, pady=16)

    def set_reminder(self, task):
        minutes = simpledialog.askinteger(
            "Set Reminder",
            "Remind me in how many minutes?",
            minvalue=1, maxvalue=1440)
        if minutes:
            remind_at = datetime.now() + timedelta(minutes=minutes)
            task["remind_at"] = remind_at.strftime("%Y-%m-%d %H:%M")
            task["reminded"]  = False
            save_tasks(self.tasks)
            messagebox.showinfo("Reminder Set",
                f"✔ Will remind you in {minutes} min about:\n'{task['title']}'")

    def clear_filters(self):
        self.filter_status.set("All")
        self.filter_priority.set("All")
        self.search_var.set("")

    def export_tasks(self):
        path = os.path.join(os.path.expanduser("~"), "Desktop",
                            f"WorkManager_Export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt")
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write("WORK MANAGER EXPORT\n")
                f.write(f"Generated: {now_str()}\n")
                f.write("="*60+"\n\n")
                for t in self.tasks:
                    f.write(f"[{t['status']}] {t['title']}\n")
                    f.write(f"  Priority : {t['priority']}\n")
                    f.write(f"  Category : {t['category']}\n")
                    f.write(f"  Created  : {t['created']}\n")
                    if t.get("deadline"):
                        f.write(f"  Deadline : {t['deadline']}\n")
                    if t.get("desc"):
                        f.write(f"  Notes    : {t['desc']}\n")
                    f.write("\n")
            messagebox.showinfo("Exported", f"Saved to:\n{path}")
        except Exception as e:
            messagebox.showerror("Error", str(e))

    # ── CLOCK ────────────────────────────────────────────────────────────────
    def refresh_clock(self):
        self.clock_lbl.config(
            text=datetime.now().strftime("📅  %a, %d %b %Y   🕐  %H:%M:%S"))
        self.after(1000, self.refresh_clock)

    # ── REMINDER THREAD ──────────────────────────────────────────────────────
    def _start_reminder_thread(self):
        t = threading.Thread(target=self._reminder_loop, daemon=True)
        t.start()

    def _reminder_loop(self):
        while True:
            time.sleep(30)
            now = datetime.now()
            changed = False
            for task in self.tasks:
                # Custom reminder
                remind_at = task.get("remind_at")
                if remind_at and not task.get("reminded"):
                    try:
                        rt = datetime.strptime(remind_at, "%Y-%m-%d %H:%M")
                        if now >= rt:
                            task["reminded"] = True
                            changed = True
                            beep()
                            self.after(0, lambda t=task: messagebox.showinfo(
                                "🔔 REMINDER",
                                f"Task: {t['title']}\n\nDon't forget this task!"))
                    except Exception:
                        pass
                # Deadline warning (15 min before)
                deadline = task.get("deadline")
                if deadline and task["status"] != "Done" and not task.get("dl_warned"):
                    try:
                        dl = datetime.strptime(deadline, "%Y-%m-%d %H:%M")
                        diff = (dl - now).total_seconds()
                        if 0 < diff <= 900:
                            task["dl_warned"] = True
                            changed = True
                            beep()
                            self.after(0, lambda t=task, d=dl: messagebox.showwarning(
                                "⏰ DEADLINE SOON",
                                f"Task: {t['title']}\nDeadline: {d.strftime('%H:%M')}\n\n⚠ Only ~15 minutes left!"))
                    except Exception:
                        pass
            if changed:
                save_tasks(self.tasks)

# ── Entry ─────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app = WorkManager()
    app.mainloop()
