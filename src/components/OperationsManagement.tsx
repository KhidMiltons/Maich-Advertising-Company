import { useEffect, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Role = 'admin' | 'sales' | 'operations' | 'technician';
type Screen = { id: string; code: string; name: string; corridor: string; district: string; category: string; status: string; weekly_rate_kes: number };
type Job = { id: string; reference_code: string; site_address: string; scope_of_work: string; scheduled_for: string | null; status: string };
const categories = ['Outdoor Billboard', 'Urban Facade', 'Indoor Stage', 'Retail & Corner'];
const input = 'mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm';
const button = 'inline-flex h-10 items-center gap-2 rounded-md bg-[#0B1018] px-4 text-sm font-semibold text-white disabled:opacity-60';

export function OperationsManagement({ role }: { role: Role }) {
  const allowed = role === 'admin' || role === 'operations';
  const [screens, setScreens] = useState<Screen[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showScreen, setShowScreen] = useState(false);
  const [showJob, setShowJob] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [screen, setScreen] = useState({ name: '', corridor: '', district: '', category: categories[0], pixel_pitch: '', dimensions_meters: '', weekly_rate_kes: '', brightness_nits: '0', daily_impressions: '0', spot_duration_sec: '15', max_slots: '1' });
  const [job, setJob] = useState({ site_address: '', scope_of_work: '', scheduled_for: '', screen_id: '' });
  const reload = async () => {
    if (!supabase || !allowed) return;
    const [s, j] = await Promise.all([
      supabase.from('screens').select('id,code,name,corridor,district,category,status,weekly_rate_kes').order('name'),
      supabase.from('installation_jobs').select('id,reference_code,site_address,scope_of_work,scheduled_for,status').order('created_at', { ascending: false }),
    ]);
    if (s.error || j.error) { setMessage('Some operations records could not be loaded.'); return; }
    setScreens((s.data || []) as Screen[]); setJobs((j.data || []) as Job[]);
  };
  useEffect(() => { void reload(); }, [role]);
  if (!allowed) return null;
  const addScreen = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return; setBusy(true); setMessage('');
    const code = 'HV-' + (screen.district.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'SCR') + '-' + Date.now().toString().slice(-6);
    const { error } = await supabase.from('screens').insert({ code, name: screen.name.trim(), corridor: screen.corridor.trim(), district: screen.district.trim(), category: screen.category, status: 'Scheduled', pixel_pitch: screen.pixel_pitch.trim(), dimensions_meters: screen.dimensions_meters.trim(), weekly_rate_kes: Number(screen.weekly_rate_kes), brightness_nits: Number(screen.brightness_nits), daily_impressions: Number(screen.daily_impressions), spot_duration_sec: Number(screen.spot_duration_sec), max_slots: Number(screen.max_slots) });
    setBusy(false); if (error) { console.error(error); setMessage('Could not save screen. Check required fields and permissions.'); return; }
    setMessage('Screen saved as Scheduled. Activate it only after verifying its details.'); setShowScreen(false); setScreen({ name: '', corridor: '', district: '', category: categories[0], pixel_pitch: '', dimensions_meters: '', weekly_rate_kes: '', brightness_nits: '0', daily_impressions: '0', spot_duration_sec: '15', max_slots: '1' }); await reload();
  };
  const addJob = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return; setBusy(true);
    const { error } = await supabase.from('installation_jobs').insert({ site_address: job.site_address.trim(), scope_of_work: job.scope_of_work.trim(), scheduled_for: job.scheduled_for ? new Date(job.scheduled_for).toISOString() : null, screen_id: job.screen_id || null, status: 'Requested' });
    setBusy(false); if (error) { console.error(error); setMessage('Could not create installation job. Check permissions and details.'); return; }
    setMessage('Installation job created with Requested status.'); setShowJob(false); setJob({ site_address: '', scope_of_work: '', scheduled_for: '', screen_id: '' }); await reload();
  };
  const changeScreen = async (id: string, status: string) => { if (!supabase) return; const { error } = await supabase.from('screens').update({ status }).eq('id', id); if (error) setMessage('Screen status update failed.'); else await reload(); };
  const changeJob = async (id: string, status: string) => { if (!supabase) return; const { error } = await supabase.from('installation_jobs').update({ status }).eq('id', id); if (error) setMessage('Installation job update failed.'); else await reload(); };
  return <section className='mt-6 grid gap-6'>
    {message && <p role='status' className='rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700'>{message}</p>}
    <div className='overflow-hidden rounded-lg border border-slate-200 bg-white'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4'><div><h2 className='font-semibold text-[#0B1018]'>Inventory management</h2><p className='mt-1 text-xs text-slate-500'>New screens stay unpublished until activated.</p></div><button className={button} onClick={() => setShowScreen(!showScreen)}><Plus className='h-4 w-4' /> Add screen</button></header>
      {showScreen && <form onSubmit={addScreen} className='grid gap-3 border-b border-slate-200 p-5 sm:grid-cols-2 lg:grid-cols-3'>
        <label className='text-xs font-semibold'>Screen name<input required className={input} value={screen.name} onChange={e => setScreen({ ...screen, name: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Road / corridor<input required className={input} value={screen.corridor} onChange={e => setScreen({ ...screen, corridor: e.target.value })} /></label>
        <label className='text-xs font-semibold'>District / area<input required className={input} value={screen.district} onChange={e => setScreen({ ...screen, district: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Category<select className={input} value={screen.category} onChange={e => setScreen({ ...screen, category: e.target.value })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className='text-xs font-semibold'>Pixel pitch<input required className={input} value={screen.pixel_pitch} onChange={e => setScreen({ ...screen, pixel_pitch: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Dimensions<input required className={input} placeholder='e.g. 6 × 3 m' value={screen.dimensions_meters} onChange={e => setScreen({ ...screen, dimensions_meters: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Weekly rate (KES)<input required type='number' min='0' step='0.01' className={input} value={screen.weekly_rate_kes} onChange={e => setScreen({ ...screen, weekly_rate_kes: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Brightness (nits)<input type='number' min='0' className={input} value={screen.brightness_nits} onChange={e => setScreen({ ...screen, brightness_nits: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Daily impressions<input type='number' min='0' className={input} value={screen.daily_impressions} onChange={e => setScreen({ ...screen, daily_impressions: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Spot duration (seconds)<input type='number' min='1' max='300' className={input} value={screen.spot_duration_sec} onChange={e => setScreen({ ...screen, spot_duration_sec: e.target.value })} /></label>
        <label className='text-xs font-semibold'>Maximum slots<input type='number' min='1' max='100' className={input} value={screen.max_slots} onChange={e => setScreen({ ...screen, max_slots: e.target.value })} /></label>
        <div className='flex items-end'><button disabled={busy} className={button}>Save scheduled screen</button></div>
      </form>}
      {screens.length === 0 ? <p className='px-5 py-7 text-sm text-slate-500'>No screens registered yet. Add verified inventory records to begin.</p> : <div className='divide-y divide-slate-200'>{screens.map(s => <div key={s.id} className='flex flex-wrap items-center justify-between gap-3 px-5 py-4'><div><p className='text-xs font-mono text-slate-500'>{s.code} · {s.category}</p><p className='mt-1 font-semibold'>{s.name}</p><p className='text-sm text-slate-500'>{s.corridor}, {s.district} · KES {Number(s.weekly_rate_kes).toLocaleString()} / week</p></div><select aria-label={'Screen status ' + s.name} className='h-9 rounded-md border border-slate-300 bg-white px-2 text-xs' value={s.status} onChange={e => void changeScreen(s.id, e.target.value)}><option>Scheduled</option><option>Active</option><option>Maintenance</option></select></div>)}</div>}
    </div>
    <div className='overflow-hidden rounded-lg border border-slate-200 bg-white'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4'><div><h2 className='font-semibold text-[#0B1018]'>Installation jobs</h2><p className='mt-1 text-xs text-slate-500'>Create and track installation work orders.</p></div><button className={button} onClick={() => setShowJob(!showJob)}><Wrench className='h-4 w-4' /> New job</button></header>
      {showJob && <form onSubmit={addJob} className='grid gap-3 border-b border-slate-200 p-5 sm:grid-cols-2'><label className='text-xs font-semibold'>Site address<input required maxLength={500} className={input} value={job.site_address} onChange={e => setJob({ ...job, site_address: e.target.value })} /></label><label className='text-xs font-semibold'>Related screen (optional)<select className={input} value={job.screen_id} onChange={e => setJob({ ...job, screen_id: e.target.value })}><option value=''>Not linked</option>{screens.map(s => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}</select></label><label className='text-xs font-semibold'>Proposed schedule<input type='datetime-local' className={input} value={job.scheduled_for} onChange={e => setJob({ ...job, scheduled_for: e.target.value })} /></label><label className='text-xs font-semibold sm:col-span-2'>Scope of work<textarea required maxLength={4000} className='mt-1 min-h-24 w-full rounded-md border border-slate-300 p-3 text-sm' value={job.scope_of_work} onChange={e => setJob({ ...job, scope_of_work: e.target.value })} /></label><button disabled={busy} className={button}>Create requested job</button></form>}
      {jobs.length === 0 ? <p className='px-5 py-7 text-sm text-slate-500'>No installation jobs created yet.</p> : <div className='divide-y divide-slate-200'>{jobs.map(j => <div key={j.id} className='flex flex-wrap items-center justify-between gap-3 px-5 py-4'><div className='max-w-3xl'><p className='text-xs font-mono text-slate-500'>{j.reference_code} · {j.status}</p><p className='mt-1 font-semibold'>{j.site_address}</p><p className='mt-1 text-sm text-slate-600'>{j.scope_of_work}</p>{j.scheduled_for && <p className='mt-1 text-xs text-slate-500'>{new Date(j.scheduled_for).toLocaleString()}</p>}</div><div className='flex gap-2'>{j.status === 'Requested' && <button className={button} onClick={() => void changeJob(j.id, 'Approved')}>Approve</button>}{j.status === 'Approved' && <button className={button} onClick={() => void changeJob(j.id, 'Scheduled')}>Schedule</button>}{!['Completed', 'Cancelled'].includes(j.status) && <button className='h-10 rounded-md border border-slate-300 px-3 text-xs font-semibold' onClick={() => void changeJob(j.id, 'Cancelled')}>Cancel</button>}</div></div>)}</div>}
    </div>
  </section>;
}