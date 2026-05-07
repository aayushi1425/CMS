import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { INDORE_WARDS } from '../constants/wards';
import { validateRequired, validateMinLength, validateLatitude, validateLongitude, validateFile } from '../utils/validators';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const PRIORITY_STYLES = {
  low: 'text-slate-600',
  medium: 'text-amber-600',
  high: 'text-orange-600',
  urgent: 'text-red-600',
};

const DUMMY_CATEGORIES = [
  { id: 1, name: 'Roads & Potholes', department_name: 'Public Works' },
  { id: 2, name: 'Water Supply', department_name: 'Water Department' },
  { id: 3, name: 'Garbage & Sanitation', department_name: 'Sanitation' },
  { id: 4, name: 'Street Lighting', department_name: 'Electrical' },
  { id: 5, name: 'Drainage Issue', department_name: 'Drainage' },
  { id: 6, name: 'Parks & Gardens', department_name: 'Horticulture' },
  { id: 7, name: 'Encroachment', department_name: 'Anti-Encroachment' },
  { id: 8, name: 'Traffic & Signals', department_name: 'Traffic' },
];

export default function NewComplaintPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(DUMMY_CATEGORIES);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [ward, setWard] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    complaintsAPI.getCategories()
      .then(({ data }) => {
        let list = [];
        if (Array.isArray(data)) list = data;
        else if (data && Array.isArray(data.results)) list = data.results;
        if (list.length > 0) setCategories(list);
      })
      .catch(() => {});
  }, []);

  const fillDemo = () => {
    setTitle('Severe pothole on MG Road near High Court');
    setCategory(categories[0]?.id || 1);
    setPriority('high');
    setDescription('There is a large pothole approximately 3 feet wide and 1 foot deep on MG Road near the High Court junction. Multiple vehicles have been damaged. The pothole appeared after recent heavy rains and poses a serious safety hazard especially at night. Immediate repair is urgently needed.');
    setAddress('MG Road, Near High Court Junction, Indore, MP');
    setWard('14');
    setLatitude('22.7196');
    setLongitude('75.8577');
    toast.success('Demo data filled!');
  };

  const autoDetect = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLatitude(pos.coords.latitude.toFixed(6)); setLongitude(pos.coords.longitude.toFixed(6)); toast.success('Location detected'); },
      () => toast.error('Location access denied')
    );
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Max file size is 5MB');
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = [];
    const titleError = validateRequired(title, 'Title') || validateMinLength(title, 10, 'Title');
    if (titleError) errors.push(titleError);
    const categoryError = validateRequired(category, 'Category');
    if (categoryError) errors.push(categoryError);
    const descError = validateRequired(description, 'Description') || validateMinLength(description, 20, 'Description');
    if (descError) errors.push(descError);
    const latError = validateLatitude(latitude);
    if (latError) errors.push(latError);
    const lngError = validateLongitude(longitude);
    if (lngError) errors.push(lngError);
    const photoError = validateFile(photo);
    if (photoError) errors.push(photoError);
    if (errors.length > 0) {
      errors.forEach(err => toast.error(err));
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('category_id', category);
      fd.append('priority', priority);
      fd.append('description', description);
      if (address) fd.append('address', address);
      if (ward) fd.append('ward', ward);
      if (latitude) fd.append('latitude', latitude);
      if (longitude) fd.append('longitude', longitude);
      if (photo) fd.append('before_photo', photo);
      const { data } = await complaintsAPI.create(fd);
      toast.success('Complaint submitted!');
      navigate(`/complaints/${data.id}`);
    } catch (err) {
      const d = err.response?.data;
      let msg = 'Submission failed';
      if (d) {
        if (typeof d === 'string') msg = d;
        else if (d.detail) msg = d.detail;
        else msg = Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ');
      }
      toast.error(msg);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[720px] mx-auto py-10 px-6 lg:px-0">
        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="page-title">Report Issue</h1>
            <p className="page-subtitle">Submit a civic complaint — tracked and assigned automatically</p>
          </div>
          <button type="button" onClick={fillDemo} className="btn-sm bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-200 font-semibold rounded-lg transition-colors">
            <span className="material-symbols-outlined text-sm">science</span> Demo
          </button>
        </header>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Section 1 */}
          <section className="card p-6">
            <header className="mb-5">
              <span className="badge bg-primary-50 text-primary border border-primary-100 text-[10px]">01 — Basic Information</span>
            </header>
            <div className="space-y-4">
              <div>
                <label className="input-label">Complaint Title *</label>
                <input className="input" placeholder="e.g. Broken streetlight near MG Road" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Category *</label>
                  <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">Select Category</option>
                    {(Array.isArray(categories) ? categories : []).map((cat) => <option key={cat.id} value={cat.id}>{cat.name}{cat.department_name ? ` (${cat.department_name})` : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Priority</label>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden h-[44px]">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex-1 h-full text-xs font-bold border-r border-slate-200 last:border-r-0 transition-all duration-200 uppercase ${
                          priority === p
                            ? `bg-primary-50 ${PRIORITY_STYLES[p] || 'text-primary'} ring-2 ring-primary/20 ring-inset`
                            : `hover:bg-slate-50 ${PRIORITY_STYLES[p] || 'text-slate-500'}`
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="input-label">Detailed Description *</label>
                <textarea className="input resize-none" placeholder="Provide more context about the issue..." rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="card p-6">
            <header className="mb-5">
              <span className="badge bg-accent-50 text-accent border border-accent-100 text-[10px]">02 — Location</span>
            </header>
            <div className="space-y-4">
              <div>
                <label className="input-label">Full Address</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">location_on</span>
                  <input className="input pl-10" placeholder="Street name, landmark, area..." value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="input-label">Ward</label>
                  <select className="input" value={ward} onChange={(e) => setWard(e.target.value)}>
                    <option value="">Select...</option>
                    {INDORE_WARDS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Latitude</label>
                  <input className="input" placeholder="22.7196" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Longitude</label>
                  <input className="input" placeholder="75.8577" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
                </div>
                <button type="button" onClick={autoDetect} className="btn-ghost h-[44px] text-primary text-xs">
                  <span className="material-symbols-outlined text-lg">my_location</span> Auto-detect
                </button>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="card p-6">
            <header className="mb-5">
              <span className="badge bg-blue-50 text-blue-600 border border-blue-100 text-[10px]">03 — Photo Evidence</span>
            </header>
            <label className="card border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/30 hover:bg-primary-50/30 transition-all duration-200 group">
              <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handlePhoto} />
              <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">photo_camera</span>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-slate-700 mb-0.5">Choose photo</p>
                <p className="text-xs text-slate-400">Max 5MB · JPG or PNG</p>
              </div>
            </label>
            {preview && (
              <div className="flex flex-wrap gap-3 mt-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <img className="w-full h-full object-cover" src={preview} alt="Preview" />
                  <button type="button" onClick={() => { setPhoto(null); setPreview(null); }} className="absolute top-1 right-1 bg-white/90 text-slate-700 rounded-full p-0.5 hover:bg-danger hover:text-white transition-all shadow-sm">
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary btn-lg">
              {loading ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                <>Submit Complaint <span className="material-symbols-outlined text-lg">send</span></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
