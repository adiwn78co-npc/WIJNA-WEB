import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Users,
  Plus,
  Save,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Search,
  ExternalLink,
  X,
  UserRound,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  OurTeamSettingsRecord,
  TeamMemberGroup,
  TeamMemberRecord,
  TeamMemberStatus,
  TeamPhotoFitMode,
} from '../../types/cms';
import { HERO_FOCAL_PRESETS, getHeroFocalImageClasses } from '../../utils/heroFocal';
import { useLanguage } from '../../context/LanguageContext';
import { ImageProportionGuide } from './ImageProportionGuide';
import { BilingualField } from './BilingualField';

type ManagerTab = 'members' | 'settings';

const EMPTY_MEMBER_FORM: Partial<TeamMemberRecord> = {
  name: '',
  role: '',
  group: 'core_staff',
  hub_location: 'Yogyakarta',
  focus_area: '',
  tenure_label: 'Since 2024',
  bio: '',
  quote: '',
  image_url: '/branding/team/fuad-jamil.webp',
  image_alt: '',
  image_original_name: '',
  image_size_original: 0,
  image_size_optimized: 0,
  image_width: 520,
  image_height: 580,
  focal_position: 'bottom-center',
  photo_fit: 'cutout',
  status: 'published',
};

function getGroupLabel(group: TeamMemberGroup): string {
  if (group === 'leadership') return 'Leadership';
  if (group === 'board') return 'Board & Advisors';
  return 'Core Staff';
}

export const OurTeamManager: React.FC = () => {
  const {
    ourTeamBundle,
    availablePages,
    media,
    uploadTeamMemberImage,
    selectTeamMemberMediaImage,
    saveOurTeamSection,
    createTeamMemberRecord,
    updateTeamMemberRecord,
    deleteTeamMemberRecord,
  } = useCms();

  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<ManagerTab>('members');
  const [groupFilter, setGroupFilter] = useState<'all' | TeamMemberGroup>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TeamMemberStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [settingsDraft, setSettingsDraft] = useState<OurTeamSettingsRecord>(
    ourTeamBundle.settings
  );
  const [settingsIdDraft, setSettingsIdDraft] = useState(() => ({
    hero_eyebrow: getCmsIdField('team', 'settings', 'hero_eyebrow'),
    hero_title: getCmsIdField('team', 'settings', 'hero_title'),
    hero_description: getCmsIdField('team', 'settings', 'hero_description'),
    leadership_label: getCmsIdField('team', 'settings', 'leadership_label'),
    leadership_heading: getCmsIdField('team', 'settings', 'leadership_heading'),
    leadership_description: getCmsIdField('team', 'settings', 'leadership_description'),
    core_staff_label: getCmsIdField('team', 'settings', 'core_staff_label'),
    core_staff_heading: getCmsIdField('team', 'settings', 'core_staff_heading'),
    core_staff_description: getCmsIdField('team', 'settings', 'core_staff_description'),
    board_label: getCmsIdField('team', 'settings', 'board_label'),
    board_heading: getCmsIdField('team', 'settings', 'board_heading'),
    board_description: getCmsIdField('team', 'settings', 'board_description'),
    cta_eyebrow: getCmsIdField('team', 'settings', 'cta_eyebrow'),
    cta_title: getCmsIdField('team', 'settings', 'cta_title'),
    cta_description: getCmsIdField('team', 'settings', 'cta_description'),
    cta_primary_text: getCmsIdField('team', 'settings', 'cta_primary_text'),
    cta_secondary_text: getCmsIdField('team', 'settings', 'cta_secondary_text'),
  }));
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberDraft, setMemberDraft] = useState<Partial<TeamMemberRecord>>(EMPTY_MEMBER_FORM);
  const [memberIdDraft, setMemberIdDraft] = useState({
    role: '',
    focus_area: '',
    bio: '',
    quote: '',
  });
  const [isSavingMember, setIsSavingMember] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewHoverSim, setPreviewHoverSim] = useState(true);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSettingsDraft(ourTeamBundle.settings);
    setSettingsIdDraft({
      hero_eyebrow: getCmsIdField('team', 'settings', 'hero_eyebrow'),
      hero_title: getCmsIdField('team', 'settings', 'hero_title'),
      hero_description: getCmsIdField('team', 'settings', 'hero_description'),
      leadership_label: getCmsIdField('team', 'settings', 'leadership_label'),
      leadership_heading: getCmsIdField('team', 'settings', 'leadership_heading'),
      leadership_description: getCmsIdField('team', 'settings', 'leadership_description'),
      core_staff_label: getCmsIdField('team', 'settings', 'core_staff_label'),
      core_staff_heading: getCmsIdField('team', 'settings', 'core_staff_heading'),
      core_staff_description: getCmsIdField('team', 'settings', 'core_staff_description'),
      board_label: getCmsIdField('team', 'settings', 'board_label'),
      board_heading: getCmsIdField('team', 'settings', 'board_heading'),
      board_description: getCmsIdField('team', 'settings', 'board_description'),
      cta_eyebrow: getCmsIdField('team', 'settings', 'cta_eyebrow'),
      cta_title: getCmsIdField('team', 'settings', 'cta_title'),
      cta_description: getCmsIdField('team', 'settings', 'cta_description'),
      cta_primary_text: getCmsIdField('team', 'settings', 'cta_primary_text'),
      cta_secondary_text: getCmsIdField('team', 'settings', 'cta_secondary_text'),
    });
  }, [ourTeamBundle.settings, getCmsIdField]);

  const sortedMembers = useMemo(() => {
    return [...(ourTeamBundle.members || [])].sort(
      (a, b) => a.display_order - b.display_order
    );
  }, [ourTeamBundle.members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedMembers.filter((m) => {
      if (groupFilter !== 'all' && m.group !== groupFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.hub_location.toLowerCase().includes(q)
      );
    });
  }, [sortedMembers, groupFilter, statusFilter, searchQuery]);

  const openCreateForm = () => {
    setEditingMemberId(null);
    setMemberDraft({
      ...EMPTY_MEMBER_FORM,
      group: groupFilter === 'all' ? 'core_staff' : groupFilter,
      display_order: sortedMembers.length + 1,
    });
    setMemberIdDraft({ role: '', focus_area: '', bio: '', quote: '' });
    setIsEditorOpen(true);
    setFeedback(null);
  };

  const openEditForm = (member: TeamMemberRecord) => {
    setEditingMemberId(member.id);
    setMemberDraft({ ...member });
    setMemberIdDraft({
      role: getCmsIdField('team', member.id, 'role'),
      focus_area: getCmsIdField('team', member.id, 'focus_area'),
      bio: getCmsIdField('team', member.id, 'bio'),
      quote: getCmsIdField('team', member.id, 'quote'),
    });
    setIsEditorOpen(true);
    setFeedback(null);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setFeedback(null);

    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadTeamMemberImage(
        file.name,
        file.type || 'image/png',
        dataBase64,
        memberDraft.image_alt ||
          `Studio portrait of ${memberDraft.name || 'Team Member'}, ${
            memberDraft.role || 'WIJNA'
          }`
      );

      if (res.success && res.image) {
        setMemberDraft((prev) => ({
          ...prev,
          image_url: res.image!.image_url,
          image_original_name: res.image!.image_original_name,
          image_size_original: res.image!.image_size_original,
          image_size_optimized: res.image!.image_size_optimized,
          image_width: res.image!.image_width,
          image_height: res.image!.image_height,
        }));
        setFeedback({
          type: 'success',
          message: 'Foto potret berhasil dioptimasi ke format studio WebP.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal mengunggah foto potret.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Gagal memproses file gambar.',
      });
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePickMedia = async (mediaId: string) => {
    const res = await selectTeamMemberMediaImage(mediaId);
    if (res.success && res.image) {
      setMemberDraft((prev) => ({
        ...prev,
        image_url: res.image!.image_url,
        image_original_name: res.image!.image_original_name,
        image_size_original: res.image!.image_size_original,
        image_size_optimized: res.image!.image_size_optimized,
        image_width: res.image!.image_width,
        image_height: res.image!.image_height,
        image_alt: prev.image_alt || res.altText || '',
      }));
      setIsMediaModalOpen(false);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = String(memberDraft.name || '').trim();
    const cleanRole = String(memberDraft.role || '').trim();
    if (!cleanName || !cleanRole) {
      setFeedback({
        type: 'error',
        message: 'Nama lengkap dan jabatan anggota tim wajib diisi.',
      });
      return;
    }

    setIsSavingMember(true);
    setFeedback(null);
    try {
      const payload: Partial<TeamMemberRecord> = {
        ...memberDraft,
        name: cleanName,
        role: cleanRole,
        image_alt:
          String(memberDraft.image_alt || '').trim() ||
          `Studio portrait of ${cleanName}, ${cleanRole} at WIJNA`,
      };

      const res = editingMemberId
        ? await updateTeamMemberRecord(editingMemberId, payload)
        : await createTeamMemberRecord(payload);

      if (res.success) {
        const savedId = editingMemberId || res.member?.id;
        if (savedId) {
          await patchCmsTranslations([
            {
              section: 'team',
              recordId: savedId,
              en: {
                role: cleanRole,
                focus_area: String(memberDraft.focus_area || '').trim(),
                bio: String(memberDraft.bio || '').trim(),
                quote: String(memberDraft.quote || '').trim(),
              },
              id: {
                role: memberIdDraft.role.trim(),
                focus_area: memberIdDraft.focus_area.trim(),
                bio: memberIdDraft.bio.trim(),
                quote: memberIdDraft.quote.trim(),
              },
            },
          ]);
        }
        setIsEditorOpen(false);
        setEditingMemberId(null);
        setFeedback({
          type: 'success',
          message: editingMemberId
            ? `Profil "${cleanName}" (EN & ID) berhasil diperbarui.`
            : `Anggota tim "${cleanName}" (EN & ID) berhasil ditambahkan.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal menyimpan profil anggota tim.',
        });
      }
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleMoveMember = async (memberId: string, direction: 'up' | 'down') => {
    const currentIndex = sortedMembers.findIndex((m) => m.id === memberId);
    if (currentIndex < 0) return;
    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= sortedMembers.length) return;

    const nextList = [...sortedMembers];
    const [moved] = nextList.splice(currentIndex, 1);
    nextList.splice(swapIndex, 0, moved);

    const res = await saveOurTeamSection({
      orderedMemberIds: nextList.map((m) => m.id),
    });
    if (!res.success) {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal memperbarui urutan anggota tim.',
      });
    }
  };

  const handleDeleteMember = async (id: string) => {
    const res = await deleteTeamMemberRecord(id);
    setConfirmDeleteId(null);
    if (res.success) {
      if (editingMemberId === id) {
        setIsEditorOpen(false);
        setEditingMemberId(null);
      }
      setFeedback({
        type: 'success',
        message: 'Profil anggota tim berhasil dihapus.',
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal menghapus anggota tim.',
      });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setFeedback(null);
    try {
      const res = await saveOurTeamSection({ settings: settingsDraft });
      if (res.success) {
        await patchCmsTranslations([
          {
            section: 'team',
            recordId: 'settings',
            en: {
              hero_eyebrow: settingsDraft.hero_eyebrow,
              hero_title: settingsDraft.hero_title,
              hero_description: settingsDraft.hero_description,
              leadership_label: settingsDraft.leadership_label,
              leadership_heading: settingsDraft.leadership_heading,
              leadership_description: settingsDraft.leadership_description,
              core_staff_label: settingsDraft.core_staff_label,
              core_staff_heading: settingsDraft.core_staff_heading,
              core_staff_description: settingsDraft.core_staff_description,
              board_label: settingsDraft.board_label,
              board_heading: settingsDraft.board_heading,
              board_description: settingsDraft.board_description,
              cta_eyebrow: settingsDraft.cta_eyebrow,
              cta_title: settingsDraft.cta_title,
              cta_description: settingsDraft.cta_description,
              cta_primary_text: settingsDraft.cta_primary_text,
              cta_secondary_text: settingsDraft.cta_secondary_text,
            },
            id: { ...settingsIdDraft },
          },
        ]);
        setFeedback({
          type: 'success',
          message: 'Pengaturan halaman Our Team (EN & ID) berhasil disimpan dan dipublikasikan.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal menyimpan pengaturan halaman Our Team.',
        });
      }
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#177E8E]">
            <Users className="w-4 h-4" />
            <span>Content Editable · Design Locked</span>
          </div>
          <h1 className="mt-1 font-sans text-2xl font-extrabold text-[#221F1F]">
            Our Team Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-600 max-w-2xl">
            Kelola direktori Leadership, Core Staff, dan Board pada halaman publik{' '}
            <span className="font-semibold text-[#165B68]">#/our-team</span>. Tata letak studio
            cutout 4 kolom, efek monokrom-ke-warna saat hover, dan garis dasar kuning WIJNA
            dikunci otomatis sesuai standar desain institusional.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="#/our-team"
            className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Lihat Halaman #/our-team</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {activeTab === 'members' && (
            <button
              type="button"
              onClick={openCreateForm}
              className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Anggota Tim</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-red-50/70 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-stone-400 hover:text-[#221F1F] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Segmented Mode Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'members'
              ? 'bg-white text-[#165B68] shadow-xs'
              : 'text-stone-600 hover:text-[#221F1F]'
          }`}
        >
          Daftar Anggota Tim ({sortedMembers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'settings'
              ? 'bg-white text-[#165B68] shadow-xs'
              : 'text-stone-600 hover:text-[#221F1F]'
          }`}
        >
          Judul Bagian &amp; CTA Halaman
        </button>
      </div>

      {activeTab === 'members' ? (
        <div className="space-y-6">
          {/* Add / Edit Form Drawer Card */}
          {isEditorOpen && (
            <form
              onSubmit={handleSaveMember}
              className="border border-stone-200 rounded-xl bg-stone-50/60 p-6 space-y-6"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <h2 className="font-sans text-lg font-extrabold text-[#221F1F]">
                    {editingMemberId ? 'Edit Profil Anggota Tim' : 'Tambah Anggota Tim Baru'}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Unggah foto studio berlatar putih/transparan agar menyatu rapi dengan kanvas
                    galeri tim.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditorOpen(false);
                    setEditingMemberId(null);
                  }}
                  className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Form Fields */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={memberDraft.name || ''}
                      onChange={(e) =>
                        setMemberDraft((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Contoh: Fuad Jamil"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    />
                  </div>

                  <BilingualField
                    label="Jabatan / Peran (Role)"
                    requiredEn
                    compact
                    valueId={memberIdDraft.role}
                    valueEn={memberDraft.role || ''}
                    onChangeId={(val) => setMemberIdDraft((prev) => ({ ...prev, role: val }))}
                    onChangeEn={(val) => setMemberDraft((prev) => ({ ...prev, role: val }))}
                    placeholderId="Contoh: Direktur Eksekutif"
                    placeholderEn="Example: Executive Director"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Kelompok Bagian
                      </label>
                      <select
                        value={memberDraft.group || 'core_staff'}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({
                            ...prev,
                            group: e.target.value as TeamMemberGroup,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      >
                        <option value="leadership">Leadership</option>
                        <option value="core_staff">Core Staff</option>
                        <option value="board">Board &amp; Advisors</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Lokasi Hub / Kantor
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={memberDraft.hub_location || ''}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({ ...prev, hub_location: e.target.value }))
                        }
                        placeholder="Contoh: Yogyakarta"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Masa Pengabdian
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={memberDraft.tenure_label || ''}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({ ...prev, tenure_label: e.target.value }))
                        }
                        placeholder="Contoh: Since 2019"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      />
                    </div>
                  </div>

                  <BilingualField
                    label="Fokus Program / Keahlian (Focus Area)"
                    compact
                    valueId={memberIdDraft.focus_area}
                    valueEn={memberDraft.focus_area || ''}
                    onChangeId={(val) =>
                      setMemberIdDraft((prev) => ({ ...prev, focus_area: val }))
                    }
                    onChangeEn={(val) =>
                      setMemberDraft((prev) => ({ ...prev, focus_area: val }))
                    }
                    placeholderId="Contoh: Perdamaian Lintas Iman & Perlindungan"
                    placeholderEn="Example: Interfaith Peacebuilding & Safeguarding"
                  />

                  <BilingualField
                    label="Biografi Singkat (ditampilkan saat kartu diklik)"
                    multiline
                    rows={3}
                    compact
                    valueId={memberIdDraft.bio}
                    valueEn={memberDraft.bio || ''}
                    onChangeId={(val) => setMemberIdDraft((prev) => ({ ...prev, bio: val }))}
                    onChangeEn={(val) => setMemberDraft((prev) => ({ ...prev, bio: val }))}
                    placeholderId="Ringkasan pengalaman pendampingan komunitas (Bahasa Indonesia)..."
                    placeholderEn="Summary of community accompaniment experience (English)..."
                  />

                  <BilingualField
                    label="Kutipan Refleksi (Opsional)"
                    compact
                    valueId={memberIdDraft.quote}
                    valueEn={memberDraft.quote || ''}
                    onChangeId={(val) => setMemberIdDraft((prev) => ({ ...prev, quote: val }))}
                    onChangeEn={(val) => setMemberDraft((prev) => ({ ...prev, quote: val }))}
                    placeholderId="Kalimat refleksi pendampingan (Bahasa Indonesia)..."
                    placeholderEn="Reflection quote (English)..."
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Mode Bingkai Foto
                      </label>
                      <select
                        value={memberDraft.photo_fit || 'cutout'}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({
                            ...prev,
                            photo_fit: e.target.value as TeamPhotoFitMode,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      >
                        <option value="cutout">Studio Cutout (Rata Bawah)</option>
                        <option value="cover">Full Frame Cover</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Titik Fokus Foto
                      </label>
                      <select
                        value={memberDraft.focal_position || 'bottom-center'}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({
                            ...prev,
                            focal_position: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      >
                        {HERO_FOCAL_PRESETS.map((preset) => (
                          <option key={preset.value} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {memberDraft.image_url && (
                      <div className="sm:col-span-2 pt-1">
                        <ImageProportionGuide
                          src={memberDraft.image_url}
                          alt={memberDraft.image_alt || memberDraft.name || 'Preview foto tim'}
                          aspectClass="aspect-[520/580]"
                          ratioLabel="Potret Tim 9:10"
                          objectFit={memberDraft.photo_fit === 'cover' ? 'cover' : 'contain'}
                          focalPosition={memberDraft.focal_position || 'top-center'}
                          onFocalChange={
                            memberDraft.photo_fit === 'cover'
                              ? (next) =>
                                  setMemberDraft((prev) => ({
                                    ...prev,
                                    focal_position: next,
                                  }))
                              : undefined
                          }
                          compact
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Status Publikasi
                      </label>
                      <select
                        value={memberDraft.status || 'published'}
                        onChange={(e) =>
                          setMemberDraft((prev) => ({
                            ...prev,
                            status: e.target.value as TeamMemberStatus,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                      >
                        <option value="published">Published (Tampil)</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Alt Text Foto (Aksesibilitas &amp; SEO)
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={memberDraft.image_alt || ''}
                      onChange={(e) =>
                        setMemberDraft((prev) => ({ ...prev, image_alt: e.target.value }))
                      }
                      placeholder="Contoh: Potret Fuad Jamil, Executive Director WIJNA"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    />
                  </div>
                </div>

                {/* Right Portrait Upload & Live Studio Card Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-xl bg-white border border-stone-200 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#221F1F]">
                        Live Studio Card Preview
                      </span>
                      <div className="flex items-center gap-1 p-0.5 bg-stone-100 rounded-md">
                        <button
                          type="button"
                          onClick={() => setPreviewHoverSim(false)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                            !previewHoverSim
                              ? 'bg-white text-[#221F1F] shadow-2xs'
                              : 'text-stone-500'
                          }`}
                        >
                          Normal
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewHoverSim(true)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                            previewHoverSim
                              ? 'bg-white text-[#165B68] shadow-2xs'
                              : 'text-stone-500'
                          }`}
                        >
                          Saat Hover
                        </button>
                      </div>
                    </div>

                    {/* Simulated Portrait Card */}
                    <div className="max-w-[210px] mx-auto text-center">
                      <div className="w-full aspect-[520/580] bg-white relative overflow-hidden flex items-end justify-center border border-stone-100">
                        {memberDraft.image_url ? (
                          <img
                            src={memberDraft.image_url}
                            alt={memberDraft.image_alt || memberDraft.name || 'Preview'}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              memberDraft.photo_fit === 'cover'
                                ? `object-cover ${getHeroFocalImageClasses(memberDraft.focal_position || 'top-center')}`
                                : 'object-contain object-bottom'
                            } transition-all duration-200 ${
                              previewHoverSim ? 'grayscale-0' : 'grayscale contrast-[1.03]'
                            }`}
                           loading="lazy" decoding="async" />
                        ) : (
                          <div className="w-full h-full bg-stone-50 flex items-center justify-center text-stone-400">
                            <UserRound className="w-10 h-10" />
                          </div>
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-0 inset-x-0 h-2.5 bg-[#F8B416] rounded-[2px] transition-opacity duration-200 ${
                            previewHoverSim ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>

                      <div className="mt-3">
                        <div
                          className={`text-sm transition-colors ${
                            previewHoverSim
                              ? 'text-[#221F1F] font-bold'
                              : 'text-stone-500 font-normal'
                          }`}
                        >
                          {memberDraft.name || 'Nama Anggota Tim'}
                        </div>
                        <div
                          className={`mt-0.5 text-xs ${
                            previewHoverSim ? 'text-[#177E8E]' : 'text-stone-400'
                          }`}
                        >
                          {memberDraft.role || 'Jabatan / Peran'}
                        </div>
                      </div>
                    </div>

                    {/* Upload & Media Library Actions */}
                    <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/webp,image/jpeg"
                        onChange={handleUploadFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={isUploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingImage ? 'Mengoptimasi...' : 'Unggah Foto Studio'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMediaModalOpen(true)}
                        className="px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Pilih dari Media</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditorOpen(false);
                    setEditingMemberId(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMember}
                  className="px-5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>
                    {isSavingMember
                      ? 'Menyimpan...'
                      : editingMemberId
                        ? 'Simpan Perubahan'
                        : 'Tambahkan ke Tim'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search Row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as 'all' | TeamMemberGroup)}
                aria-label="Filter kelompok tim"
                className="px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-bold text-[#221F1F]"
              >
                <option value="all">Semua Bagian</option>
                <option value="leadership">Leadership</option>
                <option value="core_staff">Core Staff</option>
                <option value="board">Board &amp; Advisors</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | TeamMemberStatus)}
                aria-label="Filter status publikasi"
                className="px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-bold text-[#221F1F]"
              >
                <option value="all">Semua Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, peran, atau lokasi hub..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F]"
              />
            </div>
          </div>

          {/* Team Members List */}
          <div className="border border-stone-200 rounded-xl overflow-hidden bg-white">
            <div className="divide-y divide-stone-200">
              {filteredMembers.length === 0 ? (
                <div className="p-10 text-center text-xs text-stone-500">
                  Belum ada anggota tim pada filter ini.
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const globalIdx = sortedMembers.findIndex((m) => m.id === member.id);
                  return (
                    <div
                      key={member.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-14 h-16 rounded-md bg-white border border-stone-200 overflow-hidden shrink-0 flex items-end justify-center relative">
                          <img
                            src={member.image_url}
                            alt={member.image_alt || member.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              member.photo_fit === 'cover'
                                ? `object-cover ${getHeroFocalImageClasses(member.focal_position || 'top-center')}`
                                : 'object-contain object-bottom'
                            }`}
                           loading="lazy" decoding="async" />
                          <span className="absolute bottom-0 inset-x-0 h-1 bg-[#F8B416]" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            <span className="font-bold text-[#165B68] tabular-nums">
                              #{member.display_order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{getGroupLabel(member.group)}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                member.status === 'published'
                                  ? 'text-emerald-700 font-semibold'
                                  : 'text-stone-500 font-semibold'
                              }
                            >
                              {member.status.toUpperCase()}
                            </span>
                          </div>
                          <h3 className="font-sans text-sm font-extrabold text-[#221F1F] truncate">
                            {member.name}
                          </h3>
                          <p className="text-xs text-stone-600 truncate">
                            {member.role}
                            {member.hub_location ? ` · ${member.hub_location}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={globalIdx <= 0}
                          onClick={() => handleMoveMember(member.id, 'up')}
                          title="Naikkan urutan"
                          className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-35 text-stone-600 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={globalIdx < 0 || globalIdx >= sortedMembers.length - 1}
                          onClick={() => handleMoveMember(member.id, 'down')}
                          title="Turunkan urutan"
                          className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-35 text-stone-600 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(member)}
                          className="px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === member.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(member.id)}
                              className="px-2.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-2 rounded-lg border border-stone-200 bg-white text-xs font-bold text-stone-600 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(member.id)}
                            title="Hapus anggota tim"
                            className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-red-50 text-stone-500 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Page Headings & CTA Settings Form */
        <form
          onSubmit={handleSaveSettings}
          className="border border-stone-200 rounded-xl bg-white p-6 space-y-8"
        >
          {/* Masthead */}
          <div className="space-y-4">
            <h2 className="font-sans text-base font-extrabold text-[#221F1F] pb-2 border-b border-stone-200">
              1. Masthead Halaman Our Team
            </h2>
            <BilingualField
              label="Label Eyebrow Masthead"
              compact
              valueId={settingsIdDraft.hero_eyebrow}
              valueEn={settingsDraft.hero_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, hero_eyebrow: val }))
              }
            />
            <BilingualField
              label="Judul Utama Masthead"
              compact
              valueId={settingsIdDraft.hero_title}
              valueEn={settingsDraft.hero_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_title: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, hero_title: val }))
              }
            />
            <BilingualField
              label="Deskripsi Pengantar Masthead"
              multiline
              rows={3}
              compact
              valueId={settingsIdDraft.hero_description}
              valueEn={settingsDraft.hero_description}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_description: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, hero_description: val }))
              }
            />
          </div>

          {/* Section Headings */}
          <div className="space-y-4">
            <h2 className="font-sans text-base font-extrabold text-[#221F1F] pb-2 border-b border-stone-200">
              2. Judul Bagian Departemen
            </h2>

            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-[#165B68]">Bagian Leadership</div>
                <BilingualField
                  label="Kicker Label"
                  compact
                  valueId={settingsIdDraft.leadership_label}
                  valueEn={settingsDraft.leadership_label}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, leadership_label: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, leadership_label: val }))
                  }
                />
                <BilingualField
                  label="Heading"
                  compact
                  valueId={settingsIdDraft.leadership_heading}
                  valueEn={settingsDraft.leadership_heading}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, leadership_heading: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, leadership_heading: val }))
                  }
                />
                <BilingualField
                  label="Deskripsi Singkat"
                  multiline
                  rows={2}
                  compact
                  valueId={settingsIdDraft.leadership_description}
                  valueEn={settingsDraft.leadership_description}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, leadership_description: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, leadership_description: val }))
                  }
                />
              </div>

              <div className="p-4 rounded-lg border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-[#165B68]">Bagian Core Staff</div>
                <BilingualField
                  label="Kicker Label"
                  compact
                  valueId={settingsIdDraft.core_staff_label}
                  valueEn={settingsDraft.core_staff_label}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, core_staff_label: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, core_staff_label: val }))
                  }
                />
                <BilingualField
                  label="Heading"
                  compact
                  valueId={settingsIdDraft.core_staff_heading}
                  valueEn={settingsDraft.core_staff_heading}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, core_staff_heading: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, core_staff_heading: val }))
                  }
                />
                <BilingualField
                  label="Deskripsi Singkat"
                  multiline
                  rows={2}
                  compact
                  valueId={settingsIdDraft.core_staff_description}
                  valueEn={settingsDraft.core_staff_description}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, core_staff_description: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, core_staff_description: val }))
                  }
                />
              </div>

              <div className="p-4 rounded-lg border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-[#165B68]">Bagian Board &amp; Advisors</div>
                <BilingualField
                  label="Kicker Label"
                  compact
                  valueId={settingsIdDraft.board_label}
                  valueEn={settingsDraft.board_label}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, board_label: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, board_label: val }))
                  }
                />
                <BilingualField
                  label="Heading"
                  compact
                  valueId={settingsIdDraft.board_heading}
                  valueEn={settingsDraft.board_heading}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, board_heading: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, board_heading: val }))
                  }
                />
                <BilingualField
                  label="Deskripsi Singkat"
                  multiline
                  rows={2}
                  compact
                  valueId={settingsIdDraft.board_description}
                  valueEn={settingsDraft.board_description}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, board_description: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, board_description: val }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Bottom Callout */}
          <div className="space-y-4">
            <h2 className="font-sans text-base font-extrabold text-[#221F1F] pb-2 border-b border-stone-200">
              3. Ajakan Kolaborasi Bawah (CTA)
            </h2>
            <BilingualField
              label="Eyebrow CTA"
              compact
              valueId={settingsIdDraft.cta_eyebrow}
              valueEn={settingsDraft.cta_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, cta_eyebrow: val }))
              }
            />
            <BilingualField
              label="Judul CTA"
              compact
              valueId={settingsIdDraft.cta_title}
              valueEn={settingsDraft.cta_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_title: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, cta_title: val }))
              }
            />
            <BilingualField
              label="Deskripsi CTA"
              multiline
              rows={2}
              compact
              valueId={settingsIdDraft.cta_description}
              valueEn={settingsDraft.cta_description}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_description: val }))
              }
              onChangeEn={(val) =>
                setSettingsDraft((prev) => ({ ...prev, cta_description: val }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-[#165B68]">Tombol Utama</div>
                <BilingualField
                  label="Teks Tombol Utama"
                  compact
                  valueId={settingsIdDraft.cta_primary_text}
                  valueEn={settingsDraft.cta_primary_text}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, cta_primary_text: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, cta_primary_text: val }))
                  }
                />
                <select
                  value={settingsDraft.cta_primary_page_id || 'volunteers'}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, cta_primary_page_id: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded border border-stone-300 text-xs bg-white"
                >
                  {availablePages.map((pg) => (
                    <option key={pg.id} value={pg.id}>
                      {pg.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-lg border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-[#165B68]">Tombol Sekunder</div>
                <BilingualField
                  label="Teks Tombol Sekunder"
                  compact
                  valueId={settingsIdDraft.cta_secondary_text}
                  valueEn={settingsDraft.cta_secondary_text}
                  onChangeId={(val) =>
                    setSettingsIdDraft((prev) => ({ ...prev, cta_secondary_text: val }))
                  }
                  onChangeEn={(val) =>
                    setSettingsDraft((prev) => ({ ...prev, cta_secondary_text: val }))
                  }
                />
                <select
                  value={settingsDraft.cta_secondary_page_id || 'contact'}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      cta_secondary_page_id: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded border border-stone-300 text-xs bg-white"
                >
                  {availablePages.map((pg) => (
                    <option key={pg.id} value={pg.id}>
                      {pg.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 flex justify-end">
            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSavingSettings ? 'Menyimpan...' : 'Simpan & Publikasikan Pengaturan'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Media Library Picker Modal */}
      {isMediaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsMediaModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[80vh] bg-white rounded-xl border border-stone-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-sans text-sm font-extrabold text-[#221F1F]">
                Pilih Foto dari Media Library
              </h3>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
              {media.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickMedia(item.id)}
                  className="p-2 rounded-lg border border-stone-200 hover:border-[#165B68] text-left space-y-1.5 transition-colors cursor-pointer"
                >
                  <div className="aspect-square bg-stone-50 rounded overflow-hidden flex items-center justify-center">
                    <img
                      src={item.url}
                      alt={item.altText || item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                     loading="lazy" decoding="async" />
                  </div>
                  <div className="text-[11px] font-bold text-[#221F1F] truncate">{item.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
