import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { adminAxios, auth, API } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  LogOut, Download, Search, Users, MessageSquare, TrendingUp, Calendar,
  Phone, Mail, RefreshCw, ExternalLink, Trash2,
} from "lucide-react";

const STATUSES = [
  { value: "new", label: "New", color: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
  { value: "contacted", label: "Contacted", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  { value: "qualified", label: "Qualified", color: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
  { value: "converted", label: "Converted", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
  { value: "lost", label: "Lost", color: "bg-zinc-500/20 text-zinc-400 border-zinc-500/40" },
];
const statusMeta = (s) => STATUSES.find((x) => x.value === s) || STATUSES[0];

const fmtDate = (iso) => {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }); }
  catch { return iso; }
};

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="bg-titan-surface border border-white/10 p-5">
      <div className="flex items-center justify-between">
        <div className="text-[10px] tracking-[0.25em] uppercase text-white/55">{label}</div>
        <div className="h-9 w-9 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center">
          <Icon size={16} className="text-titan-red" strokeWidth={1.5} />
        </div>
      </div>
      <div className="font-display text-4xl text-white mt-3 leading-none">{value}</div>
      {hint && <div className="text-xs text-white/45 mt-2">{hint}</div>}
    </div>
  );
}

function StatusBadge({ status }) {
  const m = statusMeta(status || "new");
  return (
    <span data-testid={`lead-status-${status}`} className={`inline-flex items-center px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] border ${m.color}`}>
      {m.label}
    </span>
  );
}

export default function AdminDashboard() {
  const nav = useNavigate();
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [sources, setSources] = useState([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [filters, setFilters] = useState({ q: "", source: "all", status: "all", date_from: "", date_to: "" });
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [activeChat, setActiveChat] = useState(null); // {session_id, messages, lead}
  const [activeLead, setActiveLead] = useState(null);
  const [tab, setTab] = useState("leads");
  const [integrations, setIntegrations] = useState(null);
  const [authed] = useState(() => auth.isLoggedIn());

  const loadStats = useCallback(async () => {
    try {
      const { data } = await adminAxios.get("/admin/stats");
      setStats(data);
    } catch (e) { /* handled by interceptor */ }
  }, []);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.q) params.q = filters.q;
      if (filters.source && filters.source !== "all") params.source = filters.source;
      if (filters.status && filters.status !== "all") params.status = filters.status;
      if (filters.date_from) params.date_from = filters.date_from;
      if (filters.date_to) params.date_to = filters.date_to + "T23:59:59";
      const { data } = await adminAxios.get("/admin/leads", { params });
      setLeads(data.items || []);
      setSources(data.sources || []);
      setTotalLeads(data.total || 0);
    } catch (e) { /* handled by interceptor */ }
    finally { setLoading(false); }
  }, [filters]);

  const loadChats = useCallback(async () => {
    setChatLoading(true);
    try {
      const { data } = await adminAxios.get("/admin/chats");
      setChats(data.items || []);
    } catch (e) { /* handled */ }
    finally { setChatLoading(false); }
  }, []);

  const loadIntegrations = useCallback(async () => {
    try {
      const { data } = await adminAxios.get("/admin/integrations");
      setIntegrations(data);
    } catch (e) { /* handled */ }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadLeads(); }, [loadLeads]);
  useEffect(() => { if (tab === "chats") loadChats(); }, [tab, loadChats]);
  useEffect(() => { if (tab === "integrations") loadIntegrations(); }, [tab, loadIntegrations]);

  const sourcesList = useMemo(() => Array.from(new Set([...(sources || []), "free_assessment_form", "contact_form", "ai_chatbot"])).filter(Boolean), [sources]);

  if (!authed) return <Navigate to="/admin/login" replace />;

  const onLogout = () => {
    auth.clear();
    nav("/admin/login", { replace: true });
  };

  const exportCsv = async () => {
    try {
      const { data } = await adminAxios.get("/admin/leads/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `titan-leads-${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link); link.click(); link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Leads exported");
    } catch (e) { toast.error("Export failed"); }
  };

  const updateStatus = async (lead, status) => {
    try {
      const { data } = await adminAxios.patch(`/admin/leads/${lead.id}`, { status });
      setLeads((cur) => cur.map((l) => (l.id === lead.id ? data : l)));
      if (activeLead?.id === lead.id) setActiveLead(data);
      toast.success(`Marked as ${status}`);
      loadStats();
    } catch (e) { toast.error("Update failed"); }
  };

  const deleteLead = async (lead) => {
    if (!window.confirm(`Delete lead from ${lead.name}? This cannot be undone.`)) return;
    try {
      await adminAxios.delete(`/admin/leads/${lead.id}`);
      setLeads((cur) => cur.filter((l) => l.id !== lead.id));
      setActiveLead(null);
      toast.success("Lead deleted");
      loadStats();
    } catch (e) { toast.error("Delete failed"); }
  };

  const openChat = async (sessionId) => {
    try {
      const { data } = await adminAxios.get(`/admin/chats/${sessionId}`);
      setActiveChat(data);
    } catch (e) { toast.error("Failed to load chat"); }
  };

  const clearFilters = () => setFilters({ q: "", source: "all", status: "all", date_from: "", date_to: "" });

  return (
    <div className="min-h-screen bg-titan-bg text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/85 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-titan-red flex items-center justify-center font-display text-2xl">T</div>
            <div className="leading-none">
              <div className="font-display text-lg tracking-wide">TITAN ADMIN</div>
              <div className="text-[9px] tracking-[0.3em] text-titan-gray uppercase">Lead Console</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/70 hover:text-white">
              <ExternalLink size={14} /> Site
            </a>
            <Button onClick={onLogout} data-testid="admin-logout" variant="outline" className="rounded-none border-white/20 bg-transparent hover:bg-white hover:text-black uppercase tracking-widest text-xs h-9">
              <LogOut size={14} className="mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8" data-testid="admin-stats">
          <StatCard icon={Users} label="Total Leads" value={stats?.total_leads ?? "—"} hint={`${stats?.today_leads ?? 0} today`} />
          <StatCard icon={TrendingUp} label="Converted" value={stats?.by_status?.converted ?? 0} hint={`${stats?.by_status?.qualified ?? 0} qualified`} />
          <StatCard icon={MessageSquare} label="Chat Sessions" value={stats?.chat_sessions ?? 0} hint={`${stats?.chat_leads ?? 0} chat leads`} />
          <StatCard icon={Calendar} label="New (untouched)" value={stats?.by_status?.new ?? 0} hint="Awaiting first contact" />
        </div>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="bg-titan-surface border border-white/10 rounded-none p-1 h-auto">
            <TabsTrigger data-testid="admin-tab-leads" value="leads" className="rounded-none data-[state=active]:bg-titan-red data-[state=active]:text-white text-white/70 uppercase tracking-widest text-xs px-5 py-2">
              Leads ({totalLeads})
            </TabsTrigger>
            <TabsTrigger data-testid="admin-tab-chats" value="chats" className="rounded-none data-[state=active]:bg-titan-red data-[state=active]:text-white text-white/70 uppercase tracking-widest text-xs px-5 py-2">
              Chat Conversations
            </TabsTrigger>
            <TabsTrigger data-testid="admin-tab-integrations" value="integrations" className="rounded-none data-[state=active]:bg-titan-red data-[state=active]:text-white text-white/70 uppercase tracking-widest text-xs px-5 py-2">
              Integrations
            </TabsTrigger>
          </TabsList>

          {/* LEADS TAB */}
          <TabsContent value="leads" className="mt-6">
            {/* Filters */}
            <div className="bg-titan-surface border border-white/10 p-4 mb-4">
              <div className="grid md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                    <Input
                      data-testid="admin-search"
                      value={filters.q}
                      onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                      placeholder="Search name, phone, email, goal..."
                      className="pl-9 rounded-none bg-titan-bg border-white/15 text-white h-10 focus-visible:ring-titan-red"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <Select value={filters.source} onValueChange={(v) => setFilters((f) => ({ ...f, source: v }))}>
                    <SelectTrigger data-testid="admin-filter-source" className="rounded-none bg-titan-bg border-white/15 text-white h-10">
                      <SelectValue placeholder="Source" />
                    </SelectTrigger>
                    <SelectContent className="bg-titan-surface border-white/10 text-white">
                      <SelectItem value="all">All sources</SelectItem>
                      {sourcesList.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Select value={filters.status} onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}>
                    <SelectTrigger data-testid="admin-filter-status" className="rounded-none bg-titan-bg border-white/15 text-white h-10">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-titan-surface border-white/10 text-white">
                      <SelectItem value="all">All statuses</SelectItem>
                      {STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Input
                    data-testid="admin-filter-from"
                    type="date"
                    value={filters.date_from}
                    onChange={(e) => setFilters((f) => ({ ...f, date_from: e.target.value }))}
                    className="rounded-none bg-titan-bg border-white/15 text-white h-10 focus-visible:ring-titan-red"
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    data-testid="admin-filter-to"
                    type="date"
                    value={filters.date_to}
                    onChange={(e) => setFilters((f) => ({ ...f, date_to: e.target.value }))}
                    className="rounded-none bg-titan-bg border-white/15 text-white h-10 focus-visible:ring-titan-red"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 items-center justify-between">
                <div className="flex gap-2">
                  <Button onClick={clearFilters} variant="outline" className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest text-xs h-9">
                    Clear
                  </Button>
                  <Button onClick={() => { loadLeads(); loadStats(); }} variant="outline" className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest text-xs h-9">
                    <RefreshCw size={12} className="mr-2" /> Refresh
                  </Button>
                </div>
                <Button
                  onClick={exportCsv}
                  data-testid="admin-export-csv"
                  className="rounded-none bg-titan-red hover:bg-titan-redhover uppercase tracking-widest text-xs h-9"
                >
                  <Download size={14} className="mr-2" /> Export CSV
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-titan-surface border border-white/10 overflow-x-auto" data-testid="admin-leads-table">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Created</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Name</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Phone</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Goal</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Program</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Source</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em]">Status</TableHead>
                    <TableHead className="text-white/55 text-[10px] uppercase tracking-[0.2em] text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-12 text-white/55">Loading...</TableCell></TableRow>
                  ) : leads.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-12 text-white/55">No leads match the current filters.</TableCell></TableRow>
                  ) : leads.map((l) => (
                    <TableRow key={l.id} data-testid={`lead-row-${l.id}`} className="border-white/5 hover:bg-titan-elev cursor-pointer" onClick={() => setActiveLead(l)}>
                      <TableCell className="text-white/70 text-xs whitespace-nowrap">{fmtDate(l.created_at)}</TableCell>
                      <TableCell className="text-white font-medium">{l.name}</TableCell>
                      <TableCell className="text-white/85 text-sm whitespace-nowrap">{l.phone}</TableCell>
                      <TableCell className="text-white/70 text-sm max-w-[180px] truncate">{l.fitness_goal || "—"}</TableCell>
                      <TableCell className="text-white/70 text-sm">{l.interested_program || "—"}</TableCell>
                      <TableCell><Badge variant="outline" className="rounded-none border-white/15 text-white/75 text-[10px] uppercase tracking-widest">{l.source || "website"}</Badge></TableCell>
                      <TableCell><StatusBadge status={l.status || "new"} /></TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setActiveLead(l); }} className="rounded-none border-white/15 text-white/85 hover:bg-white hover:text-black h-8 text-[10px] uppercase tracking-widest">View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* CHATS TAB */}
          <TabsContent value="chats" className="mt-6">
            <div className="bg-titan-surface border border-white/10 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.25em] text-white/55">Chatbot Conversations ({chats.length})</div>
                <Button onClick={loadChats} variant="outline" className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest text-xs h-9">
                  <RefreshCw size={12} className="mr-2" /> Refresh
                </Button>
              </div>
              {chatLoading ? (
                <div className="py-16 text-center text-white/55">Loading...</div>
              ) : chats.length === 0 ? (
                <div className="py-16 text-center text-white/55">No conversations yet.</div>
              ) : (
                <ul className="divide-y divide-white/10" data-testid="admin-chats-list">
                  {chats.map((c) => (
                    <li
                      key={c.session_id}
                      data-testid={`chat-row-${c.session_id}`}
                      onClick={() => openChat(c.session_id)}
                      className="px-4 py-4 hover:bg-titan-elev cursor-pointer flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <div className="font-display text-base text-white tracking-wide">
                            {c.lead?.name ? c.lead.name : "Anonymous visitor"}
                          </div>
                          {c.lead?.phone && <span className="text-xs text-titan-red">{c.lead.phone}</span>}
                        </div>
                        <p className="text-sm text-white/65 mt-1 truncate">{c.preview || "—"}</p>
                      </div>
                      <div className="text-xs text-white/55 whitespace-nowrap">
                        {c.messages} msgs · {fmtDate(c.last_message_at)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </TabsContent>

          {/* INTEGRATIONS TAB */}
          <TabsContent value="integrations" className="mt-6">
            <div className="bg-titan-surface border border-white/10 p-6 sm:p-8" data-testid="admin-integrations">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-2">/ Lead Automation</div>
                  <h3 className="font-display text-3xl uppercase tracking-wide text-white">Connect Your Stack</h3>
                  <p className="mt-2 text-white/65 text-sm max-w-2xl">
                    Every new lead from forms, the AI chatbot, and WhatsApp clicks fans out to the
                    integrations below. Toggle them on by setting the corresponding env var in
                    <code className="text-titan-red ml-1">/app/backend/.env</code>.
                  </p>
                </div>
                <Button onClick={loadIntegrations} variant="outline" className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest text-xs h-9">
                  <RefreshCw size={12} className="mr-2" /> Refresh
                </Button>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {/* Email card */}
                <div data-testid="integration-email" className="border border-white/10 bg-titan-bg p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-display text-lg uppercase tracking-wide">Email Alerts</div>
                    <span data-testid="integration-email-status" className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${integrations?.email?.enabled ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40" : "bg-zinc-500/15 text-zinc-400 border border-zinc-500/40"}`}>
                      {integrations?.email?.enabled ? "Live" : "Off"}
                    </span>
                  </div>
                  <div className="mt-3 text-xs text-white/65 space-y-1">
                    <div>Provider: <span className="text-white">Resend</span></div>
                    <div>Sender: <span className="text-white">{integrations?.email?.sender}</span></div>
                    <div>Notify to: <span className="text-white">{integrations?.email?.notify_to}</span></div>
                  </div>
                  <div className="mt-3 text-[11px] text-white/45">env var: <code className="text-titan-red">RESEND_API_KEY</code></div>
                </div>

                {/* Webhook cards */}
                {(integrations?.webhooks || []).map((w) => (
                  <div key={w.name} data-testid={`integration-${w.name}`} className="border border-white/10 bg-titan-bg p-5">
                    <div className="flex items-center justify-between">
                      <div className="font-display text-lg uppercase tracking-wide">
                        {w.name.replace(/_/g, " ")}
                      </div>
                      <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${w.enabled ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40" : "bg-zinc-500/15 text-zinc-400 border border-zinc-500/40"}`}>
                        {w.enabled ? "Live" : "Off"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-white/65 leading-relaxed">{w.description}</p>
                    <div className="mt-3 text-[11px] text-white/45 break-all">
                      env var: <code className="text-titan-red">{w.env_key}</code>
                      {w.url_preview && <div className="mt-1">URL: <span className="text-white/70">{w.url_preview}</span></div>}
                    </div>
                  </div>
                ))}
              </div>

              {/* Payload */}
              <div className="mt-6 border border-white/10 bg-titan-bg p-5">
                <div className="text-[11px] tracking-[0.25em] uppercase text-titan-red mb-2">/ Webhook Payload Shape</div>
                <p className="text-xs text-white/60 mb-3">Every webhook receives this JSON via <code className="text-titan-red">POST</code>. Use it to build your n8n / Sheets / Vapi / WhatsApp flows.</p>
                <pre className="text-[11px] text-white/85 overflow-x-auto bg-black/40 border border-white/5 p-4 leading-relaxed">
{JSON.stringify(integrations?.payload_shape ?? {}, null, 2)}
                </pre>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Lead detail dialog */}
      <Dialog open={!!activeLead} onOpenChange={(o) => !o && setActiveLead(null)}>
        <DialogContent className="bg-titan-surface border-white/10 text-white rounded-none max-w-2xl" data-testid="lead-detail-dialog">
          {activeLead && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl uppercase tracking-wide">{activeLead.name}</DialogTitle>
                <DialogDescription className="text-white/55 text-xs uppercase tracking-[0.25em]">
                  Submitted {fmtDate(activeLead.created_at)} · {activeLead.source}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <a href={`tel:${activeLead.phone}`} className="flex items-center gap-2 border border-white/10 px-4 py-3 hover:border-titan-red/50">
                    <Phone size={14} className="text-titan-red" /> {activeLead.phone}
                  </a>
                  {activeLead.email && (
                    <a href={`mailto:${activeLead.email}`} className="flex items-center gap-2 border border-white/10 px-4 py-3 hover:border-titan-red/50">
                      <Mail size={14} className="text-titan-red" /> {activeLead.email}
                    </a>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div><div className="text-[10px] uppercase tracking-[0.25em] text-white/45">Fitness goal</div><div className="text-white/90 mt-1">{activeLead.fitness_goal || "—"}</div></div>
                  <div><div className="text-[10px] uppercase tracking-[0.25em] text-white/45">Preferred time</div><div className="text-white/90 mt-1">{activeLead.preferred_time || "—"}</div></div>
                  <div><div className="text-[10px] uppercase tracking-[0.25em] text-white/45">Program</div><div className="text-white/90 mt-1">{activeLead.interested_program || "—"}</div></div>
                  <div><div className="text-[10px] uppercase tracking-[0.25em] text-white/45">Last updated</div><div className="text-white/90 mt-1">{fmtDate(activeLead.updated_at)}</div></div>
                </div>
                {activeLead.message && (
                  <div className="border border-white/10 p-4 text-sm text-white/85 bg-titan-bg">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-white/45 mb-1">Message</div>
                    {activeLead.message}
                  </div>
                )}
                <div className="border-t border-white/10 pt-4">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-white/45 mb-2">Set status</div>
                  <div className="flex flex-wrap gap-2">
                    {STATUSES.map((s) => (
                      <Button
                        key={s.value}
                        data-testid={`set-status-${s.value}`}
                        variant="outline"
                        onClick={() => updateStatus(activeLead, s.value)}
                        className={`rounded-none h-9 text-[11px] uppercase tracking-widest ${
                          activeLead.status === s.value
                            ? "bg-titan-red border-titan-red text-white hover:bg-titan-redhover"
                            : "border-white/15 bg-transparent text-white/85 hover:bg-white hover:text-black"
                        }`}
                      >
                        {s.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="border-t border-white/10 pt-4 flex justify-between items-center">
                  <Button
                    onClick={() => deleteLead(activeLead)}
                    variant="outline"
                    data-testid="delete-lead"
                    className="rounded-none border-red-500/40 text-red-300 hover:bg-red-600 hover:text-white hover:border-red-600 uppercase tracking-widest text-xs h-9"
                  >
                    <Trash2 size={12} className="mr-2" /> Delete
                  </Button>
                  <a
                    href={`https://wa.me/${(activeLead.phone || "").replace(/\D/g, "")}?text=Hi%20${encodeURIComponent(activeLead.name || "")}%2C%20this%20is%20Titan%20Fitness%20Club...`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ea957] text-white px-4 h-9 text-xs uppercase tracking-widest font-bold"
                  >
                    WhatsApp Lead
                  </a>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Chat detail dialog */}
      <Dialog open={!!activeChat} onOpenChange={(o) => !o && setActiveChat(null)}>
        <DialogContent className="bg-titan-surface border-white/10 text-white rounded-none max-w-2xl max-h-[80vh] overflow-hidden flex flex-col" data-testid="chat-detail-dialog">
          {activeChat && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl uppercase tracking-wide">
                  {activeChat.lead?.name || "Anonymous"} · Chatbot Transcript
                </DialogTitle>
                <DialogDescription className="text-white/55 text-xs uppercase tracking-[0.25em]">
                  Session {activeChat.session_id}
                </DialogDescription>
              </DialogHeader>
              {activeChat.lead && (
                <div className="bg-titan-bg border border-white/10 p-4 grid sm:grid-cols-2 gap-3 text-sm">
                  {activeChat.lead.phone && <div><span className="text-white/45">Phone:</span> {activeChat.lead.phone}</div>}
                  {activeChat.lead.fitness_goal && <div><span className="text-white/45">Goal:</span> {activeChat.lead.fitness_goal}</div>}
                  {activeChat.lead.interested_program && <div><span className="text-white/45">Program:</span> {activeChat.lead.interested_program}</div>}
                  {activeChat.lead.preferred_time && <div><span className="text-white/45">Time:</span> {activeChat.lead.preferred_time}</div>}
                </div>
              )}
              <div className="flex-1 overflow-y-auto bg-titan-bg border border-white/10 p-4 space-y-3 mt-2">
                {(activeChat.messages || []).map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] px-4 py-3 text-sm ${m.role === "user" ? "bg-titan-red text-white" : "bg-titan-surface border border-white/10 text-white/85"}`}>
                      {m.content}
                      <div className="text-[10px] text-white/45 mt-2">{fmtDate(m.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
