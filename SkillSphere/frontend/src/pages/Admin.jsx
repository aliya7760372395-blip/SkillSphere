import { useEffect, useState } from "react";
import { Users, BookOpen, ClipboardCheck, Plus, Trash2 } from "lucide-react";
import api from "../services/api";

const blank = { title: "", category: "", description: "", level: "Beginner", duration: "4 weeks" };

export default function Admin() {
  const [stats, setStats] = useState({ students: 0, courses: 0, enrollments: 0 });
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const [s,c] = await Promise.all([api.get("/admin/overview"), api.get("/courses")]);
    setStats(s.data); setCourses(c.data);
  };
  useEffect(()=>{ load().catch(()=>setError("Unable to load admin information.")); }, []);

  const submit = async (e) => {
    e.preventDefault(); setMessage(""); setError("");
    try { await api.post("/admin/courses", form); setForm(blank); setMessage("Course created successfully."); await load(); }
    catch(err) { setError(err.response?.data?.message || "Could not create course."); }
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this course and its enrollments?")) return;
    try { await api.delete(`/admin/courses/${id}`); setMessage("Course deleted."); await load(); }
    catch(err) { setError(err.response?.data?.message || "Could not delete course."); }
  };

  return <div><div className="section-heading"><div><p className="eyebrow">CONTROL CENTRE</p><h1>Admin dashboard</h1><p className="muted">Manage the SkillSphere learning space.</p></div></div>
    {message && <div className="success">{message}</div>}{error && <div className="error">{error}</div>}
    <div className="stats-grid">
      <div className="stat-card"><span className="stat-icon"><Users/></span><small>Students</small><strong>{stats.students}</strong></div>
      <div className="stat-card"><span className="stat-icon"><BookOpen/></span><small>Courses</small><strong>{stats.courses}</strong></div>
      <div className="stat-card"><span className="stat-icon"><ClipboardCheck/></span><small>Enrollments</small><strong>{stats.enrollments}</strong></div>
    </div>
    <div className="admin-layout">
      <section className="panel"><h2><Plus size={19}/> Add a course</h2><form onSubmit={submit} className="admin-form">
        <label>Course title</label><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. JavaScript Fundamentals"/>
        <label>Category</label><input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="e.g. Web Development"/>
        <label>Description</label><textarea required rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What will students learn?"/>
        <label>Level</label><select value={form.level} onChange={e=>setForm({...form,level:e.target.value})}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
        <label>Duration</label><input value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}/>
        <button className="primary-button full">Publish course</button>
      </form></section>
      <section className="panel"><h2><BookOpen size={19}/> Manage courses</h2><div className="manage-list">
        {courses.map(c=><div className="manage-item" key={c._id}><div><strong>{c.title}</strong><small>{c.category} · {c.level}</small></div><button className="icon-button danger" onClick={()=>remove(c._id)} title={`Delete ${c.title}`}><Trash2 size={17}/></button></div>)}
        {!courses.length && <p className="muted">No courses yet.</p>}
      </div></section>
    </div>
  </div>;
}
