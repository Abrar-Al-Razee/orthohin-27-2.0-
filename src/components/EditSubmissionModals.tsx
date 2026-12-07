import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  Lock,
  Mail,
  Save,
  Search,
  Shirt,
  Sparkles,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Batchmate, HoodieOrder } from '../types';
import { formatEditTimestamp } from '../utils/formatTime';
import { compressImage, getInitials, HOODIE_UNIT_PRICE, MAX_IMAGE_DATA_URL_LENGTH } from '../utils/storage';

const GROUP_OPTIONS = ['Science', 'Commerce', 'Humanities', 'Section A', 'Section B'];
const BLOOD_GROUP_OPTIONS = ['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const HOODIE_SIZES: HoodieOrder['size'][] = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export function GoogleGIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.93.46 3.75 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface EditBatchmateModalProps {
  batchmate: Batchmate | null;
  authUser: User | null;
  onClose: () => void;
  onSave: (updated: Batchmate, original: Batchmate) => Promise<void>;
  onLoadPrivateContact?: (id: string) => Promise<{ email?: string; phone?: string } | null>;
}

export function EditBatchmateModal({
  batchmate,
  authUser,
  onClose,
  onSave,
  onLoadPrivateContact,
}: EditBatchmateModalProps) {
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [roll, setRoll] = useState('');
  const [group, setGroup] = useState('Science');
  const [customGroup, setCustomGroup] = useState('');
  const [social, setSocial] = useState('');
  const [quote, setQuote] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [dreamGoal, setDreamGoal] = useState('');
  const [hangoutSpot, setHangoutSpot] = useState('');
  const [superpower, setSuperpower] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [birthday, setBirthday] = useState('');
  const [favoriteMemory, setFavoriteMemory] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadedOriginal, setLoadedOriginal] = useState<Batchmate | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!batchmate) return;
    setName(batchmate.name || '');
    setNickname(batchmate.nickname || '');
    setRoll(batchmate.roll || '');
    if (GROUP_OPTIONS.includes(batchmate.group)) {
      setGroup(batchmate.group);
      setCustomGroup('');
    } else {
      setGroup('Other');
      setCustomGroup(batchmate.group || '');
    }
    setSocial(batchmate.social || '');
    setQuote(batchmate.quote || '');
    setHobbies(batchmate.hobbies || '');
    setDreamGoal(batchmate.dreamGoal || '');
    setHangoutSpot(batchmate.hangoutSpot || '');
    setSuperpower(batchmate.superpower || '');
    setBloodGroup(batchmate.bloodGroup || '');
    setBirthday(batchmate.birthday || '');
    setFavoriteMemory(batchmate.favoriteMemory || '');
    setEmail(batchmate.email || authUser?.email || '');
    setPhone(batchmate.phone || '');
    setPhoto(batchmate.photo || '');
    setError('');
    setLoadedOriginal(batchmate);

    let active = true;
    if (onLoadPrivateContact && (!batchmate.email || !batchmate.phone)) {
      void onLoadPrivateContact(batchmate.id).then((contact) => {
        if (!active || !contact) return;
        if (contact.email) setEmail(contact.email);
        if (contact.phone) setPhone(contact.phone);
        setLoadedOriginal((prev) =>
          prev
            ? { ...prev, email: contact.email ?? prev.email, phone: contact.phone ?? prev.phone }
            : prev
        );
      });
    }
    return () => {
      active = false;
    };
  }, [batchmate, authUser?.email, onLoadPrivateContact]);

  useEffect(() => {
    if (!batchmate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [batchmate, isSaving, onClose]);

  if (!batchmate) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setIsProcessingPhoto(true);
    try {
      const compressed = await compressImage(file, 1600, MAX_IMAGE_DATA_URL_LENGTH);
      setPhoto(compressed);
    } catch {
      setError('Could not process that image. Please choose a valid JPG or PNG file.');
    } finally {
      setIsProcessingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const trimmedName = name.trim();
    const trimmedRoll = roll.trim();
    const trimmedEmail = email.trim();
    const resolvedGroup = (group === 'Other' ? customGroup.trim() : group.trim()) || 'Batchmate';

    if (!trimmedName || !trimmedRoll) {
      setError('Full name and roll number are required.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const updated: Batchmate = {
      ...batchmate,
      name: trimmedName,
      nickname: nickname.trim() || undefined,
      roll: trimmedRoll,
      group: resolvedGroup,
      social: social.trim() || undefined,
      quote: quote.trim() || undefined,
      photo: photo || '',
      hobbies: hobbies.trim() || undefined,
      bloodGroup: bloodGroup.trim() || undefined,
      dreamGoal: dreamGoal.trim() || undefined,
      favoriteMemory: favoriteMemory.trim() || undefined,
      hangoutSpot: hangoutSpot.trim() || undefined,
      birthday: birthday.trim() || undefined,
      superpower: superpower.trim() || undefined,
      email: trimmedEmail || undefined,
      phone: phone.trim() || undefined,
      ownerUid: batchmate.ownerUid || authUser?.uid,
      ownerEmail: batchmate.ownerEmail || authUser?.email?.toLowerCase(),
    };

    setIsSaving(true);
    setError('');
    try {
      await onSave(updated, loadedOriginal || batchmate);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('permission')) {
        setError(
          'Permission denied while saving. Make sure the latest Realtime Database rules are published and you are signed in with the matching Google account.'
        );
      } else {
        setError('Could not save your changes right now. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-bm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#111114] border border-zinc-300 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div>
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
              Edit Your Profile Card · Roll {batchmate.roll}
            </p>
            <h2 id="edit-bm-modal-title" className="text-lg font-bold text-zinc-950 dark:text-white">
              Update Submitted Info
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !isSaving && onClose()}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 cursor-pointer"
            aria-label="Close edit dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-300 dark:border-zinc-800">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 shrink-0 flex items-center justify-center">
              {photo ? (
                <img src={photo} alt="Profile preview" className="w-full h-full object-cover object-top" />
              ) : (
                <span className="text-sm font-bold text-zinc-600 dark:text-zinc-400">
                  {getInitials(name || 'O27')}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-950 dark:text-white">Profile Card Photo (up to 3 MB)</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingPhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-transparent text-xs font-medium text-zinc-900 dark:text-white cursor-pointer disabled:opacity-50"
                >
                  {isProcessingPhoto ? (
                    <>
                      <Upload className="w-3.5 h-3.5 animate-pulse" /> Processing...
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      {photo ? 'Change Photo' : 'Upload Photo'}
                    </>
                  )}
                </button>
                {photo && (
                  <button
                    type="button"
                    onClick={() => setPhoto('')}
                    className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Nickname</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Roll / ID *</label>
              <input
                type="text"
                required
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 font-mono text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Group / Section</label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              >
                {GROUP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {group === 'Other' && (
            <input
              type="text"
              value={customGroup}
              onChange={(e) => setCustomGroup(e.target.value)}
              placeholder="Specify Group or Section"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
            />
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Social Handle</label>
            <input
              type="text"
              value={social}
              onChange={(e) => setSocial(e.target.value)}
              placeholder="@username"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Signature Quote</label>
            <textarea
              rows={2}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500 resize-none"
            />
          </div>

          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
            <p className="text-xs font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Back of Flip Card Details
            </p>
            <input
              type="text"
              value={hobbies}
              onChange={(e) => setHobbies(e.target.value)}
              placeholder="Hobbies & Interests"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={dreamGoal}
                onChange={(e) => setDreamGoal(e.target.value)}
                placeholder="Dream Goal"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
              <input
                type="text"
                value={superpower}
                onChange={(e) => setSuperpower(e.target.value)}
                placeholder="Known For / Superpower"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                aria-label="Blood group"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              >
                {BLOOD_GROUP_OPTIONS.map((bg) => (
                  <option key={bg || 'none'} value={bg}>
                    {bg || 'Blood Group'}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                placeholder="Birthday (e.g. 14 Aug)"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
              <input
                type="text"
                value={hangoutSpot}
                onChange={(e) => setHangoutSpot(e.target.value)}
                placeholder="Hangout Spot"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <textarea
              rows={2}
              value={favoriteMemory}
              onChange={(e) => setFavoriteMemory(e.target.value)}
              placeholder="Favorite RCS Campus Memory"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500 resize-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-300 dark:border-zinc-800 space-y-2.5">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Private Contact (Admin-only)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 font-mono text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="px-3.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/40 text-xs font-medium text-rose-800 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Edit Time Footer Note */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <p className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              {batchmate.updatedAt
                ? `Last edited: ${formatEditTimestamp(batchmate.updatedAt)}${
                    batchmate.editCount && batchmate.editCount > 1 ? ` · ${batchmate.editCount} edits` : ''
                  }`
                : 'First edit — timestamp will appear under your card'}
            </p>
            <div className="flex items-center gap-2 shrink-0 justify-end">
              <button
                type="button"
                onClick={() => !isSaving && onClose()}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || isProcessingPhoto}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditHoodieOrderModalProps {
  order: HoodieOrder | null;
  authUser: User | null;
  onClose: () => void;
  onSave: (updated: HoodieOrder, original: HoodieOrder) => Promise<void>;
  onLoadPrivateOrder?: (id: string) => Promise<HoodieOrder | null>;
}

export function EditHoodieOrderModal({
  order,
  authUser,
  onClose,
  onSave,
  onLoadPrivateOrder,
}: EditHoodieOrderModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [roll, setRoll] = useState('');
  const [size, setSize] = useState<HoodieOrder['size']>('L');
  const [quantity, setQuantity] = useState(1);
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isLoadingPrivate, setIsLoadingPrivate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadedOriginal, setLoadedOriginal] = useState<HoodieOrder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!order) return;
    setCustomerName(order.customerName || '');
    setRoll(order.roll || '');
    setSize(order.size || 'L');
    setQuantity(Math.min(5, Math.max(1, Number(order.quantity || 1))));
    setContact(order.contact || '');
    setEmail(order.email || authUser?.email || '');
    setNotes(order.notes || '');
    setPhoto(order.photo || '');
    setError('');
    setLoadedOriginal(order);

    let active = true;
    if (onLoadPrivateOrder && !order.contact) {
      setIsLoadingPrivate(true);
      void onLoadPrivateOrder(order.id)
        .then((priv) => {
          if (!active || !priv) return;
          if (priv.contact) setContact(priv.contact);
          if (priv.email) setEmail(priv.email);
          if (priv.photo && !order.photo) setPhoto(priv.photo);
          setLoadedOriginal(priv);
        })
        .finally(() => {
          if (active) setIsLoadingPrivate(false);
        });
    }
    return () => {
      active = false;
    };
  }, [order, authUser?.email, onLoadPrivateOrder]);

  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, isSaving, onClose]);

  if (!order) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setIsProcessingPhoto(true);
    try {
      const compressed = await compressImage(file, 1400, MAX_IMAGE_DATA_URL_LENGTH);
      setPhoto(compressed);
    } catch {
      setError('Could not process that image. Please choose a valid JPG or PNG file.');
    } finally {
      setIsProcessingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const trimmedName = customerName.trim();
    const trimmedRoll = roll.trim();
    const trimmedContact = contact.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedRoll || !trimmedContact) {
      setError('Name, roll number, and phone/Instagram contact are required.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const updated: HoodieOrder = {
      ...order,
      customerName: trimmedName,
      roll: trimmedRoll,
      size,
      quantity,
      contact: trimmedContact,
      email: trimmedEmail || undefined,
      notes: notes.trim() || '',
      photo: photo || '',
      ownerUid: order.ownerUid || authUser?.uid,
      ownerEmail: order.ownerEmail || authUser?.email?.toLowerCase(),
    };

    setIsSaving(true);
    setError('');
    try {
      await onSave(updated, loadedOriginal || order);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('permission')) {
        setError(
          'Permission denied while updating this order. Ensure the latest Realtime Database rules are published and you are signed in with the matching Google account.'
        );
      } else {
        setError('Could not update your order right now. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-order-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#111114] border border-zinc-300 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div>
            <p className="text-xs font-mono font-semibold text-rose-700 dark:text-rose-400">
              {order.id} · {order.status} · {order.paymentStatus === 'Paid' ? 'Paid' : 'Due'}
            </p>
            <h2 id="edit-order-modal-title" className="text-lg font-bold text-zinc-950 dark:text-white">
              Edit Hoodie Order
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !isSaving && onClose()}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 cursor-pointer"
            aria-label="Close edit order dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Customer Photo Upload */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-300 dark:border-zinc-800">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 shrink-0 flex items-center justify-center">
              {photo ? (
                <img src={photo} alt="Order avatar preview" className="w-full h-full object-cover object-top" />
              ) : (
                <span className="text-sm font-bold text-rose-700 dark:text-rose-400">
                  {getInitials(customerName || 'O27')}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-950 dark:text-white">Your Photo on Order Card</p>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Optional · up to 3 MB</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingPhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-transparent text-xs font-medium text-zinc-900 dark:text-white cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  {isProcessingPhoto ? 'Processing...' : photo ? 'Change Photo' : 'Add Photo'}
                </button>
                {photo && (
                  <button
                    type="button"
                    onClick={() => setPhoto('')}
                    className="px-2 py-1.5 text-xs text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-400 mb-1.5">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {HOODIE_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSize(sz)}
                  className={`min-w-[2.75rem] px-2.5 h-9 rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                    size === sz
                      ? 'bg-rose-600 text-white'
                      : 'bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Roll / ID *</label>
              <input
                type="text"
                required
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 font-mono text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                Phone or @instagram *
              </label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={isLoadingPrivate ? 'Loading saved contact...' : 'Phone or @instagram'}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Quantity</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 font-mono text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              >
                {[1, 2, 3, 4, 5].map((q) => (
                  <option key={q} value={q}>
                    {q} ({q * HOODIE_UNIT_PRICE}৳)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-800 dark:text-zinc-300 mb-1">
              Section / Delivery Note
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Order status ({order.status}) and payment status ({order.paymentStatus === 'Paid' ? 'Paid' : 'Due'}) are managed by the batch admin.
          </p>

          {error && (
            <div role="alert" className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/40 text-xs font-medium text-rose-800 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <p className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              {order.updatedAt
                ? `Last edited: ${formatEditTimestamp(order.updatedAt)}`
                : 'Edit time will show below your card'}
            </p>
            <div className="flex items-center gap-2 shrink-0 justify-end">
              <button
                type="button"
                onClick={() => !isSaving && onClose()}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || isProcessingPhoto}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {isSaving ? 'Saving...' : 'Save Order'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface MySubmissionsModalProps {
  isOpen: boolean;
  authUser: User | null;
  myBatchmates: Batchmate[];
  myOrders: HoodieOrder[];
  onClose: () => void;
  onEditBatchmate: (bm: Batchmate) => void;
  onEditOrder: (order: HoodieOrder) => void;
  onClaimByCode: (query: string) => Promise<{ found: boolean; message: string }>;
  onGoRegister: () => void;
  onGoHoodie: () => void;
}

export function MySubmissionsModal({
  isOpen,
  authUser,
  myBatchmates,
  myOrders,
  onClose,
  onEditBatchmate,
  onEditOrder,
  onClaimByCode,
  onGoRegister,
  onGoHoodie,
}: MySubmissionsModalProps) {
  const [claimQuery, setClaimQuery] = useState('');
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimStatus, setClaimStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !authUser) return null;

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimQuery.trim() || isClaiming) return;
    setIsClaiming(true);
    setClaimStatus(null);
    try {
      const res = await onClaimByCode(claimQuery.trim());
      setClaimStatus({ ok: res.found, text: res.message });
      if (res.found) setClaimQuery('');
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-submissions-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#111114] border border-zinc-300 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {authUser.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || 'User'}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-zinc-300 dark:border-zinc-700 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-rose-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                {getInitials(authUser.displayName || authUser.email || 'U')}
              </div>
            )}
            <div className="min-w-0">
              <h2 id="my-submissions-title" className="text-base font-bold text-zinc-950 dark:text-white truncate">
                My Submitted Info
              </h2>
              <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400 truncate">{authUser.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Batchmate Profiles */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                My Batchmate Card ({myBatchmates.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoRegister();
                }}
                className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3 h-3" /> New Registration
              </button>
            </div>

            {myBatchmates.length === 0 ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                No batchmate profile linked to your Google account yet. Register while signed in, or link an earlier profile below.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myBatchmates.map((bm) => (
                  <div
                    key={bm.id}
                    className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-300 dark:border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 shrink-0 flex items-center justify-center">
                        {bm.photo ? (
                          <img src={bm.photo} alt={bm.name} className="w-full h-full object-cover object-top" />
                        ) : (
                          <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                            {getInitials(bm.name)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-zinc-950 dark:text-white truncate">{bm.name}</p>
                        <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                          Roll {bm.roll} · {bm.group}
                        </p>
                        {bm.updatedAt && (
                          <p className="text-[11px] font-mono text-zinc-500 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Edited {formatEditTimestamp(bm.updatedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditBatchmate(bm);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hoodie Orders */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Shirt className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                My Hoodie Orders ({myOrders.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoHoodie();
                }}
                className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
              >
                + Place Order
              </button>
            </div>

            {myOrders.length === 0 ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                No hoodie orders linked to your Google account yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myOrders.map((order) => {
                  const locked = order.status === 'Delivered';
                  return (
                    <div
                      key={order.id}
                      className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-300 dark:border-zinc-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 shrink-0 flex items-center justify-center">
                          {order.photo ? (
                            <img src={order.photo} alt={order.customerName} className="w-full h-full object-cover object-top" />
                          ) : (
                            <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                              {getInitials(order.customerName)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-zinc-950 dark:text-white truncate">
                            {order.customerName}{' '}
                            <span className="font-mono text-xs text-rose-700 dark:text-rose-400">· {order.id}</span>
                          </p>
                          <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                            Roll {order.roll} · Size {order.size} × {order.quantity} ·{' '}
                            {order.paymentStatus === 'Paid' ? 'Paid' : 'Due'}
                          </p>
                          {order.updatedAt && (
                            <p className="text-[11px] font-mono text-zinc-500 mt-0.5 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Edited {formatEditTimestamp(order.updatedAt)}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          onClose();
                          onEditOrder(order);
                        }}
                        title={locked ? 'Delivered orders can only be edited by admin' : 'Edit order'}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> {locked ? 'Delivered' : 'Edit'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Link Earlier Submission by Order ID or Roll (verified against Google email) */}
          <form
            onSubmit={handleClaim}
            className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-300 dark:border-zinc-800 space-y-2.5"
          >
            <p className="text-xs font-semibold text-zinc-950 dark:text-white">
              Submitted before signing in? Link it with your Google email
            </p>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
              Enter your Roll number or Order ID (e.g. <span className="font-mono">RCS-123456</span>). If it used{' '}
              <span className="font-mono">{authUser.email}</span>, it will unlock for editing.
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={claimQuery}
                  onChange={(e) => setClaimQuery(e.target.value)}
                  placeholder="Enter Roll or Order ID..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 font-mono text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <button
                type="submit"
                disabled={isClaiming || !claimQuery.trim()}
                className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {isClaiming ? 'Checking...' : 'Verify & Link'}
              </button>
            </div>
            {claimStatus && (
              <p
                className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                  claimStatus.ok
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {claimStatus.ok && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                {claimStatus.text}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
