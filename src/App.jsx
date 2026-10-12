import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, BookOpen, Check, CheckCircle2, ChevronRight, CircleHelp, Clock3, Download, FileAudio, FileText, GraduationCap, LayoutDashboard, Mic, Pause, Play, Plus, Scissors, Search, Send, ShieldCheck, Smartphone, Square, Users, X, LogOut } from 'lucide-react';
import Login from './Login';

const KEY = 'classflow-lessons-v1';
const AUTH_KEY = 'classflow-auth-v1';
const seed = [
  { id: 'demo-1', title: 'Fractions: Parts of a Whole', className: 'Class 5', subject: 'Mathematics', topic: 'Fractions', teacher: 'Ms. Ananya', date: new Date().toISOString().slice(0,10), period: '1', start: '09:00', end: '09:40', duration: '00:32', transcript: 'Today we are learning about fractions. A fraction represents a part of a whole. If we divide a pizza into four equal pieces and take one piece, we have one-fourth.', status: 'admin', notes: '', audioName: '' },
  { id: 'demo-2', title: 'Parts of a Plant', className: 'Class 5', subject: 'Science', topic: 'Parts of a Plant', teacher: 'Mr. Rahul', date: new Date().toISOString().slice(0,10), period: '2', start: '09:40', end: '10:20', duration: '00:25', transcript: 'A plant has roots, a stem, leaves, flowers and sometimes fruits. Roots absorb water and minerals from the soil.', status: 'published', notes: 'Approved for student revision.', audioName: '' },
  { id: 'demo-3', title: 'Nouns and Naming Words', className: 'Class 5', subject: 'English', topic: 'Nouns', teacher: 'Ms. Ananya', date: new Date().toISOString().slice(0,10), period: '3', start: '10:20', end: '11:00', duration: '00:28', transcript: 'A noun is a naming word. It can name a person, place, animal or thing.', status: 'approval', notes: '', audioName: '' }
];
const stages = [
  { id: 'recorded', label: 'Recorded' }, { id: 'admin', label: 'Admin review' }, { id: 'approval', label: 'Academic approval' }, { id: 'published', label: 'Published' }
];
const statusLabel = { recorded: 'Recorded', admin: 'Admin review', approval: 'Awaiting approval', changes: 'Changes requested', published: 'Published' };
const statusClass = { recorded: 'blue', admin: 'amber', approval: 'violet', changes: 'rose', published: 'green' };

function loadLessons() {
  try { const saved = localStorage.getItem(KEY); return saved ? JSON.parse(saved) : seed; }
  catch { return seed; }
}
function timeNow() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

function Dashboard({ currentUser, onLogout }) {
  const [role, setRole] = useState('Teacher');
  const [lessons, setLessons] = useState(loadLessons);
  const [activeId, setActiveId] = useState('demo-1');
  const [query, setQuery] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [notice, setNotice] = useState('Demo mode is active. Changes are saved in this browser.');
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordError, setRecordError] = useState('');
  const [audioUrls, setAudioUrls] = useState({});
  const [newLesson, setNewLesson] = useState({ className: 'Class 5', subject: 'Mathematics', topic: '', period: '1', start: '09:00', end: '09:40', teacher: 'Ms. Ananya' });
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const lessonsRef = useRef(lessons);


  useEffect(() => { lessonsRef.current = lessons; localStorage.setItem(KEY, JSON.stringify(lessons)); }, [lessons]);
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); if (mediaRef.current?.state === 'recording') mediaRef.current.stop(); Object.values(audioUrls).forEach(URL.revokeObjectURL); }, []);

  const filtered = useMemo(() => lessons.filter(l => `${l.title} ${l.subject} ${l.className} ${l.teacher}`.toLowerCase().includes(query.toLowerCase()) && (role !== 'Student' || l.status === 'published')), [lessons, query, role]);
  const active = lessons.find(l => l.id === activeId) || filtered[0] || lessons[0];
  const counts = { total: lessons.length, review: lessons.filter(l => l.status === 'admin').length, approval: lessons.filter(l => l.status === 'approval').length, published: lessons.filter(l => l.status === 'published').length };

  function updateLesson(id, patch) { setLessons(old => old.map(l => l.id === id ? { ...l, ...patch } : l)); }
  function createLesson(e) {
    e.preventDefault();
    const topic = newLesson.topic.trim(); if (!topic) return;
    const item = { id: `lesson-${Date.now()}`, title: `${newLesson.topic} — ${newLesson.subject}`, ...newLesson, date: new Date().toISOString().slice(0,10), duration: '00:00', transcript: '', status: 'recorded', notes: '', audioName: '' };
    setLessons(old => [item, ...old]); setActiveId(item.id); setShowNew(false); setNotice('Lesson created. You can now record or add a transcript.');
  }
  async function startRecording() {
    setRecordError('');
    if (!active) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setRecordError('This browser does not support recording. Try the latest Chrome or Edge on localhost.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream); chunksRef.current = [];
      recorder.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrls(old => { if (old[active.id]) URL.revokeObjectURL(old[active.id]); return { ...old, [active.id]: url }; });
        updateLesson(active.id, { status: 'admin', duration: new Date(elapsed * 1000).toISOString().slice(14,19), audioName: `lesson-${active.id}.webm` });
        stream.getTracks().forEach(t => t.stop()); setNotice('Recording stopped. Lesson sent to administration review in this demo. Download the audio if you want to keep it.');
      };
      mediaRef.current = recorder; recorder.start(); setRecording(true); setElapsed(0);
      timerRef.current = setInterval(() => setElapsed(v => v + 1), 1000);
    } catch { setRecordError('Microphone access was blocked. Allow microphone access in your browser settings and try again.'); }
  }
  function stopRecording() { if (timerRef.current) clearInterval(timerRef.current); timerRef.current = null; if (mediaRef.current?.state === 'recording') mediaRef.current.stop(); setRecording(false); }
  function downloadAudio() { if (!active || !audioUrls[active.id]) return; const a = document.createElement('a'); a.href = audioUrls[active.id]; a.download = active.audioName || 'lesson-recording.webm'; a.click(); }
  function transcribeWithBrowser() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setNotice('Speech recognition is unavailable in this browser. Paste/edit a transcript, or connect a server-side transcription API in the next development stage.'); return; }
    const recognition = new SpeechRecognition(); recognition.lang = 'en-IN'; recognition.continuous = true; recognition.interimResults = false;
    setNotice('Listening for a short live transcription. Speak near the microphone, then press Stop transcription.');
    recognition.onresult = e => { const text = Array.from(e.results).map(r => r[0].transcript).join(' '); updateLesson(active.id, { transcript: text }); };
    recognition.onerror = () => setNotice('Browser transcription failed. You can still type or paste the transcript.');
    recognition.onend = () => setNotice('Transcription session ended. Check and correct the text before submission.');
    recognition.start(); window.__classflowRecognition?.stop?.(); window.__classflowRecognition = recognition;
  }
  function stopTranscription() { window.__classflowRecognition?.stop?.(); }
  function adminSubmit() { updateLesson(active.id, { status: 'approval', notes: 'Submitted by administration for academic review.' }); setNotice('Lesson sent to academic approval.'); }
  function approve() { updateLesson(active.id, { status: 'published', notes: 'Approved for student revision.' }); setNotice('Lesson approved and published to the student dashboard.'); }
  function reject() { updateLesson(active.id, { status: 'changes', notes: 'Changes requested by academic reviewer.' }); setNotice('Changes requested. The lesson is not visible to students.'); }
  function resubmit() { updateLesson(active.id, { status: 'admin', notes: 'Resubmitted for administration review.' }); setNotice('Lesson returned to administration review.'); }
  function resetDemo() { if (!confirm('Reset all demo lessons and changes?')) return; setLessons(seed); setActiveId('demo-1'); setRole('Teacher'); setNotice('Demo data reset.'); }
  const mmss = n => `${String(Math.floor(n / 60)).padStart(2,'0')}:${String(n % 60).padStart(2,'0')}`;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><AudioLines size={22}/></div><div><strong>AI Teaching Assistant</strong><span>AI Teaching Assistant</span></div></div>
      <div className="school-pill"><GraduationCap size={17}/> St Paul School, Hudkeshwar, Nagpur <span className="live-dot"/></div>
      <div className="nav-caption">WORKSPACE</div>
      <button className="nav-item active"><LayoutDashboard size={18}/> Dashboard</button>
      <button className="nav-item" onClick={() => setRole('Teacher')}><Mic size={18}/> Record lesson</button>
      <button className="nav-item" onClick={() => setRole('Administration')}><Scissors size={18}/> Administration</button>
      <button className="nav-item" onClick={() => setRole('Academic reviewer')}><ShieldCheck size={18}/> Academic approval</button>
      <button className="nav-item" onClick={() => setRole('Student')}><Smartphone size={18}/> Student revision</button>
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><strong>Prototype mode</strong><p>Local demo data only. No lessons are uploaded to a school server.</p></div><div className="user-mini"><div className="avatar">{currentUser.charAt(0).toUpperCase()}</div><div><strong>{currentUser}</strong><span>Active session</span></div><button type="button" className="logout-btn" onClick={onLogout} title="Logout"><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb"><span className="breadcrumb-root">Workspace</span><ChevronRight size={14}/> <strong>Dashboard</strong></div><div className="top-actions"><span className="date-label"><Clock3 size={15}/> {new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><label className="role-switch"><Users size={16}/><select value={role} onChange={e=>setRole(e.target.value)} aria-label="Demo role"><option>Teacher</option><option>Administration</option><option>Academic reviewer</option><option>Student</option></select></label><button type="button" className="mobile-logout-btn" onClick={onLogout} aria-label="Log out" title="Log out"><LogOut size={16}/><span>Log out</span></button><div className="avatar top-avatar">CF</div></div></header>
      <section className="content">
        <div className="welcome-row"><div><div className="eyebrow">LEARN BETTER, EVERY DAY</div><h1>{role === 'Student' ? 'Your revision library' : role === 'Academic reviewer' ? 'Academic approval queue' : role === 'Administration' ? 'Lesson editing desk' : 'Good morning, Teacher'} <span className="wave">✦</span></h1><p className="subhead">{role === 'Student' ? 'Revisit approved classroom lessons whenever you need.' : 'Record, organize, review and share classroom learning in one place.'}</p></div><button className="primary-btn" onClick={()=>{setRole('Teacher');setShowNew(true)}}><Plus size={17}/> New lesson</button></div>
        <div className="notice"><span className="notice-icon">i</span><span>{notice}</span><button aria-label="Dismiss notice" onClick={()=>setNotice('')}><X size={15}/></button></div>
        <div className="stats-grid">
          <Stat icon={<BookOpen/>} label="Total lessons" value={counts.total} tone="blue" caption="Across all classes"/>
          <Stat icon={<Scissors/>} label="Admin review" value={counts.review} tone="amber" caption="Ready to edit"/>
          <Stat icon={<ShieldCheck/>} label="Awaiting approval" value={counts.approval} tone="violet" caption="Academic department"/>
          <Stat icon={<CheckCircle2/>} label="Published" value={counts.published} tone="green" caption="Available to students"/>
        </div>
        <div className="section-heading"><div><h2>{role === 'Student' ? 'Available lessons' : role === 'Academic reviewer' ? 'Pending academic review' : role === 'Administration' ? 'Lessons to review and edit' : 'Lesson workspace'}</h2><p>Every lesson moves through a controlled approval workflow.</p></div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search lessons..."/></div></div>
        <div className="workspace-grid">
          <section className="lesson-list panel"><div className="panel-title"><strong>Recent lessons</strong><span>{filtered.length} items</span></div>
            {filtered.length === 0 ? <div className="empty-state"><BookOpen size={28}/><strong>No lessons found</strong><p>Try another search, or create a lesson.</p></div> : filtered.map(l=><button key={l.id} className={`lesson-row ${active?.id===l.id?'selected':''}`} onClick={()=>setActiveId(l.id)}><div className={`subject-icon ${l.subject==='Mathematics'?'math':l.subject==='Science'?'science':'english'}`}>{l.subject==='Mathematics'?'∑':l.subject==='Science'?'⚛':'Aa'}</div><div className="lesson-row-main"><strong>{l.title}</strong><span>{l.className} · {l.subject} · Period {l.period}</span><small>{l.date} · {l.teacher}</small></div><span className={`status-badge ${statusClass[l.status]||'blue'}`}>{statusLabel[l.status]||l.status}</span></button>)}
          </section>
          <section className="detail-panel panel">{active ? <>
            <div className="detail-top"><div><div className="detail-kicker">LESSON DETAILS</div><h2>{active.title}</h2><p>{active.className} · {active.subject} · Period {active.period}</p></div><span className={`status-badge ${statusClass[active.status]||'blue'}`}>{statusLabel[active.status]||active.status}</span></div>
            <div className="meta-grid"><Meta label="Teacher" value={active.teacher}/><Meta label="Lesson date" value={active.date}/><Meta label="Period time" value={`${active.start} – ${active.end}`}/><Meta label="Duration" value={active.duration || 'Not recorded'}/></div>
            <div className="progress-area"><div className="progress-label"><strong>Publishing workflow</strong><span>{active.status==='published'?'4 of 4 complete':active.status==='approval'?'2 of 4 complete':active.status==='admin'?'1 of 4 complete':'In progress'}</span></div><div className="progress-track">{stages.map((s,i)=><span key={s.id} className={(active.status==='published'||(active.status==='approval'&&i<2)||(active.status==='admin'&&i<1))?'done':''}/>)}</div><div className="stage-labels">{stages.map(s=><span key={s.id}>{s.label}</span>)}</div></div>
            {role === 'Teacher' && <div className="record-card"><div className="record-head"><div className="record-icon"><Mic size={20}/></div><div><strong>Lesson recording</strong><p>Record the teacher's voice from your microphone.</p></div><span className={`record-state ${recording?'recording':''}`}><i/>{recording?'Recording':'Ready'}</span></div><div className="record-center"><div className={`mic-circle ${recording?'pulse':''}`}><Mic size={25}/></div><div className="timer">{mmss(elapsed)}</div><p>{recording?'Recording in progress. Keep this tab open.':'Start recording when the lesson is ready.'}</p><div className="record-buttons">{!recording?<button className="primary-btn" onClick={startRecording}><Mic size={16}/> Start recording</button>:<button className="danger-btn" onClick={stopRecording}><Square size={15} fill="currentColor"/> Stop recording</button>}{audioUrls[active.id]&&<button className="secondary-btn" onClick={downloadAudio}><Download size={16}/> Download audio</button>}</div>{recordError&&<p className="error-text">{recordError}</p>}</div><div className="transcript-tools"><button className="secondary-btn" onClick={transcribeWithBrowser}><AudioLines size={16}/> Try browser speech-to-text</button><button className="text-btn" onClick={stopTranscription}>Stop transcription</button></div><p className="small-note">Browser speech recognition availability depends on browser and internet. This demo does not yet call Google Cloud Speech-to-Text.</p></div>}
            {(role === 'Administration' || role === 'Academic reviewer' || role === 'Student' || role === 'Teacher') && <div className="transcript-section"><div className="transcript-heading"><div><FileText size={18}/><strong>{role==='Student'?'Lesson transcript':'Transcript & notes'}</strong></div>{role!=='Student'&&<span className="editable-label">Editable demo</span>}</div>{role==='Student'?<div className="student-transcript">{active.status==='published'?active.transcript||'No transcript has been added yet.': 'This lesson has not been published.'}</div>:<textarea value={active.transcript} onChange={e=>updateLesson(active.id,{transcript:e.target.value})} placeholder="Paste or type the transcript here. You can edit it before submitting..." rows={5} disabled={role==='Academic reviewer'&&active.status!=='approval'}/>}<div className="transcript-footer"><span>{(active.transcript||'').trim().split(/\s+/).filter(Boolean).length} words</span>{role==='Administration'&&<button className="primary-btn small" onClick={adminSubmit} disabled={active.status==='published'}><Send size={15}/> Submit for approval</button>}{role==='Academic reviewer'&&<div className="inline-actions"><button className="secondary-btn" onClick={reject}><X size={15}/> Request changes</button><button className="success-btn" onClick={approve}><Check size={15}/> Approve & publish</button></div>}{role==='Teacher'&&<button className="secondary-btn small" onClick={()=>{updateLesson(active.id,{status:'admin'});setNotice('Lesson saved and sent to administration review.')}}><Send size={15}/> Send to administration</button>}{role==='Student'&&active.status==='published'&&<button className="secondary-btn small" onClick={()=>setNotice('Revision mode: read the transcript, note key ideas and ask your teacher about anything unclear.')}><BookOpen size={15}/> Start revision</button>}</div></div>}
            {role==='Academic reviewer'&&active.status==='changes'&&<button className="secondary-btn" onClick={resubmit}>Return to administration review</button>}
            {role==='Student'&&active.status==='published'&&audioUrls[active.id]&&<audio controls src={audioUrls[active.id]} className="audio-player"/>}
            {active.notes&&<div className="notes-box"><strong>Latest workflow note</strong><p>{active.notes}</p></div>}
          </> : <div className="empty-state">Select a lesson to view its details.</div>}</section>
        </div>
        <div className="bottom-grid"><section className="panel tips-panel"><div className="tip-icon"><ShieldCheck size={20}/></div><div><strong>Approval comes before publishing</strong><p>Only lessons marked Published appear in the student dashboard. If content changes after approval, create a new version and review it again.</p></div></section><section className="panel demo-panel"><div><strong>Prototype controls</strong><p>Switch roles from the top-right menu to demonstrate the different departments.</p></div><button className="secondary-btn" onClick={resetDemo}>Reset demo data</button></section></div>
        <footer>AI Teaching Assistant prototype <span>·</span> Built for a school workflow demonstration <span>·</span> Not yet a production secure system</footer>
      </section>
    </main>
    {showNew&&<div className="modal-backdrop" onClick={()=>setShowNew(false)}><form className="modal" onSubmit={createLesson} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Create a lesson</h2><p>Set the class and period before recording.</p></div><button type="button" className="icon-button" onClick={()=>setShowNew(false)}><X size={18}/></button></div><label>Lesson topic<input required autoFocus value={newLesson.topic} onChange={e=>setNewLesson({...newLesson,topic:e.target.value})} placeholder="e.g. Fractions"/></label><div className="form-grid"><label>Class<select value={newLesson.className} onChange={e=>setNewLesson({...newLesson,className:e.target.value})}><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label>Subject<select value={newLesson.subject} onChange={e=>setNewLesson({...newLesson,subject:e.target.value})}><option>Mathematics</option><option>Science</option><option>English</option><option>Social Studies</option><option>Marathi</option><option>Hindi</option></select></label><label>Period<select value={newLesson.period} onChange={e=>setNewLesson({...newLesson,period:e.target.value})}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label><label>Teacher<input value={newLesson.teacher} onChange={e=>setNewLesson({...newLesson,teacher:e.target.value})}/></label><label>Start time<input type="time" value={newLesson.start} onChange={e=>setNewLesson({...newLesson,start:e.target.value})}/></label><label>End time<input type="time" value={newLesson.end} onChange={e=>setNewLesson({...newLesson,end:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowNew(false)}>Cancel</button><button type="submit" className="primary-btn"><Plus size={16}/> Create lesson</button></div></form></div>}
  </div>;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return localStorage.getItem(AUTH_KEY) || '';
    } catch {
      return '';
    }
  });

  function handleLogin(username) {
    setCurrentUser(username);
    localStorage.setItem(AUTH_KEY, username);
  }

  function handleLogout() {
    setCurrentUser('');
    localStorage.removeItem(AUTH_KEY);
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard currentUser={currentUser} onLogout={handleLogout} />;
}

function Stat({icon,label,value,tone,caption}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-content"><span>{label}</span><strong>{value}</strong><small>{caption}</small></div><div className={`stat-spark ${tone}`}>↗</div></div>; }
function Meta({label,value}) { return <div className="meta-item"><span>{label}</span><strong>{value||'—'}</strong></div>; }
