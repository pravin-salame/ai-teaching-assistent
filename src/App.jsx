import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, BookOpen, Check, CheckCircle2, ChevronRight, CircleHelp, Clock3, Download, FileAudio, FileText, GraduationCap, Mic, Pause, Play, Plus, Scissors, Search, Send, ShieldCheck, Smartphone, Square, Users, X, LogOut, ChevronDown } from 'lucide-react';
import Login, { Credits, QUOTE, SCHOOL_LOGO } from './Login';

const KEY = 'classflow-lessons-v1';
const AUTH_KEY = 'classflow-auth-v1';
const seed = [
  { id: 'demo-1', title: 'Fractions: Parts of a Whole', className: 'Class 5', subject: 'Mathematics', topic: 'Fractions', teacher: 'Ms. Ananya', date: new Date().toISOString().slice(0,10), period: '1', start: '09:00', end: '09:40', duration: '00:32', transcript: 'Today we are learning about fractions. A fraction represents a part of a whole. If we divide a pizza into four equal pieces and take one piece, we have one-fourth.', status: 'admin', notes: '', audioName: '' },
  { id: 'demo-2', title: 'Parts of a Plant', className: 'Class 5', subject: 'Science', topic: 'Parts of a Plant', teacher: 'Mr. Rahul', date: new Date().toISOString().slice(0,10), period: '2', start: '09:40', end: '10:20', duration: '00:25', transcript: 'A plant has roots, a stem, leaves, flowers and sometimes fruits. Roots absorb water and minerals from the soil.', status: 'published', notes: 'Approved for student revision.', audioName: '' },
  { id: 'demo-3', title: 'Nouns and Naming Words', className: 'Class 5', subject: 'English', topic: 'Nouns', teacher: 'Ms. Ananya', date: new Date().toISOString().slice(0,10), period: '3', start: '10:20', end: '11:00', duration: '00:28', transcript: 'A noun is a naming word. It can name a person, place, animal or thing.', status: 'approval', notes: '', audioName: '' }
];
const schoolPhotos = [
  'https://content.jdmagicbox.com/v2/comp/nagpur/c7/0712px712.x712.140313113200.g1c7/catalogue/st-paul-school-hudkeswar-road-nagpur-junior-colleges-7117cegkb5-250.jpg',
  'https://static.toiimg.com/thumb/msid-70198877,width-1280,height-720,imgsize-68770,resizemode-72,overlay-toi_sw,pt-32,y_pad-40/photo.jpg',
  'https://www.nagpurshiksha.com/wp-content/uploads/2025/12/St-Paul-Junior-Senior-College.webp'
];
const stages = [
  { id: 'recorded', label: 'Recorded' }, { id: 'admin', label: 'Admin review' }, { id: 'approval', label: 'Academic approval' }, { id: 'published', label: 'Published' }
];
const statusLabel = { recorded: 'Recorded', admin: 'Admin review', approval: 'Awaiting approval', changes: 'Changes requested', published: 'Published' };
const statusTip = { recorded: 'Recorded, not yet sent for review', admin: 'Administration is editing this lesson', approval: 'Waiting for the academic department', changes: 'Reviewer asked for changes — not visible to students', published: 'Live in the student revision library' };
const navTip = { Teacher: 'Create and record lessons', Administration: 'Edit transcripts and submit for approval', 'Academic reviewer': 'Approve or return lessons', Student: 'Revise published lessons' };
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
  const [photos, setPhotos] = useState(schoolPhotos);
  const [logoFailed, setLogoFailed] = useState(false);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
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


  useEffect(() => { lessonsRef.current = lessons; try { localStorage.setItem(KEY, JSON.stringify(lessons)); } catch {} }, [lessons]);
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); if (mediaRef.current?.state === 'recording') mediaRef.current.stop(); Object.values(audioUrls).forEach(URL.revokeObjectURL); }, []);

  const filtered = useMemo(() => lessons.filter(l => `${l.title} ${l.subject} ${l.className} ${l.teacher}`.toLowerCase().includes(query.toLowerCase()) && (role !== 'Student' || l.status === 'published')), [lessons, query, role]);
  const active = filtered.find(l => l.id === activeId) || filtered[0];
  const counts = { total: lessons.length, review: lessons.filter(l => l.status === 'admin').length, approval: lessons.filter(l => l.status === 'approval').length, published: lessons.filter(l => l.status === 'published').length };

  function updateLesson(id, patch) { setLessons(old => old.map(l => l.id === id ? { ...l, ...patch } : l)); }
  function createLesson(e) {
    e.preventDefault();
    const topic = newLesson.topic.trim(); if (!topic) return;
    const item = { id: `lesson-${Date.now()}`, ...newLesson, topic, title: `${topic} — ${newLesson.subject}`, date: new Date().toISOString().slice(0,10), duration: '00:00', transcript: '', status: 'recorded', notes: '', audioName: '' };
    setLessons(old => [item, ...old]); setActiveId(item.id); setShowNew(false); setNewLesson(n => ({ ...n, topic: '' })); setNotice('Lesson created. You can now record or add a transcript.');
  }
  async function startRecording() {
    setRecordError('');
    if (!active) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setRecordError('This browser does not support recording. Try the latest Chrome or Edge on localhost.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream); chunksRef.current = [];
      recorder.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      const startedAt = Date.now();
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrls(old => { if (old[active.id]) URL.revokeObjectURL(old[active.id]); return { ...old, [active.id]: url }; });
        updateLesson(active.id, { status: 'admin', duration: new Date(Date.now() - startedAt).toISOString().slice(14,19), audioName: `lesson-${active.id}.webm` });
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
  useEffect(() => { if (role !== 'Teacher' && recording) stopRecording(); }, [role]);
  useEffect(() => { const esc = e => e.key === 'Escape' && setShowNew(false); addEventListener('keydown', esc); return () => removeEventListener('keydown', esc); }, []);
  useEffect(() => { if (paused) return; const t = setInterval(() => setSlide(n => n + 1), 5000); return () => clearInterval(t); }, [paused]);
  const hour = new Date().getHours(), greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const navCount = { Teacher: lessons.filter(l => l.status === 'recorded' || l.status === 'changes').length, Administration: counts.review, 'Academic reviewer': counts.approval, Student: counts.published };
  const nav = (r, icon, label) => <button data-tip={navTip[r]} className={`nav-item ${role === r ? 'active' : ''}`} onClick={() => setRole(r)} aria-current={role === r ? 'page' : undefined}><span className="nav-icon">{icon}</span><span className="nav-text">{label}<small>{navTip[r]}</small></span>{navCount[r] > 0 && <em className="nav-count">{navCount[r]}</em>}</button>;
  const mmss = n => `${String(Math.floor(n / 60)).padStart(2,'0')}:${String(n % 60).padStart(2,'0')}`;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className={`brand-mark ${logoFailed ? '' : 'has-logo'}`}>{logoFailed ? <AudioLines size={22}/> : <img src={SCHOOL_LOGO} alt="St Paul School logo" referrerPolicy="no-referrer" onError={() => setLogoFailed(true)}/>}</div><div><strong>AI Teaching Assistant</strong><span>Classroom workflow</span></div></div>
      <div className="school-pill" data-tip="Your school workspace is online"><GraduationCap size={17}/> St Paul School, Hudkeshwar, Nagpur <span className="live-dot"/></div>
      <div className="nav-caption">WORKSPACE</div>
      {nav('Teacher', <Mic size={18}/>, 'Record lesson')}
      {nav('Administration', <Scissors size={18}/>, 'Administration')}
      {nav('Academic reviewer', <ShieldCheck size={18}/>, 'Academic approval')}
      {nav('Student', <Smartphone size={18}/>, 'Student revision')}
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><strong>How it works</strong><ol className="help-steps"><li>Teacher records</li><li>Admin edits</li><li>Reviewer approves</li><li>Students revise</li></ol><p>Demo data stays in this browser.</p></div><div className="user-mini"><div className="avatar" data-tip={`Signed in as ${currentUser}`}>{currentUser.charAt(0).toUpperCase()}</div><div><strong>{currentUser}</strong><span>Active session</span></div><button type="button" className="logout-btn" onClick={onLogout} data-tip="Log out"><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb"><span className="breadcrumb-root">Workspace</span><ChevronRight size={14}/> <strong>{role}</strong></div><div className="top-actions"><span className="date-label" data-tip="Today"><Clock3 size={15}/> {new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><label className="role-switch" data-tip="Switch role to preview each department"><Users size={16}/><span className="role-switch-label">Viewing as</span><select value={role} onChange={e=>setRole(e.target.value)} aria-label="Viewing as role"><option value="Teacher">👩‍🏫 Teacher</option><option value="Administration">🗂️ Administration</option><option value="Academic reviewer">✅ Academic reviewer</option><option value="Student">🎒 Student</option></select><ChevronDown size={15} className="role-switch-chevron"/></label><button type="button" className="mobile-logout-btn" onClick={onLogout} aria-label="Log out" data-tip="Log out"><LogOut size={16}/><span>Log out</span></button><div className="avatar top-avatar" data-tip={`Signed in as ${currentUser}`}>{currentUser.charAt(0).toUpperCase()}</div></div></header>
      <section className="content">
        <div className="welcome-row"><div><div className="eyebrow">LEARN BETTER, EVERY DAY</div><h1>{role === 'Student' ? 'Your revision library' : role === 'Academic reviewer' ? 'Academic approval queue' : role === 'Administration' ? 'Lesson editing desk' : `${greeting}, ${currentUser}`} <span className="wave">✦</span></h1><p className="subhead">{role === 'Student' ? 'Revisit approved classroom lessons whenever you need.' : 'Record, organize, review and share classroom learning in one place.'}</p></div>{role === 'Teacher' && <button className="primary-btn" data-tip="Set up a new lesson before recording" onClick={()=>setShowNew(true)}><Plus size={17}/> New lesson</button>}</div>
        {photos.length > 0 && <div className="banner" aria-label="School photos" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
          {photos.map((src,i)=><div key={src} className={`banner-slide ${i===slide%photos.length?'on':''}`} style={{'--bg':`url("${src}")`}}><img src={src} alt="St Paul School, Nagpur" referrerPolicy="no-referrer" onError={()=>setPhotos(p=>p.filter(x=>x!==src))}/></div>)}
          <div className="banner-caption"><strong>St Paul School</strong><em>“{QUOTE}”</em><span>Hudkeshwar, Nagpur</span></div>
          {photos.length > 1 && <div className="banner-dots">{photos.map((src,i)=><button key={src} className={i===slide%photos.length?'on':''} aria-label={`Show photo ${i+1}`} data-tip={`Photo ${i+1}`} onClick={()=>setSlide(i)}/>)}</div>}
        </div>}
        {notice && <div className="notice" role="status"><span className="notice-icon">i</span><span>{notice}</span><button aria-label="Dismiss notice" data-tip="Dismiss" onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {role !== 'Student' && <div className="stats-grid">
          <Stat icon={<BookOpen/>} label="Total lessons" value={counts.total} tone="blue" caption="Across all classes" tip="Every lesson in the system"/>
          <Stat icon={<Scissors/>} label="Admin review" value={counts.review} tone="amber" caption="Ready to edit" tip="Lessons administration still has to edit"/>
          <Stat icon={<ShieldCheck/>} label="Awaiting approval" value={counts.approval} tone="violet" caption="Academic department" tip="Lessons waiting for academic approval"/>
          <Stat icon={<CheckCircle2/>} label="Published" value={counts.published} tone="green" caption="Available to students" tip="Lessons students can revise now"/>
        </div>}
        <div className="section-heading"><div><h2>{role === 'Student' ? 'Available lessons' : role === 'Academic reviewer' ? 'Pending academic review' : role === 'Administration' ? 'Lessons to review and edit' : 'Lesson workspace'}</h2><p>Every lesson moves through a controlled approval workflow.</p></div><div className="searchbox" data-tip="Search by title, subject, class or teacher"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search lessons..."/></div></div>
        <div className="workspace-grid">
          <section className="lesson-list panel"><div className="panel-title"><strong>Recent lessons</strong><span>{filtered.length} items</span></div>
            {filtered.length === 0 ? <div className="empty-state"><BookOpen size={28}/><strong>No lessons found</strong><p>Try another search, or create a lesson.</p></div> : filtered.map(l=><button key={l.id} className={`lesson-row ${active?.id===l.id?'selected':''}`} onClick={()=>setActiveId(l.id)}><div className={`subject-icon ${l.subject==='Mathematics'?'math':l.subject==='Science'?'science':'english'}`}>{l.subject==='Mathematics'?'∑':l.subject==='Science'?'⚛':'Aa'}</div><div className="lesson-row-main"><strong>{l.title}</strong><span>{l.className} · {l.subject} · Period {l.period}</span><small>{l.date} · {l.teacher}</small></div><span data-tip={statusTip[l.status]} className={`status-badge ${statusClass[l.status]||'blue'}`}>{statusLabel[l.status]||l.status}</span></button>)}
          </section>
          <section className="detail-panel panel">{active ? <>
            <div className="detail-top"><div><div className="detail-kicker">LESSON DETAILS</div><h2>{active.title}</h2><p>{active.className} · {active.subject} · Period {active.period}</p></div><span data-tip={statusTip[active.status]} className={`status-badge ${statusClass[active.status]||'blue'}`}>{statusLabel[active.status]||active.status}</span></div>
            <div className="meta-grid"><Meta label="Teacher" value={active.teacher}/><Meta label="Lesson date" value={active.date}/><Meta label="Period time" value={`${active.start} – ${active.end}`}/><Meta label="Duration" value={active.duration || 'Not recorded'}/></div>
            <div className="progress-area"><div className="progress-label"><strong>Publishing workflow</strong><span>{active.status==='published'?'4 of 4 complete':active.status==='approval'?'2 of 4 complete':active.status==='admin'?'1 of 4 complete':'In progress'}</span></div><div className="progress-track" data-tip="Recorded → Admin review → Academic approval → Published">{stages.map((s,i)=><span key={s.id} className={(active.status==='published'||(active.status==='approval'&&i<2)||(active.status==='admin'&&i<1))?'done':''}/>)}</div><div className="stage-labels">{stages.map(s=><span key={s.id}>{s.label}</span>)}</div></div>
            {role === 'Teacher' && <div className="record-card"><div className="record-head"><div className="record-icon"><Mic size={20}/></div><div><strong>Lesson recording</strong><p>Record the teacher's voice from your microphone.</p></div><span className={`record-state ${recording?'recording':''}`}><i/>{recording?'Recording':'Ready'}</span></div><div className="record-center"><div className={`mic-circle ${recording?'pulse':''}`}><Mic size={25}/></div><div className="timer">{mmss(elapsed)}</div><p>{recording?'Recording in progress. Keep this tab open.':'Start recording when the lesson is ready.'}</p><div className="record-buttons">{!recording?<button className="primary-btn" data-tip="Record your voice from the microphone" onClick={startRecording}><Mic size={16}/> Start recording</button>:<button className="danger-btn" data-tip="Stop and send to admin review" onClick={stopRecording}><Square size={15} fill="currentColor"/> Stop recording</button>}{audioUrls[active.id]&&<button className="secondary-btn" data-tip="Save the recording to this device" onClick={downloadAudio}><Download size={16}/> Download audio</button>}</div>{recordError&&<p className="error-text">{recordError}</p>}</div><div className="transcript-tools"><button className="secondary-btn" data-tip="Live speech-to-text (works best in Chrome or Edge)" onClick={transcribeWithBrowser}><AudioLines size={16}/> Try browser speech-to-text</button><button className="text-btn" data-tip="Stop listening" onClick={stopTranscription}>Stop transcription</button></div><p className="small-note">Browser speech recognition availability depends on browser and internet. This demo does not yet call Google Cloud Speech-to-Text.</p></div>}
            {(role === 'Administration' || role === 'Academic reviewer' || role === 'Student' || role === 'Teacher') && <div className="transcript-section"><div className="transcript-heading"><div><FileText size={18}/><strong>{role==='Student'?'Lesson transcript':'Transcript & notes'}</strong></div>{role!=='Student'&&<span className="editable-label">Editable demo</span>}</div>{role==='Student'?<div className="student-transcript">{active.status==='published'?active.transcript||'No transcript has been added yet.': 'This lesson has not been published.'}</div>:<textarea data-tip="Type, paste or correct the transcript" value={active.transcript} onChange={e=>updateLesson(active.id,{transcript:e.target.value})} placeholder="Paste or type the transcript here. You can edit it before submitting..." rows={5} disabled={role==='Academic reviewer'&&active.status!=='approval'}/>}<div className="transcript-footer"><span>{(active.transcript||'').trim().split(/\s+/).filter(Boolean).length} words</span>{role==='Administration'&&<button className="secondary-btn small" data-tip="Send to the academic department" onClick={adminSubmit} disabled={active.status==='published'}><Send size={15}/> Submit for approval</button>}{role==='Academic reviewer'&&<div className="inline-actions"><button className="secondary-btn" data-tip="Send back without publishing" onClick={reject}><X size={15}/> Request changes</button><button className="success-btn" data-tip="Publish to the student library" onClick={approve}><Check size={15}/> Approve & publish</button></div>}{role==='Teacher'&&<button className="secondary-btn small" data-tip="Send this lesson for admin review" onClick={()=>{updateLesson(active.id,{status:'admin'});setNotice('Lesson saved and sent to administration review.')}}><Send size={15}/> Send to administration</button>}{role==='Student'&&active.status==='published'&&<button className="secondary-btn small" data-tip="Show revision tips" onClick={()=>setNotice('Revision mode: read the transcript, note key ideas and ask your teacher about anything unclear.')}><BookOpen size={15}/> Start revision</button>}</div></div>}
            {role==='Academic reviewer'&&active.status==='changes'&&<button className="secondary-btn" data-tip="Return the lesson for editing" onClick={resubmit}>Return to administration review</button>}
            {role==='Student'&&active.status==='published'&&audioUrls[active.id]&&<audio controls src={audioUrls[active.id]} className="audio-player"/>}
            {active.notes&&<div className="notes-box"><strong>Latest workflow note</strong><p>{active.notes}</p></div>}
          </> : <div className="empty-state">Select a lesson to view its details.</div>}</section>
        </div>
        <div className="bottom-grid"><section className="panel tips-panel"><div className="tip-icon"><ShieldCheck size={20}/></div><div><strong>Approval comes before publishing</strong><p>Only lessons marked Published appear in the student dashboard. If content changes after approval, create a new version and review it again.</p></div></section><section className="panel demo-panel"><div><strong>Prototype controls</strong><p>Switch roles from the top-right menu to demonstrate the different departments.</p></div><button className="secondary-btn" data-tip="Restore the original demo lessons" onClick={resetDemo}>Reset demo data</button></section></div>
      </section>
      <Credits/>
    </main>
    {showNew&&<div className="modal-backdrop" onClick={()=>setShowNew(false)}><form className="modal" onSubmit={createLesson} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Create a lesson</h2><p>Set the class and period before recording.</p></div><button type="button" className="icon-button" data-tip="Close" onClick={()=>setShowNew(false)}><X size={18}/></button></div><label>Lesson topic<input required autoFocus value={newLesson.topic} onChange={e=>setNewLesson({...newLesson,topic:e.target.value})} placeholder="e.g. Fractions"/></label><div className="form-grid"><label>Class<select value={newLesson.className} onChange={e=>setNewLesson({...newLesson,className:e.target.value})}><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label>Subject<select value={newLesson.subject} onChange={e=>setNewLesson({...newLesson,subject:e.target.value})}><option>Mathematics</option><option>Science</option><option>English</option><option>Social Studies</option><option>Marathi</option><option>Hindi</option></select></label><label>Period<select value={newLesson.period} onChange={e=>setNewLesson({...newLesson,period:e.target.value})}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label><label>Teacher<input value={newLesson.teacher} onChange={e=>setNewLesson({...newLesson,teacher:e.target.value})}/></label><label>Start time<input type="time" value={newLesson.start} onChange={e=>setNewLesson({...newLesson,start:e.target.value})}/></label><label>End time<input type="time" value={newLesson.end} onChange={e=>setNewLesson({...newLesson,end:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowNew(false)}>Cancel</button><button type="submit" className="primary-btn"><Plus size={16}/> Create lesson</button></div></form></div>}
    <Assistant role={role}/>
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

  return <>{currentUser ? <Dashboard currentUser={currentUser} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />}<Tooltip/></>;
}

function Stat({icon,label,value,tone,caption,tip}) { return <div className="stat-card" data-tip={tip}><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-content"><span>{label}</span><strong>{value}</strong><small>{caption}</small></div><div className={`stat-spark ${tone}`}>↗</div></div>; }
const guideTips = {
  Teacher: ['Hi! I am your AI guide. Tap “New lesson” to set the class and period first.', 'Press “Start recording” and keep this tab open while you teach.', 'Try browser speech-to-text, then correct the transcript by hand.', 'All set? Click “Send to administration” for review.'],
  Administration: ['Pick a lesson with the amber “Admin review” badge.', 'Tidy the transcript: fix spelling and remove off-topic parts.', 'Click “Submit for approval” to send it to the academic team.'],
  'Academic reviewer': ['Lessons waiting for you have a violet badge.', '“Approve & publish” makes the lesson visible to students.', '“Request changes” sends it back without publishing.'],
  Student: ['Only approved lessons appear here — they are safe to revise from.', 'Search by subject or topic to find a lesson quickly.', 'Press “Start revision” and write down the key ideas.']
};
const funLines = ['Why was the math book sad? It had too many problems! 📘', 'Fun fact: an octopus has three hearts! 🐙', 'Brain break! Stretch your arms up high for 5 seconds 🙆', 'Why did the student eat the homework? The teacher said it was a piece of cake! 🍰', 'Fun fact: honey never spoils, even after 3,000 years! 🍯', 'Sip some water — a happy brain is a hydrated brain 💧', 'What do you call a sleeping dinosaur? A dino-snore! 🦕', 'Fun fact: a day on Venus is longer than its year! 🪐'];
// Hand-drawn cartoon student (free, no library). girl = pigtails + ribbons, boy = short hair.
function Kid({ girl }) {
  const hair = '#3b2416', skin = '#f6c9a0', shirt = '#1fb46b';
  return <svg viewBox="0 0 100 120" width="84" height="100" aria-hidden="true">
    {girl && <><circle cx="19" cy="42" r="10" fill={hair}/><circle cx="81" cy="42" r="10" fill={hair}/><circle cx="25" cy="33" r="4" fill="#ff6fa8"/><circle cx="75" cy="33" r="4" fill="#ff6fa8"/></>}
    <rect x="21" y="80" width="9" height="24" rx="4.5" fill={shirt}/><circle cx="25.5" cy="105" r="5" fill={skin}/>
    <g className="kid-arm"><rect x="70" y="58" width="9" height="26" rx="4.5" fill={shirt}/><circle cx="74.5" cy="56" r="5.5" fill={skin}/></g>
    <rect x="28" y="74" width="44" height="40" rx="15" fill={shirt}/><path d="M40 74 L50 86 L60 74Z" fill="#fff"/><rect x="44" y="66" width="12" height="10" fill={skin}/>
    <circle cx="25" cy="48" r="5" fill={skin}/><circle cx="75" cy="48" r="5" fill={skin}/><circle cx="50" cy="46" r="26" fill={skin}/>
    <path d={girl ? 'M23 46 Q22 16 50 15 Q78 16 77 46 Q74 30 62 26 Q52 34 36 28 Q27 33 23 46Z' : 'M24 40 Q26 16 50 16 Q74 16 76 40 Q70 29 60 27 Q52 33 40 28 Q30 31 24 40Z'} fill={hair}/>
    <g className="kid-eyes"><ellipse cx="40" cy="48" rx="3.5" ry="4.5" fill="#263e60"/><ellipse cx="60" cy="48" rx="3.5" ry="4.5" fill="#263e60"/><circle cx="41.3" cy="46.3" r="1.2" fill="#fff"/><circle cx="61.3" cy="46.3" r="1.2" fill="#fff"/></g>
    <ellipse cx="33" cy="57" rx="5" ry="3" fill="#ff9fb0" opacity=".7"/><ellipse cx="67" cy="57" rx="5" ry="3" fill="#ff9fb0" opacity=".7"/>
    <path d="M42 58 Q50 66 58 58" stroke="#8a3b2e" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
  </svg>;
}
function Assistant({ role }) {
  const tips = guideTips[role] || guideTips.Teacher;
  const [open, setOpen] = useState(true);
  const [i, setI] = useState(0);
  const [typing, setTyping] = useState(true);
  const [fun, setFun] = useState('');
  // The girl and boy take turns: random first, then swap on every module (role) change and every drop-in.
  const [turn, setTurn] = useState(() => Math.random() * 2 | 0);
  const girl = turn % 2 === 0;
  const name = girl ? 'Vaidehi' : 'Rudransh';
  useEffect(() => { setI(0); setOpen(true); setTurn(t => t + 1); }, [role]);
  useEffect(() => { setTyping(true); const t = setTimeout(() => setTyping(false), 700); return () => clearTimeout(t); }, [i, role, open]);
  // Drops in every 45s with a joke or fun fact while the tips bubble is closed; leaves after 8s.
  useEffect(() => { if (open) return; const t = setInterval(() => { setTurn(t => t + 1); setFun(funLines[Math.random() * funLines.length | 0]); }, 45000); return () => clearInterval(t); }, [open]);
  useEffect(() => { if (!fun) return; const t = setTimeout(() => setFun(''), 8000); return () => clearTimeout(t); }, [fun]);
  return <div className={`assistant ${fun ? 'waving' : ''}`}>
    {open ? <div className="assistant-bubble" role="status">
      <div className="assistant-head"><strong>{name} · your guide</strong><button aria-label="Close guide" data-tip="Close guide" onClick={() => setOpen(false)}><X size={14}/></button></div>
      {typing ? <div className="assistant-typing"><i/><i/><i/></div> : <p key={i}>{tips[i % tips.length]}</p>}
      <div className="assistant-foot"><span>Tip {i % tips.length + 1} of {tips.length}</span><button data-tip="Show another tip" onClick={() => setI(n => n + 1)}>Next tip →</button></div>
    </div> : fun && <div className="assistant-bubble fun" role="status" onClick={() => setFun('')}><p>{fun}</p></div>}
    <button className="assistant-bot" aria-label={open ? `Hide ${name}` : `Show ${name}`} data-tip={`Hi, I'm ${name}! Click me for tips`} onClick={() => { setFun(''); setOpen(o => !o); }}><Kid key={turn} girl={girl}/></button>
  </div>;
}
// One floating tooltip for every element with data-tip (works on inputs, never clipped by overflow).
function Tooltip() {
  const [tip, setTip] = useState(null);
  useEffect(() => {
    const show = e => {
      const el = e.target.closest?.('[data-tip]');
      if (!el?.dataset.tip) return setTip(null);
      const r = el.getBoundingClientRect(), below = r.top < 60;
      setTip({ text: el.dataset.tip, below, x: Math.min(Math.max(r.left + r.width / 2, 130), innerWidth - 130), y: below ? r.bottom : r.top });
    };
    const hide = () => setTip(null);
    document.addEventListener('mouseover', show); document.addEventListener('focusin', show);
    addEventListener('scroll', hide, true); document.addEventListener('pointerdown', hide);
    return () => { document.removeEventListener('mouseover', show); document.removeEventListener('focusin', show); removeEventListener('scroll', hide, true); document.removeEventListener('pointerdown', hide); };
  }, []);
  return tip && <div key={tip.text + tip.x} className={`tooltip ${tip.below ? 'below' : ''}`} role="tooltip" style={{ left: tip.x, top: tip.y }}>{tip.text}</div>;
}
function Meta({label,value}) { return <div className="meta-item"><span>{label}</span><strong>{value||'—'}</strong></div>; }
