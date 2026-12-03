import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  LuLoaderCircle as Loader2,
  LuPencil as Pencil,
  LuPlus as Plus,
  LuTrash2 as Trash2,
  LuX as X,
} from 'react-icons/lu';
import {
  createAdminAdCampaign,
  deleteAdminAdCampaign,
  fetchAdminAdCampaigns,
  updateAdminAdCampaign,
} from '../../services/adminService';
import { uploadMedia } from '../../../../api/uploads';
import { useToast } from '../../../../shared/components/feedback/ToastContext';
import SharedMediaThumb from '../../../../shared/components/media/SharedMediaThumb';
import { getErrorMessage } from '../../../../shared/utils/errors';
import { APP_SCROLL_ID } from '../../../../shared/utils/scroll';

const PLACEMENT_OPTIONS = [
  { id: 'home_feed', label: 'Home feed' },
  { id: 'community_feed', label: 'Community feed' },
  { id: 'marketplace_browse', label: 'Marketplace browse' },
  { id: 'feed_banner', label: 'Feed banner' },
];

const AGE_RANGES = [
  '13–17 years',
  '18–24 years',
  '25–34 years',
  '35–44 years',
  '45–54 years',
  '55–64 years',
  '65+ years',
];

const GENDERS = ['Male', 'Female', 'Other'];

const emptyCreative = () => ({
  mediaType: 'image',
  mediaUrl: '',
  mediaPublicId: '',
  clickUrl: '',
  altText: '',
  weight: 1,
});

const emptyForm = () => ({
  name: '',
  status: 'paused',
  placements: ['home_feed'],
  priority: 0,
  weight: 1,
  targeting: {
    countries: '',
    states: '',
    cities: '',
    zipCodes: '',
    ageRanges: [],
    genders: [],
  },
  creatives: [emptyCreative()],
  startsAt: '',
  endsAt: '',
  notes: '',
});

const splitCsv = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const joinCsv = (values) =>
  Array.isArray(values) ? values.join(', ') : '';

const toLocalInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formFromCampaign = (campaign) => ({
  name: campaign.name || '',
  status: campaign.status || 'paused',
  placements: campaign.placements?.length
    ? [...campaign.placements]
    : ['home_feed'],
  priority: campaign.priority ?? 0,
  weight: campaign.weight ?? 1,
  targeting: {
    countries: joinCsv(campaign.targeting?.countries),
    states: joinCsv(campaign.targeting?.states),
    cities: joinCsv(campaign.targeting?.cities),
    zipCodes: joinCsv(campaign.targeting?.zipCodes),
    ageRanges: [...(campaign.targeting?.ageRanges || [])],
    genders: [...(campaign.targeting?.genders || [])],
  },
  creatives: (campaign.creatives || []).length
    ? campaign.creatives.map((item) => ({
        mediaType: item.mediaType || 'image',
        mediaUrl: item.mediaUrl || '',
        mediaPublicId: item.mediaPublicId || '',
        clickUrl: item.clickUrl || '',
        altText: item.altText || '',
        weight: item.weight ?? 1,
      }))
    : [emptyCreative()],
  startsAt: toLocalInput(campaign.startsAt),
  endsAt: toLocalInput(campaign.endsAt),
  notes: campaign.notes || '',
});

const payloadFromForm = (form) => ({
  name: form.name.trim(),
  status: form.status,
  placements: form.placements,
  priority: Number(form.priority) || 0,
  weight: Number(form.weight) || 1,
  targeting: {
    countries: splitCsv(form.targeting.countries),
    states: splitCsv(form.targeting.states),
    cities: splitCsv(form.targeting.cities),
    zipCodes: splitCsv(form.targeting.zipCodes),
    ageRanges: form.targeting.ageRanges,
    genders: form.targeting.genders,
  },
  creatives: form.creatives
    .filter((item) => item.mediaUrl)
    .map((item) => ({
      mediaType: item.mediaType === 'video' ? 'video' : 'image',
      mediaUrl: item.mediaUrl,
      mediaPublicId: item.mediaPublicId || '',
      clickUrl: item.clickUrl || '',
      altText: item.altText || '',
      weight: Number(item.weight) || 1,
    })),
  startsAt: form.startsAt || null,
  endsAt: form.endsAt || null,
  notes: form.notes.trim(),
});

const inputClass =
  'w-full rounded-lg border border-fo-border bg-fo-bg px-3 py-2 text-xs text-fo-text';

export default function AdCampaignsPanel() {
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(-1);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAdCampaigns();
      setCampaigns(data?.campaigns || []);
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to load campaigns.'));
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  // Keep page scroll locked while the campaign editor modal is open.
  useEffect(() => {
    if (!formOpen) return undefined;
    const scroller = document.getElementById(APP_SCROLL_ID);
    const previous = scroller?.style.overflowY;
    if (scroller) scroller.style.overflowY = 'hidden';
    return () => {
      if (scroller) scroller.style.overflowY = previous || '';
    };
  }, [formOpen]);

  const activeCount = useMemo(
    () => campaigns.filter((row) => row.status === 'active').length,
    [campaigns]
  );

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
    setFormOpen(false);
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const startEdit = (campaign) => {
    setEditingId(campaign.id);
    setForm(formFromCampaign(campaign));
    setFormOpen(true);
  };

  const togglePlacement = (id) => {
    setForm((current) => {
      const exists = current.placements.includes(id);
      const placements = exists
        ? current.placements.filter((item) => item !== id)
        : [...current.placements, id];
      return { ...current, placements };
    });
  };

  const toggleTargetValue = (key, value) => {
    setForm((current) => {
      const list = current.targeting[key] || [];
      const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      return {
        ...current,
        targeting: { ...current.targeting, [key]: next },
      };
    });
  };

  const updateCreative = (index, patch) => {
    setForm((current) => ({
      ...current,
      creatives: current.creatives.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const addCreative = () => {
    setForm((current) => ({
      ...current,
      creatives: [...current.creatives, emptyCreative()],
    }));
  };

  const removeCreative = (index) => {
    setForm((current) => ({
      ...current,
      creatives:
        current.creatives.length <= 1
          ? current.creatives
          : current.creatives.filter((_, i) => i !== index),
    }));
  };

  const handleUpload = async (index, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const mime = String(file.type || '').toLowerCase();
    const looksVideo =
      mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv)$/i.test(file.name || '');
    if (looksVideo && file.size > 15 * 1024 * 1024) {
      showToast('Use a video under 15 MB for ad campaigns.');
      return;
    }

    setUploadingIndex(index);
    try {
      const data = await uploadMedia(file, 'fointer/ads');
      const url = data?.media?.url || '';
      if (!url) throw new Error('Upload returned no URL.');
      // Trust server type — wrong client sniff + <img src=video> freezes the admin shell.
      const mediaType = data?.media?.type === 'video' || looksVideo ? 'video' : 'image';
      updateCreative(index, {
        mediaType,
        mediaUrl: url,
        mediaPublicId: data?.media?.publicId || '',
        fileLabel: file.name || (mediaType === 'video' ? 'Video file' : 'Image file'),
      });
      showToast('Creative uploaded.');
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to upload creative.'));
    } finally {
      setUploadingIndex(-1);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = payloadFromForm(form);
    if (!payload.name) {
      showToast('Campaign name is required.');
      return;
    }
    if (!payload.placements.length) {
      showToast('Select at least one placement.');
      return;
    }
    if (!payload.creatives.length) {
      showToast('Upload at least one image or video.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateAdminAdCampaign(editingId, payload);
        showToast('Campaign updated.');
      } else {
        await createAdminAdCampaign(payload);
        showToast('Campaign created.');
      }
      resetForm();
      await load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save campaign.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (campaign) => {
    if (!window.confirm(`Delete campaign "${campaign.name}"?`)) return;
    setSaving(true);
    try {
      await deleteAdminAdCampaign(campaign.id);
      showToast('Campaign deleted.');
      if (editingId === campaign.id) resetForm();
      await load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete campaign.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-fo-border bg-fo-surface p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Ad campaigns</h2>
          <p className="mt-1 text-xs text-fo-subtle">
            Run multiple image/video ads at once. Leave location/age/gender empty
            for everyone; fill them to target. Higher priority wins when several
            campaigns match. {activeCount} active.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-lg border border-fo-border text-xs font-medium hover:border-fo-accent/40"
        >
          <Plus size={14} />
          New campaign
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-6 text-xs text-fo-subtle">
          <Loader2 className="animate-spin" size={14} /> Loading campaigns…
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead className="text-fo-subtle">
              <tr>
                <th className="py-2 pr-2">Campaign</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2 pr-2">Placements</th>
                <th className="py-2 pr-2">Targeting</th>
                <th className="py-2 pr-2">Priority</th>
                <th className="py-2 pr-2">Creatives</th>
                <th className="py-2 pr-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.length ? (
                campaigns.map((campaign) => {
                  const targetingBits = [
                    campaign.targeting?.countries?.length
                      ? `countries: ${campaign.targeting.countries.join(', ')}`
                      : null,
                    campaign.targeting?.cities?.length
                      ? `cities: ${campaign.targeting.cities.join(', ')}`
                      : null,
                    campaign.targeting?.ageRanges?.length
                      ? `ages: ${campaign.targeting.ageRanges.join(', ')}`
                      : null,
                    campaign.targeting?.genders?.length
                      ? `genders: ${campaign.targeting.genders.join(', ')}`
                      : null,
                  ].filter(Boolean);
                  return (
                    <tr key={campaign.id} className="border-t border-fo-border align-top">
                      <td className="py-2 pr-2 font-medium">{campaign.name}</td>
                      <td className="py-2 pr-2 capitalize">{campaign.status}</td>
                      <td className="py-2 pr-2">
                        {(campaign.placements || []).join(', ') || '—'}
                      </td>
                      <td className="py-2 pr-2 text-fo-subtle max-w-[220px]">
                        {targetingBits.length ? targetingBits.join(' · ') : 'Everyone'}
                      </td>
                      <td className="py-2 pr-2">{campaign.priority}</td>
                      <td className="py-2 pr-2">{campaign.creatives?.length || 0}</td>
                      <td className="py-2 pr-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(campaign)}
                            className="p-1.5 rounded-md border border-fo-border text-fo-muted hover:text-fo-accent"
                            aria-label="Edit campaign"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(campaign)}
                            className="p-1.5 rounded-md border border-fo-border text-fo-muted hover:text-red-500"
                            aria-label="Delete campaign"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="py-6 text-center text-fo-subtle">
                    No campaigns yet. Create one to start targeting.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {formOpen
        ? createPortal(
            <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
              <button
                type="button"
                className="absolute inset-0 bg-[var(--theme-overlay)] backdrop-blur-sm"
                aria-label="Close campaign editor"
                onClick={resetForm}
              />
              <div className="relative w-full sm:max-w-2xl max-h-[92dvh] flex flex-col bg-fo-surface border border-fo-border rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-fo-border shrink-0">
                  <h3 className="text-sm font-semibold">
                    {editingId ? 'Edit campaign' : 'New campaign'}
                  </h3>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="p-1.5 rounded-md border border-fo-border text-fo-muted hover:text-fo-text"
                    aria-label="Close"
                  >
                    <X size={14} />
                  </button>
                </div>
                <form
                  onSubmit={handleSubmit}
                  className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs space-y-1 sm:col-span-2">
                      <span className="text-fo-subtle">Name</span>
                      <input
                        className={inputClass}
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                        required
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">Status</span>
                      <select
                        className={inputClass}
                        value={form.status}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, status: e.target.value }))
                        }
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="ended">Ended</option>
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs space-y-1">
                        <span className="text-fo-subtle">Priority</span>
                        <input
                          type="number"
                          min="0"
                          className={inputClass}
                          value={form.priority}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, priority: e.target.value }))
                          }
                        />
                      </label>
                      <label className="text-xs space-y-1">
                        <span className="text-fo-subtle">Weight</span>
                        <input
                          type="number"
                          min="1"
                          className={inputClass}
                          value={form.weight}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, weight: e.target.value }))
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-fo-subtle">Placements</p>
                    <div className="flex flex-wrap gap-3">
                      {PLACEMENT_OPTIONS.map((item) => (
                        <label
                          key={item.id}
                          className="inline-flex items-center gap-2 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={form.placements.includes(item.id)}
                            onChange={() => togglePlacement(item.id)}
                          />
                          {item.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">
                        Countries (comma-separated, blank = all)
                      </span>
                      <input
                        className={inputClass}
                        placeholder="Nigeria, Ghana"
                        value={form.targeting.countries}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            targeting: {
                              ...f.targeting,
                              countries: e.target.value,
                            },
                          }))
                        }
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">States (blank = all)</span>
                      <input
                        className={inputClass}
                        value={form.targeting.states}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            targeting: { ...f.targeting, states: e.target.value },
                          }))
                        }
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">Cities (blank = all)</span>
                      <input
                        className={inputClass}
                        placeholder="Lagos, Abuja"
                        value={form.targeting.cities}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            targeting: { ...f.targeting, cities: e.target.value },
                          }))
                        }
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">
                        ZIP / postal codes (blank = all)
                      </span>
                      <input
                        className={inputClass}
                        value={form.targeting.zipCodes}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            targeting: {
                              ...f.targeting,
                              zipCodes: e.target.value,
                            },
                          }))
                        }
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-fo-subtle">Age ranges (none = all)</p>
                    <div className="flex flex-wrap gap-2">
                      {AGE_RANGES.map((age) => (
                        <label
                          key={age}
                          className="inline-flex items-center gap-1.5 text-[11px]"
                        >
                          <input
                            type="checkbox"
                            checked={form.targeting.ageRanges.includes(age)}
                            onChange={() => toggleTargetValue('ageRanges', age)}
                          />
                          {age}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-fo-subtle">Genders (none = all)</p>
                    <div className="flex flex-wrap gap-3">
                      {GENDERS.map((gender) => (
                        <label
                          key={gender}
                          className="inline-flex items-center gap-1.5 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={form.targeting.genders.includes(gender)}
                            onChange={() => toggleTargetValue('genders', gender)}
                          />
                          {gender}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">Starts at (optional)</span>
                      <input
                        type="datetime-local"
                        className={inputClass}
                        value={form.startsAt}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, startsAt: e.target.value }))
                        }
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span className="text-fo-subtle">Ends at (optional)</span>
                      <input
                        type="datetime-local"
                        className={inputClass}
                        value={form.endsAt}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, endsAt: e.target.value }))
                        }
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-fo-subtle">Creatives</p>
                      <button
                        type="button"
                        onClick={addCreative}
                        className="text-xs text-fo-accent hover:underline"
                      >
                        Add creative
                      </button>
                    </div>
                    {form.creatives.map((creative, index) => (
                      <div
                        key={`creative-${index}`}
                        className="rounded-lg border border-fo-border p-2.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-2 min-h-8 px-2.5 rounded-lg border border-fo-border text-xs cursor-pointer">
                            <input
                              type="file"
                              accept="image/*,video/*"
                              className="sr-only"
                              disabled={uploadingIndex === index}
                              onChange={(e) => handleUpload(index, e)}
                            />
                            {uploadingIndex === index
                              ? 'Uploading…'
                              : 'Upload image / video'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            className="w-20 rounded-lg border border-fo-border bg-fo-bg px-2 py-1.5 text-xs"
                            value={creative.weight}
                            onChange={(e) =>
                              updateCreative(index, { weight: e.target.value })
                            }
                            title="Rotation weight"
                          />
                          {form.creatives.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => removeCreative(index)}
                              className="text-xs text-fo-muted hover:text-red-500"
                            >
                              Remove
                            </button>
                          ) : null}
                        </div>
                        {creative.mediaUrl ? (
                          <div className="rounded-md border border-fo-border bg-fo-bg px-3 py-2 text-xs text-fo-muted">
                            {creative.mediaType === 'video' ? (
                              <span className="truncate block">
                                Video uploaded
                                {creative.fileLabel
                                  ? `: ${creative.fileLabel}`
                                  : ''}{' '}
                                (preview off — page stays stable)
                              </span>
                            ) : (
                              <SharedMediaThumb
                                src={creative.mediaUrl}
                                alt={creative.altText || 'Creative'}
                                width={480}
                                className="max-h-24 w-full object-contain"
                              />
                            )}
                          </div>
                        ) : null}
                        <input
                          className={inputClass}
                          placeholder="Click URL (https://…)"
                          value={creative.clickUrl}
                          onChange={(e) =>
                            updateCreative(index, { clickUrl: e.target.value })
                          }
                        />
                        <input
                          className={inputClass}
                          placeholder="Alt text"
                          value={creative.altText}
                          onChange={(e) =>
                            updateCreative(index, { altText: e.target.value })
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <label className="text-xs space-y-1 block">
                    <span className="text-fo-subtle">Notes</span>
                    <textarea
                      rows={2}
                      className={inputClass}
                      value={form.notes}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, notes: e.target.value }))
                      }
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 min-h-9 px-3 rounded-lg bg-fo-accent text-black text-sm font-semibold disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="animate-spin" size={14} /> : null}
                    {editingId ? 'Save campaign' : 'Create campaign'}
                  </button>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}
    </section>
  );
}
