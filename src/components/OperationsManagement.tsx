import { useCallback, useEffect, useState } from 'react';
import { Check, Pencil, Plus, Save, Wrench, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Role = 'admin' | 'sales' | 'operations' | 'technician';
type Screen = {
  id: string; code: string; name: string; corridor: string; district: string;
  category: string; status: string; weekly_rate_kes: number; pixel_pitch: string;
  dimensions_meters: string; brightness_nits: number; daily_impressions: number;
  spot_duration_sec: number; max_slots: number;
};
type Job = {
  id: string; reference_code: string; site_address: string; scope_of_work: string;
  scheduled_for: string | null; status: string; completion_notes: string | null;
};
const categories = ['Outdoor Billboard', 'Urban Facade', 'Indoor Stage', 'Retail & Corner'];
const input = 'mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm';
const button = 'inline-flex h-10 items-center gap-2 rounded-md bg-[#0B1018] px-4 text-sm font-semibold text-white disabled:opacity-60';
const blankScreen = { name: '', corridor: '', district: '', category: categories[0], pixel_pitch: '', dimensions_meters: '', weekly_rate_kes: '', brightness_nits: '0', daily_impressions: '0', spot_duration_sec: '15', max_slots: '1' };
const blankJob = { site_address: '', scope_of_work: '', scheduled_for: '', screen_id: '' };

export function OperationsManagement({ role }: { role: Role }) {
  const allowed = role === 'admin' || role === 'operations';
  const [screens, setScreens] = useState<Screen[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showScreen, setShowScreen] = useState(false);
  const [showJob, setShowJob] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [screen, setScreen] = useState(blankScreen);
  const [job, setJob] = useState(blankJob);
  const [completionDrafts, setCompletionDrafts] = useState<Record<string, string>>({});

  const reload = useCallback(async () => {
    if (!supabase || !allowed) return;
    const [s, j] = await Promise.all([
      supabase.from('screens').select('id,code,name,corridor,district,category,status,weekly_rate_kes,pixel_pitch,dimensions_meters,brightness_nits,daily_impressions,spot_duration_sec,max_slots').order('name'),
      supabase.from('installation_jobs').select('id,reference_code,site_address,scope_of_work,scheduled_for,status,completion_notes').order('created_at', { ascending: false }),
    ]);
    if (s.error || j.error) { console.error(s.error || j.error); setMessage('Some operations records could not be loaded. Check your role permissions.'); return; }
    setScreens((s.data || []) as Screen[]);
    setJobs((j.data || []) as Job[]);
  }, [allowed]);

  useEffect(() => { void reload(); }, [reload]);
  if (!allowed) return null;

  const startEdit = (item: Screen) => {
    setEditingId(item.id);
    setScreen({
      name: item.name, corridor: item.corridor, district: item.district, category: item.category,
      pixel_pitch: item.pixel_pitch || '', dimensions_meters: item.dimensions_meters || '',
      weekly_rate_kes: String(item.weekly_rate_kes), brightness_nits: String(item.brightness_nits),
      daily_impressions: String(item.daily_impressions), spot_duration_sec: String(item.spot_duration_sec),
      max_slots: String(item.max_slots),
    });
    setShowScreen(true);
  };

  const saveScreen = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage('');
    const values = {
      name: screen.name.trim(), corridor: screen.corridor.trim(), district: screen.district.trim(),
      category: screen.category, pixel_pitch: screen.pixel_pitch.trim(), dimensions_meters: screen.dimensions_meters.trim(),
      weekly_rate_kes: Number(screen.weekly_rate_kes), brightness_nits: Number(screen.brightness_nits),
      daily_impressions: Number(screen.daily_impressions), spot_duration_sec: Number(screen.spot_duration_sec),
      max_slots: Number(screen.max_slots),
    };
    const result = editingId
      ? await supabase.from('screens').update(values).eq('id', editingId)
      : await supabase.from('screens').insert({
          ...values,
          code: 'HV-' + (screen.district.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'SCR') + '-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
          status: 'Scheduled',
        });
    setBusy(false);
    if (result.error) { console.error(result.error); setMessage('Could not save screen. Check the details and permissions.'); return; }
    setMessage(editingId ? 'Screen details updated.' : 'Screen saved as Scheduled. Verify it before publishing.');
    setShowScreen(false); setEditingId(null); setScreen(blankScreen); await reload();
  };

  const addJob = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage('');
    const { error } = await supabase.from('installation_jobs').insert({
      site_address: job.site_address.trim(), scope_of_work: job.scope_of_work.trim(),
      scheduled_for: job.scheduled_for ? new Date(job.scheduled_for).toISOString() : null,
      screen_id: job.screen_id || null, status: 'Requested',
    });
    setBusy(false);
    if (error) { console.error(error); setMessage('Could not create installation job. Check permissions and details.'); return; }
    setMessage('Installation job created with Requested status.');
    setShowJob(false); setJob(blankJob); await reload();
  };

  const changeScreen = async (id: string, status: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('screens').update({ status }).eq('id', id);
    if (error) { console.error(error); setMessage('Screen status update failed.'); } else { setMessage('Screen status updated.'); await reload(); }
  };

  const changeJob = async (id: string, status: string) => {
    if (!supabase) return;
    setBusy(true);
    const update: { status: string; completion_notes?: string } = { status };
    if (status === 'Completed') update.completion_notes = (completionDrafts[id] || '').trim();
    const { error } = await supabase.from('installation_jobs').update(update).eq('id', id);
    setBusy(false);
    if (error) { console.error(error); setMessage('Installation job update failed.'); }
    else { setMessage('Installation job updated.'); await reload(); }
  };

  return <section className='mt-6 grid gap-6'>
    {message && <p role='status' aria-live='polite' className='rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700'>{message}</p>}
    <div className='overflow-hidden rounded-lg border border-slate-200 bg-white'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4'>
        <div><h2 className='font-semibold text-[#0B1018]'>Inventory management</h2><p className='mt-1 text-xs text-slate-500'>New screens remain unpublished until verified and activated.</p></div>
        <button type='button' className={button} onClick={() => { setEditingId(null); setScreen(blankScreen); setShowScreen(!showScreen); }}><Plus className='h-4 w-4' /> Add screen</button>
      </header>
      {showScreen && <form onSubmit={saveScreen} className='grid gap-3 border-b border-slate-200 p-5 sm:grid-cols-2 lg:grid-cols-3'>
        <div className='sm:col-span-2 lg:col-span-3 flex items-center justify-between'><h3 className='font-semibold text-sm'>{editingId ? 'Edit screen details' : 'Register a screen'}</h3><button type='button' aria-label='Close form' onClick={() => { setShowScreen(false); setEditingId(null); }}><X className='h-4 w-4' /></button></div>
        <label className='text-xs font-semibold'>Screen name<input required maxLength={160} className={input} value={screen.name} onChange={e => setScreen({ ...screen, name: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Road / corridor<input required maxLength={160} className={input} value={screen.corridor} onChange={e => setScreen({ ...screen, corridor: e.target.value })} /></label>
        <label className='text-xs font-semibold'>District / area<input required maxLength={120} className={input} value={screen.district} onChange={e => setScreen({ ...screen, district: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Category<select className={input} value={screen.category} onChange={e => setScreen({ ...screen, category: e.target.value })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className='text-xs font-semibold'>Pixel pitch<input required maxLength={80} className={input} value={screen.pixel_pitch} onChange={e => setScreen({ ...screen, pixel_pitch: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Dimensions<input required maxLength={80} placeholder='e.g. 6 × 3 m' className={input} value={screen.dimensions_meters} onChange={e => setScreen({ ...screen, dimensions_meters: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Weekly rate (KES)<input required type='number' min='0' step='0.01' className={input} value={screen.weekly_rate_kes} onChange={e => setScreen({ ...screen, weekly_rate_kes: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Brightness (nits)<input required type='number' min='0' className={input} value={screen.brightness_nits} onChange={e => setScreen({ ...screen, brightness_nits: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Daily impressions<input required type='number' min='0' className={input} value={screen.daily_impressions} onChange={e => setScreen({ ...screen, daily_impressions: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Spot duration (seconds)<input required type='number' min='1' max='300' className={input} value={screen.spot_duration_sec} onChange={e => setScreen({ ...screen, spot_duration_sec: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Maximum slots<input required type='number' min='1' max='100' className={input} value={screen.max_slots} onChange={e => setScreen({ ...screen, max_slots: e.target.value })} /></label>
        <div className='flex items-end gap-2'><button disabled={busy} className={button}><Save className='h-4 w-4' /> {busy ? 'Saving…' : editingId ? 'Save changes' : 'Save scheduled screen'}</button><button type='button' className='h-10 rounded-md border border-slate-300 px-3 text-sm' onClick={() => { setShowScreen(false); setEditingId(null); }}>Cancel</button></div>
      </form>}
      {screens.length === 0 ? <p className='px-5 py-7 text-sm text-slate-500'>No screens registered yet. Add verified inventory records to begin.</p> : <div className='divide-y divide-slate-200'>{screens.map(s => <div key={s.id} className='flex flex-wrap items-center justify-between gap-3 px-5 py-4'>
        <div><p className='text-xs font-mono text-slate-500'>{s.code} · {s.category}</p><p className='mt-1 font-semibold'>{s.name}</p><p className='text-sm text-slate-500'>{s.corridor}, {s.district} · KES {Number(s.weekly_rate_kes).toLocaleString()} / week</p><p className='mt-1 text-xs text-slate-500'>{s.dimensions_meters} · {s.pixel_pitch} · {Number(s.daily_impressions).toLocaleString()} estimated daily impressions</p></div>
        <div className='flex items-center gap-2'><button type='button' aria-label={'Edit ' + s.name} onClick={() => startEdit(s)} className='inline-flex h-9 items-center gap-1 rounded-md border border-slate-300 px-3 text-xs font-semibold'><Pencil className='h-3.5 w-3.5' /> Edit</button><select aria-label={'Screen status ' + s.name} className='h-9 rounded-md border border-slate-300 bg-white px-2 text-xs' value={s.status} onChange={e => void changeScreen(s.id, e.target.value)}><option>Scheduled</option><option>Active</option><option>Maintenance</option></select></div>
      </div>)}</div>}
    </div>

    <div className='overflow-hidden rounded-lg border border-slate-200 bg-white'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4'><div><h2 className='font-semibold text-[#0B1018]'>Installation jobs</h2><p className='mt-1 text-xs text-slate-500'>Create work orders and track them through completion.</p></div><button type='button' className={button} onClick={() => setShowJob(!showJob)}><Wrench className='h-4 w-4' /> New job</button></header>
      {showJob && <form onSubmit={addJob} className='grid gap-3 border-b border-slate-200 p-5 sm:grid-cols-2'>
        <label className='text-xs font-semibold'>Site address<input required maxLength={500} className={input} value={job.site_address} onChange={e => setJob({ ...job, site_address: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Related screen (optional)<select className={input} value={job.screen_id} onChange={e => setJob({ ...job, screen_id: e.target.value })}><option value=''>Not linked</option>{screens.map(s => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}</select></label>
        <label className='text-xs font-semibold'>Proposed schedule<input type='datetime-local' className={input} value={job.scheduled_for} onChange={e => setJob({ ...job, scheduled_for: e.target.value })} /></label>
        <label className='text-xs font-semibold sm:col-span-2'>Scope of work<textarea required minLength={1} maxLength={4000} className='mt-1 min-h-24 w-full rounded-md border border-slate-300 p-3 text-sm' value={job.scope_of_work} onChange={e => setJob({ ...job, scope_of_work: e.target.value })} /></label>
        <div className='flex gap-2'><button disabled={busy} className={button}>Create requested job</button><button type='button' className='h-10 rounded-md border border-slate-300 px-3 text-sm' onClick={() => setShowJob(false)}>Cancel</button></div>
      </form>}
      {jobs.length === 0 ? <p className='px-5 py-7 text-sm text-slate-500'>No installation jobs created yet.</p> : <div className='divide-y divide-slate-200'>{jobs.map(j => <div key={j.id} className='flex flex-wrap items-start justify-between gap-3 px-5 py-4'>
        <div className='max-w-3xl'><p className='text-xs font-mono text-slate-500'>{j.reference_code} · {j.status}</p><p className='mt-1 font-semibold'>{j.site_address}</p><p className='mt-1 text-sm text-slate-600'>{j.scope_of_work}</p>{j.scheduled_for && <p className='mt-1 text-xs text-slate-500'>{new Date(j.scheduled_for).toLocaleString()}</p>}{j.completion_notes && <p className='mt-2 rounded bg-slate-50 p-2 text-xs text-slate-600'>Completion: {j.completion_notes}</p>}</div>
        <div className='flex flex-wrap items-center gap-2'>{j.status === 'Requested' && <button type='button' className={button} onClick={() => void changeJob(j.id, 'Approved')}>Approve</button>}{j.status === 'Approved' && <button type='button' className={button} onClick={() => void changeJob(j.id, 'Scheduled')}>Schedule</button>}{j.status === 'Scheduled' && <button type='button' className={button} onClick={() => void changeJob(j.id, 'In Progress')}>Start work</button>}{j.status === 'In Progress' && <div className='flex flex-col gap-2'><textarea aria-label='Completion notes' maxLength={4000} placeholder='Add completion notes before closing' className='min-h-16 rounded-md border border-slate-300 p-2 text-xs' value={completionDrafts[j.id] ?? ''} onChange={e => setCompletionDrafts(prev => ({ ...prev, [j.id]: e.target.value }))} /><button type='button' disabled={busy || !(completionDrafts[j.id] || '').trim()} className={button} onClick={() => void changeJob(j.id, 'Completed')}><Check className='h-4 w-4' /> Complete job</button></div>}{!['Completed', 'Cancelled'].includes(j.status) && <button type='button' disabled={busy} className='h-10 rounded-md border border-slate-300 px-3 text-xs font-semibold' onClick={() => void changeJob(j.id, 'Cancelled')}>Cancel</button>}</div>
      </div>)}</div>}
    </div>
  </section>;
}
