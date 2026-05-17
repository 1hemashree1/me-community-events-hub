import React, { useState, useCallback } from 'react';
import { useAuth } from '../AuthProvider';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useDropzone } from 'react-dropzone';
import { 
  User, 
  Mail, 
  Globe, 
  Instagram, 
  Facebook, 
  Youtube, 
  Calendar, 
  Shield,
  Edit2,
  Camera,
  Layers,
  Heart,
  ShoppingBag,
  X,
  Plus,
  Video,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

export default function ProfileView({ uid }: { uid?: string }) {
  const { user: currentUser, profile: currentProfile } = useAuth();
  const [otherProfile, setOtherProfile] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const [updatingCover, setUpdatingCover] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const isOwner = !uid || uid === currentUser?.uid;
  const profile = isOwner ? currentProfile : otherProfile;

  React.useEffect(() => {
    if (uid && uid !== currentUser?.uid) {
      setLoading(true);
      const userRef = doc(db, 'users', uid);
      getDoc(userRef).then(snap => {
        if (snap.exists()) setOtherProfile(snap.data());
        setLoading(false);
      });
    }
  }, [uid, currentUser]);

  if (!currentUser || !currentProfile) return null;
  if (loading) return <div className="p-20 text-center animate-pulse">Loading Profile...</div>;
  if (!profile && uid) return <div className="p-20 text-center">User not found.</div>;
  if (!profile) return null;

  return (
    <div className="p-10 max-w-5xl mx-auto h-full overflow-y-auto">
      {/* Profile Header */}
      <div className="relative mb-12">
        <div className="h-64 bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200 relative border border-white/10">
          {profile.coverURL ? (
            <img 
              src={profile.coverURL} 
              alt="Cover" 
              className="w-full h-full object-cover opacity-80"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop';
              }}
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            </>
          )}
          {isOwner && (
            <div className="absolute bottom-8 right-8">
              <button 
                onClick={() => setIsCoverModalOpen(true)}
                disabled={updatingCover}
                className="p-3 bg-white/10 backdrop-blur-md text-white rounded-xl hover:bg-white/20 transition border border-white/10 disabled:opacity-50"
                title="Update Cover Photo"
              >
                <Camera size={20} />
              </button>
            </div>
          )}
        </div>
        
        <div className="px-10 -mt-20 relative flex flex-col md:flex-row items-end gap-8">
          <div className="w-44 h-44 rounded-3xl bg-white p-2 shadow-2xl relative">
            <div className="w-full h-full rounded-2xl bg-slate-100 overflow-hidden border border-slate-100">
              <img src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
          
          <div className="flex-1 pb-4">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-black text-slate-900 leading-tight tracking-tight">{profile.displayName}</h1>
              {profile.role === 'admin' && <Shield size={24} className="text-blue-600 fill-blue-50" />}
            </div>
            <p className="text-slate-500 font-medium mb-4 flex items-center gap-2">
              <Mail size={14} className="text-blue-500" /> {profile.email}
            </p>
            <div className="flex gap-3">
              {isOwner ? (
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-black transition shadow-lg shadow-slate-200"
                >
                  Edit Profile
                </button>
              ) : (
                <button className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-500/20">
                  Follow User
                </button>
              )}
              <div className="flex gap-2">
                {[
                  { Icon: Facebook, link: profile.socialLinks?.facebook },
                  { Icon: Instagram, link: profile.socialLinks?.instagram },
                  { Icon: Youtube, link: profile.socialLinks?.youtube },
                  { Icon: Globe, link: profile.socialLinks?.website }
                ].map(({ Icon, link }, i) => (
                  <button 
                    key={i} 
                    onClick={() => link && window.open(link.startsWith('http') ? link : `https://${link}`, '_blank')}
                    disabled={!link}
                    className={cn(
                      "p-2.5 border rounded-xl transition",
                      link 
                        ? "bg-white border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200" 
                        : "bg-slate-50 border-slate-100 text-slate-200 cursor-not-allowed"
                    )}
                  >
                    <Icon size={18} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Featured Video Section */}
      {(profile.featuredVideoURL || isOwner) && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6 px-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Featured Introduction</h2>
              <p className="text-sm text-slate-500 font-medium">A personal greeting to the community.</p>
            </div>
            {isOwner && (
              <button 
                onClick={() => setIsVideoModalOpen(true)}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl font-bold text-xs transition"
              >
                <Video size={16} /> {profile.featuredVideoURL ? 'Update Video' : 'Add Video'}
              </button>
            )}
          </div>
          
          <div className="px-4">
            {profile.featuredVideoURL ? (
              <div className="aspect-video w-full rounded-[2.5rem] overflow-hidden bg-slate-900 shadow-2xl relative border border-slate-200 group">
                <video 
                  src={profile.featuredVideoURL} 
                  controls 
                  className="w-full h-full object-cover"
                  poster={profile.coverURL}
                />
              </div>
            ) : isOwner ? (
              <button 
                onClick={() => setIsVideoModalOpen(true)}
                className="w-full aspect-video rounded-[2.5rem] border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-4 text-slate-400 hover:text-blue-500 hover:bg-blue-50/30 hover:border-blue-200 transition-all group"
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play size={40} className="ml-1 fill-current" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-slate-900 opacity-80">Share your story</p>
                  <p className="text-xs font-medium">Add a short intro video to your profile</p>
                </div>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* Profile Tabs */}
      <div className="flex gap-8 border-b border-slate-200 mb-10 px-4 overflow-x-auto scrollbar-hide">
        {[
          { id: 'posts', label: 'Dashboard', icon: Layers },
          { id: 'services', label: 'Resources', icon: ShoppingBag },
          { id: 'liked', label: 'Saved', icon: Heart },
          { id: 'activity', label: 'History', icon: Calendar },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 pb-6 text-sm font-bold transition-all border-b-2 outline-none",
              activeTab === tab.id ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-600"
            )}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="px-4">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-16 border-2 border-dashed border-slate-200 rounded-[2.5rem] text-center text-slate-400 font-bold bg-slate-50/50">
              <p className="text-sm uppercase tracking-widest mb-2 opacity-50">Locked Section</p>
              <p>No content discovered here yet.</p>
            </div>
          </div>
        )}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-16 border-2 border-dashed border-slate-200 rounded-[2.5rem] text-center text-slate-400 font-bold bg-slate-50/50">
              <p className="text-sm uppercase tracking-widest mb-2 opacity-50">Service Grid</p>
              <p>Initialize listing to see resources.</p>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isEditModalOpen && (
          <EditProfileModal 
            profile={profile} 
            onClose={() => setIsEditModalOpen(false)} 
            onSave={async (data) => {
              const userRef = doc(db, 'users', currentUser.uid);
              await updateDoc(userRef, data);
            }}
          />
        )}
        {isCoverModalOpen && (
          <CoverUploadModal 
            profile={profile}
            onClose={() => setIsCoverModalOpen(false)}
            onSave={async (url) => {
              const userRef = doc(db, 'users', currentUser.uid);
              await updateDoc(userRef, { coverURL: url });
            }}
          />
        )}
        {isVideoModalOpen && (
          <VideoUploadModal 
            profile={profile}
            onClose={() => setIsVideoModalOpen(false)}
            onSave={async (url) => {
              const userRef = doc(db, 'users', currentUser.uid);
              await updateDoc(userRef, { featuredVideoURL: url });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface EditProfileModalProps {
  profile: any;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

function EditProfileModal({ profile, onClose, onSave }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    displayName: profile.displayName || '',
    bio: profile.bio || '',
    socialLinks: {
      facebook: profile.socialLinks?.facebook || '',
      instagram: profile.socialLinks?.instagram || '',
      youtube: profile.socialLinks?.youtube || '',
      website: profile.socialLinks?.website || '',
    }
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h2>
            <p className="text-sm text-slate-500 font-medium font-sans">Customize your community presence.</p>
          </div>
          <button onClick={onClose} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-8 space-y-8">
          <div className="space-y-6">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest">Public Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Display Name</label>
                <input 
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 font-bold text-slate-900 outline-none transition-all"
                  placeholder="Your Name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Bio</label>
                <textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 font-medium text-slate-700 outline-none transition-all min-h-[120px] resize-none"
                  placeholder="Tell the community about yourself..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest">Social Connections</h3>
            <div className="grid gap-4">
              {[
                { id: 'facebook', label: 'Facebook', Icon: Facebook, placeholder: 'facebook.com/username' },
                { id: 'instagram', label: 'Instagram', Icon: Instagram, placeholder: 'instagram.com/username' },
                { id: 'youtube', label: 'YouTube', Icon: Youtube, placeholder: 'youtube.com/@channel' },
                { id: 'website', label: 'Website', Icon: Globe, placeholder: 'yourwebsite.com' }
              ].map(({ id, label, Icon, placeholder }) => (
                <div key={id} className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <Icon size={20} />
                  </div>
                  <input 
                    type="text"
                    value={(formData.socialLinks as any)[id]}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      socialLinks: { ...formData.socialLinks, [id]: e.target.value } 
                    })}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl pl-14 pr-5 py-4 font-bold text-slate-700 outline-none transition-all text-sm"
                    placeholder={placeholder}
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 transition-opacity">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-white hover:border-slate-300 transition"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={saving}
            className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition shadow-xl shadow-slate-200 disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function CoverUploadModal({ profile, onClose, onSave }: { profile: any, onClose: () => void, onSave: (url: string) => Promise<void> }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(profile.coverURL || '');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    multiple: false 
  } as any);

  const handleSave = async () => {
    setUploading(true);
    try {
      // In a real app, we'd upload to Firebase Storage here.
      // For this demo, we'll use the Base64 preview if it exists, or the URL input.
      const finalUrl = preview || urlInput;
      
      if (!finalUrl) {
        alert('Please select a file or provide a URL.');
        return;
      }

      // Firestore has a 1MB limit for doc. Base64 can be bulky.
      if (preview && preview.length > 800000) {
        alert('Image is too large for demo storage (>800KB). Please use a smaller image or a URL.');
        setUploading(false);
        return;
      }

      await onSave(finalUrl);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update cover photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Banner Image</h2>
            <p className="text-sm text-slate-500 font-medium">Update your profile's cover background.</p>
          </div>
          <button onClick={onClose} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer flex flex-col items-center gap-4",
              isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300 bg-slate-50"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">
              <Camera size={32} />
            </div>
            <div>
              <p className="text-slate-900 font-bold">Drag & drop your banner here</p>
              <p className="text-slate-500 text-xs font-medium">PNG, JPG or GIF (max 800KB for demo)</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-black text-slate-300 bg-white">
              <span className="px-4">Or use a URL</span>
            </div>
          </div>

          <input 
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (preview) setPreview(null);
            }}
            placeholder="https://images.unsplash.com/..."
            className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 font-bold text-slate-900 outline-none transition-all"
          />

          {(preview || profile.coverURL) && (
            <div className="rounded-2xl overflow-hidden h-32 border border-slate-100 relative group">
              <img src={preview || profile.coverURL} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                <span className="text-white text-xs font-bold font-sans">Current Selection Preview</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-white hover:border-slate-300 transition"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={uploading}
            className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition shadow-xl shadow-slate-200 disabled:opacity-50"
          >
            {uploading ? 'Updating Banner...' : 'Apply changes'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function VideoUploadModal({ profile, onClose, onSave }: { profile: any, onClose: () => void, onSave: (url: string) => Promise<void> }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(profile.featuredVideoURL || '');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Check size limit (1MB for demo)
      if (file.size > 1000000) {
        alert('Video is too large for demo storage (>1MB). Please provide a URL instead.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'video/*': [] },
    multiple: false 
  } as any);

  const handleSave = async () => {
    setUploading(true);
    try {
      const finalUrl = preview || urlInput;
      if (!finalUrl) {
        alert('Please select a file or provide a URL.');
        return;
      }
      await onSave(finalUrl);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update intro video.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Introduction Video</h2>
            <p className="text-sm text-slate-500 font-medium font-sans">Share your personality with the community.</p>
          </div>
          <button onClick={onClose} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer flex flex-col items-center gap-4",
              isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300 bg-slate-50"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">
              <Video size={32} />
            </div>
            <div>
              <p className="text-slate-900 font-bold">Upload an intro clip</p>
              <p className="text-slate-500 text-xs font-medium font-sans">Drag & drop or Click (max 1MB for demo)</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-black text-slate-300 bg-white">
              <span className="px-4">Or use a direct link</span>
            </div>
          </div>

          <input 
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (preview) setPreview(null);
            }}
            placeholder="https://example.com/video.mp4"
            className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 font-bold text-slate-900 outline-none transition-all"
          />

          {(preview || profile.featuredVideoURL) && (
            <div className="rounded-2xl overflow-hidden aspect-video border border-slate-100 bg-slate-900 relative">
              <video 
                src={preview || profile.featuredVideoURL} 
                className="w-full h-full object-cover"
                muted
                autoPlay
                loop
              />
              <div className="absolute top-4 left-4 bg-black/60 px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
                Preview
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-white hover:border-slate-300 transition"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={uploading}
            className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition shadow-xl shadow-slate-200 disabled:opacity-50"
          >
            {uploading ? 'Processing Video...' : 'Apply Featured Video'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

const PlusIconPlaceholder = (props: any) => <Plus {...props} />;
