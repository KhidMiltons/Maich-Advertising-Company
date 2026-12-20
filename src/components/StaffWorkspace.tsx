import { useCallback, useEffect, useState } from 'react';
import { Activity, ClipboardList, Monitor, RefreshCw, ShieldCheck, Wrench } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { OperationsManagement } from './OperationsManagement';

export type StaffRole = 'admin' | 'sales' | 'operations' | 'technician';

type CampaignRequest = {
  id: string;
  reference_code: string;
  client_name: string;
  brand_title: string;
  requested_start_date: string;
  duration_weeks: number;
  status: string;
  created_at: string;
};

type ServiceRequest = {
  id: string;
  reference_code: string;
  client_name: string;
  service_type: string;
  screen_location: string;
  priority: string;
  description: string;
  status: string;
  assigned_to: string | null;
  created_at: string;
};

type ScreenRecord = {
  id: string;
  code: string;
  name: string;
  corridor: string;
  district: string;
  status: string;
  weekly_rate_kes: number;
};

interface StaffWorkspaceProps {
  role: StaffRole;
  onSignOut: () => void;
  onBackToSite: () => void;
}

const canSeeCampaigns = (role: StaffRole) => role === 'admin' || role === 'sales';
const canSeeServices = (role: StaffRole) => role === 'admin' || role === 'operations' || role === 'technician';
const canSeeScreens = (role: StaffRole) => role === 'admin' || role === 'operations';

export function StaffWorkspace({ role, onSignOut, onBackToSite }: StaffWorkspaceProps) {
  const [campaignRequests, setCampaignRequests] = useState<CampaignRequest[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [screens, setScreens] = useState<ScreenRecord[]>([]);
  const [technicians, setTechnicians] = useState<{user_id:string;full_name:string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const loadWorkspace = useCallback(async () => {
    if (!supabase) {
      setMessage('The database connection is not configured.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setMessage('');
    const jobs: Promise<void>[] = [];

    if (canSeeCampaigns(role)) {
      jobs.push((async () => {
        const { data, error } = await supabase
          .from('campaign_requests')
          .select('id, reference_code, client_name, brand_title, requested_start_date, duration_weeks, status, created_at')
          .order('created_at', { ascending: false }).limit(100);
        if (error) throw error;
        setCampaignRequests((data ?? []) as CampaignRequest[]);
      })());
    } else {
      setCampaignRequests([]);
    }

    if (canSeeServices(role)) {
      jobs.push((async () => {
        const { data, error } = await supabase
          .from('service_requests')
          .select('id, reference_code, client_name, service_type, screen_location, priority, description, status, assigned_to, created_at')
          .order('created_at', { ascending: false }).limit(100);
        if (error) throw error;
        setServiceRequests((data ?? []) as ServiceRequest[]);
      })());
      if (role === 'admin' || role === 'operations') {
        jobs.push((async () => {
          const { data, error } = await supabase.from('staff_directory').select('user_id,full_name').eq('role','technician').eq('is_active',true).order('full_name');
          if (error) throw error;
          setTechnicians(data ?? []);
        })());
      } else setTechnicians([]);
    } else {
      setServiceRequests([]);
    }

    if (canSeeScreens(role)) {
      jobs.push((async () => {
        const { data, error } = await supabase
          .from('screens')
          .select('id, code, name, corridor, district, status, weekly_rate_kes')
          .order('name').limit(200);
        if (error) throw error;
        setScreens((data ?? []) as ScreenRecord[]);
      })());
    } else {
      setScreens([]);
    }

    try {
      await Promise.all(jobs);
    } catch (error) {
      console.error('Operations workspace load failed:', error);
      setMessage('Some workspace records could not be loaded. Check your assigned permissions and try refreshing.');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { void loadWorkspace(); }, [loadWorkspace, refreshKey]);

  const markCampaignInReview = async (request: CampaignRequest) => {
    if (!supabase) return;
    setWorkingId(request.id);
    setMessage('');
    try {
      const { data: authData } = await supabase.auth.getUser();
      const { error } = await supabase.from('campaign_requests').update({
        status: 'In Review',
        reviewed_by: authData.user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      }).eq('id', request.id);
      if (error) throw error;
      setMessage('Campaign enquiry moved to In Review.');
      setRefreshKey((value) => value + 1);
    } catch (error) {
      console.error('Campaign review update failed:', error);
      setMessage('The campaign enquiry could not be updated. Check your permissions and try again.');
    } finally {
      setWorkingId(null);
    }
  };

  const assignService = async (request: ServiceRequest, assigned_to: string) => {
    if (!supabase) return;
    setWorkingId(request.id); setMessage('');
    const { error } = await supabase.from('service_requests').update({ assigned_to: assigned_to || null }).eq('id', request.id);
    if (error) { console.error(error); setMessage('Technician assignment failed.'); }
    else { setMessage('Service request assignment saved.'); setRefreshKey(v => v + 1); }
    setWorkingId(null);
  };

  const updateServiceStatus = async (request: ServiceRequest, status: 'In Progress' | 'Resolved') => {
    if (!supabase) return;
    setWorkingId(request.id);
    setMessage('');
    try {
      const { error } = await supabase.from('service_requests').update({ status }).eq('id', request.id);
      if (error) throw error;
      setMessage('Service request status updated.');
      setRefreshKey((value) => value + 1);
    } catch (error) {
      console.error('Service request update failed:', error);
      setMessage('The service request could not be updated. Check your permissions and try again.');
    } finally {
      setWorkingId(null);
    }
  };

  const pendingCampaigns = campaignRequests.filter((item) => item.status === 'Pending').length;
  const openServices = serviceRequests.filter((item) => item.status !== 'Resolved').length;
  const activeScreens = screens.filter((item) => item.status === 'Active').length;

  return (
    <main id="main-content" className="min-h-[70vh] flex-1 bg-[#F6F7F9] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EC] pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1]">Hadash Vision · Operations</p>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#0B1018] sm:text-3xl">Operations workspace</h1>
            <p className="mt-1 text-sm text-slate-600">Signed in with the {role} role. Records shown here are loaded from the company database.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E2E6EC] bg-white px-4 text-sm font-semibold text-[#0B1018] hover:bg-slate-50 disabled:opacity-60">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button type="button" onClick={onSignOut} className="h-10 rounded-md border border-[#E2E6EC] bg-white px-4 text-sm font-semibold text-[#0B1018] hover:bg-slate-50">Sign out</button>
          </div>
        </div>

        {message && <p role="status" aria-live="polite" className="mt-5 rounded-md border border-[#D7E2EA] bg-white px-4 py-3 text-sm text-slate-700">{message}</p>}

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {canSeeCampaigns(role) && <div className="rounded-lg border border-[#E2E6EC] bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><ClipboardList className="h-4 w-4" /> Campaign enquiries</div><p className="mt-3 text-3xl font-bold tabular-nums text-[#0B1018]">{loading ? '—' : campaignRequests.length}</p><p className="mt-1 text-xs text-slate-500">{pendingCampaigns} awaiting review</p></div>}
          {canSeeServices(role) && <div className="rounded-lg border border-[#E2E6EC] bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Wrench className="h-4 w-4" /> Service requests</div><p className="mt-3 text-3xl font-bold tabular-nums text-[#0B1018]">{loading ? '—' : serviceRequests.length}</p><p className="mt-1 text-xs text-slate-500">{openServices} still open</p></div>}
          {canSeeScreens(role) && <div className="rounded-lg border border-[#E2E6EC] bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Monitor className="h-4 w-4" /> Screen inventory</div><p className="mt-3 text-3xl font-bold tabular-nums text-[#0B1018]">{loading ? '—' : screens.length}</p><p className="mt-1 text-xs text-slate-500">{activeScreens} active screens</p></div>}
        </div>

        {canSeeCampaigns(role) && <section className="mt-8 rounded-lg border border-[#E2E6EC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] px-5 py-4"><div><h2 className="font-semibold text-[#0B1018]">Campaign enquiries</h2><p className="mt-1 text-xs text-slate-500">Review incoming advertising requests.</p></div><Activity className="h-5 w-5 text-slate-400" /></div>
          {loading ? <p className="px-5 py-8 text-sm text-slate-500">Loading enquiries…</p> : campaignRequests.length === 0 ? <p className="px-5 py-8 text-sm text-slate-500">No campaign enquiries have been submitted yet.</p> : <div className="divide-y divide-[#E2E6EC]">{campaignRequests.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="min-w-0"><p className="text-xs font-mono text-slate-500">{item.reference_code}</p><p className="mt-1 font-semibold text-[#0B1018]">{item.brand_title}</p><p className="mt-1 text-sm text-slate-600">{item.client_name} · {item.duration_weeks} weeks · Start {item.requested_start_date}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{item.status}</span>{item.status === 'Pending' && <button type="button" disabled={workingId === item.id} onClick={() => void markCampaignInReview(item)} className="h-9 rounded-md bg-[#0B1018] px-3 text-xs font-semibold text-white disabled:opacity-60">{workingId === item.id ? 'Saving…' : 'Start review'}</button>}</div></div>)}</div>}
        </section>}

        {canSeeServices(role) && <section className="mt-6 rounded-lg border border-[#E2E6EC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] px-5 py-4"><div><h2 className="font-semibold text-[#0B1018]">Service queue</h2><p className="mt-1 text-xs text-slate-500">Installation, supply and maintenance requests.</p></div><Wrench className="h-5 w-5 text-slate-400" /></div>
          {loading ? <p className="px-5 py-8 text-sm text-slate-500">Loading service requests…</p> : serviceRequests.length === 0 ? <p className="px-5 py-8 text-sm text-slate-500">No service requests have been submitted yet.</p> : <div className="divide-y divide-[#E2E6EC]">{serviceRequests.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="min-w-0 max-w-3xl"><p className="text-xs font-mono text-slate-500">{item.reference_code} · {item.priority}</p><p className="mt-1 font-semibold text-[#0B1018]">{item.service_type} — {item.client_name}</p><p className="mt-1 text-sm text-slate-600">{item.screen_location}</p><p className="mt-1 text-sm text-slate-500">{item.description}</p></div><div className="flex flex-wrap items-center gap-2">{(role === 'admin' || role === 'operations') && <select aria-label={'Assign technician for ' + item.reference_code} className="h-9 rounded-md border border-[#E2E6EC] bg-white px-2 text-xs" value={item.assigned_to ?? ''} disabled={workingId === item.id} onChange={event => void assignService(item,event.target.value)}><option value="">Unassigned</option>{technicians.map(person => <option key={person.user_id} value={person.user_id}>{person.full_name}</option>)}</select>}<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{item.status}</span>{item.status === 'Open' && <button type="button" disabled={workingId === item.id} onClick={() => void updateServiceStatus(item, 'In Progress')} className="h-9 rounded-md border border-[#E2E6EC] px-3 text-xs font-semibold text-[#0B1018] disabled:opacity-60">Start</button>}{item.status !== 'Resolved' && <button type="button" disabled={workingId === item.id} onClick={() => void updateServiceStatus(item, 'Resolved')} className="h-9 rounded-md bg-[#0B1018] px-3 text-xs font-semibold text-white disabled:opacity-60">Resolve</button>}</div></div>)}</div>}
        </section>}

        {canSeeScreens(role) && <OperationsManagement role={role} />}

        <div className="mt-8 flex items-center justify-between border-t border-[#E2E6EC] pt-5 text-sm text-slate-500">
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Protected by database row-level security</span>
          <button type="button" onClick={onBackToSite} className="font-medium text-[#0369A1] hover:underline">Back to public website</button>
        </div>
      </div>
    </main>
  );
}
