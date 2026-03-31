import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Lock, Save, Phone, MapPin } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    district: user?.district || '',
    password: '',
  });

  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      district: user?.district || '',
    }));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await updateUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        district: formData.district || null,
        password: formData.password || undefined,
      });

      setFormData((prev) => ({ ...prev, password: '' }));
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-primary-dark tracking-tight">Profile Details</h1>
        <p className="text-text-muted">Update your personal information and account settings.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-6">
        <div className="space-y-1.5 group">
          <label className="text-sm font-medium text-text-main group-focus-within:text-primary-dark transition-colors">Full Name</label>
          <div className="relative">
            <User size={18} className="absolute left-4 top-3.5 text-text-muted group-focus-within:text-primary-dark transition-colors" />
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white/70 border border-white/60 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary-light focus:bg-white focus:ring-4 focus:ring-primary-light/20 transition-all shadow-inner-soft"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5 group">
          <label className="text-sm font-medium text-text-main group-focus-within:text-primary-dark transition-colors">Email Address</label>
          <div className="relative">
            <Mail size={18} className="absolute left-4 top-3.5 text-text-muted group-focus-within:text-primary-dark transition-colors" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-white/70 border border-white/60 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary-light focus:bg-white focus:ring-4 focus:ring-primary-light/20 transition-all shadow-inner-soft"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 group">
            <label className="text-sm font-medium text-text-main group-focus-within:text-primary-dark transition-colors">Phone</label>
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-3.5 text-text-muted group-focus-within:text-primary-dark transition-colors" />
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-white/70 border border-white/60 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary-light focus:bg-white focus:ring-4 focus:ring-primary-light/20 transition-all shadow-inner-soft"
              />
            </div>
          </div>

          <div className="space-y-1.5 group">
            <label className="text-sm font-medium text-text-main group-focus-within:text-primary-dark transition-colors">District</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-4 top-3.5 text-text-muted group-focus-within:text-primary-dark transition-colors" />
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full bg-white/70 border border-white/60 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary-light focus:bg-white focus:ring-4 focus:ring-primary-light/20 transition-all shadow-inner-soft"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5 group">
          <label className="text-sm font-medium text-text-main group-focus-within:text-primary-dark transition-colors">New Password (Optional)</label>
          <div className="relative">
            <Lock size={18} className="absolute left-4 top-3.5 text-text-muted group-focus-within:text-primary-dark transition-colors" />
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full bg-white/70 border border-white/60 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary-light focus:bg-white focus:ring-4 focus:ring-primary-light/20 transition-all shadow-inner-soft"
              placeholder="Leave blank to keep current"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="pt-4 flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-primary-dark text-white rounded-xl font-medium shadow-soft hover:shadow-float hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>

          {isSaved && <span className="text-green-600 font-medium animate-fade-in flex items-center gap-2">Successfully updated</span>}
        </div>
      </form>
    </div>
  );
};

export default Profile;
