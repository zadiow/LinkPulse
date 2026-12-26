import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  BarChart3,
  Edit3,
  Link2,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  CopyButton,
  DropdownMenu,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  ProgressBar,
  SkeletonRows,
} from '../../components/ui';
import { QrModal } from '../../components/links/QrModal';
import { useLinks } from '../../hooks/useLinks';
import { formatDate, formatFullShortUrl, formatShortUrl, truncateText } from '../../lib/formatters';
import { validateDestinationUrl, validateExpiryDate, validateMaxClicks } from '../../lib/linkValidation';

const STATUS_FILTERS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRED_BY_DATE', label: 'Expired' },
  { value: 'QUOTA_REACHED', label: 'Quota reached' },
  { value: 'DISABLED', label: 'Disabled' },
];

const SORT_OPTIONS = [
  { value: 'created_desc', label: 'Newest first' },
  { value: 'created_asc', label: 'Oldest first' },
  { value: 'clicks_desc', label: 'Most clicks' },
  { value: 'clicks_asc', label: 'Fewest clicks' },
];

const PAGE_SIZE = 5;

/**
 * /links — Manage links table with search, status filter, sort, pagination,
 * actions menu (View analytics, QR code, Edit, Enable/Disable, Delete), and QrModal.
 */
export function MyLinksPage() {
  const navigate = useNavigate();
  const { links, loading, error, refetch, updateLink, deleteLink } = useLinks();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('created_desc');
  const [page, setPage] = useState(1);

  const [qrLink, setQrLink] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ destinationUrl: '', expiresOn: '', maxClicks: '' });
  const [editErrors, setEditErrors] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = links.filter((link) => {
      const matchesStatus = statusFilter === 'ALL' || link.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        link.alias.toLowerCase().includes(q) ||
        link.destinationUrl.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'created_asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'clicks_desc':
          return b.clicks - a.clicks;
        case 'clicks_asc':
          return a.clicks - b.clicks;
        case 'created_desc':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [links, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openEditModal = (link) => {
    setEditTarget(link);
    setEditForm({
      destinationUrl: link.destinationUrl,
      expiresOn: link.expiresAt ? link.expiresAt.slice(0, 10) : '',
      maxClicks: link.maxClicks ? String(link.maxClicks) : '',
    });
    setEditErrors({});
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const nextErrors = {};
    const urlErr = validateDestinationUrl(editForm.destinationUrl);
    if (urlErr) nextErrors.destinationUrl = urlErr;
    if (editForm.expiresOn) {
      const dateErr = validateExpiryDate(editForm.expiresOn, false);
      if (dateErr) nextErrors.expiresOn = dateErr;
    }
    if (editForm.maxClicks) {
      const clicksErr = validateMaxClicks(editForm.maxClicks, false);
      if (clicksErr) nextErrors.maxClicks = clicksErr;
    }

    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingEdit(true);
    try {
      await updateLink(editTarget.id, {
        destinationUrl: editForm.destinationUrl.trim(),
        expiresAt: editForm.expiresOn ? new Date(`${editForm.expiresOn}T23:59:59`).toISOString() : null,
        maxClicks: editForm.maxClicks ? Number(editForm.maxClicks) : null,
      });
      setEditTarget(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (link) => {
    const nextStatus = link.status === 'DISABLED' ? 'ACTIVE' : 'DISABLED';
    await updateLink(link.id, { status: nextStatus });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteLink(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            Workspace // Manage
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            My links
          </h1>
        </div>
        <Link to="/links/new">
          <Button variant="pulse">
            <Plus className="w-4 h-4" />
            Shorten link
          </Button>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by alias or destination..."
              aria-label="Search links"
              className="w-full min-h-[44px] pl-10 pr-3.5 bg-surface border border-border-strong text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] px-3 bg-surface border border-border-strong text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            >
              {STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <label htmlFor="sort-links" className="sr-only">
              Sort links
            </label>
            <ArrowUpDown
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="sort-links"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] pl-9 pr-3 bg-surface border border-border-strong text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Content States */}
      {loading && (
        <Card>
          <SkeletonRows rows={5} />
        </Card>
      )}

      {!loading && error && (
        <ErrorState
          title="Unable to load links"
          message={error}
          onRetry={refetch}
        />
      )}

      {!loading && !error && links.length === 0 && (
        <EmptyState
          icon={Link2}
          title="No links yet."
          description="Create your first short link to start tracking clicks, quotas, and QR scans."
          action={
            <Link to="/links/new">
              <Button variant="pulse">Create your first link</Button>
            </Link>
          }
        />
      )}

      {!loading && !error && links.length > 0 && filtered.length === 0 && (
        <EmptyState
          icon={Search}
          title="No matching links"
          description="Try clearing your search term or switching the status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}

      {!loading && !error && pageItems.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="py-3.5 px-4">Short link</th>
                  <th className="py-3.5 px-4">Destination</th>
                  <th className="py-3.5 px-4 w-44">Clicks / Quota</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {pageItems.map((link) => {
                  const fullShort = formatFullShortUrl(link.alias);
                  const shortDisplay = formatShortUrl(link.alias);
                  const isDisabled = link.status === 'DISABLED';

                  return (
                    <tr key={link.id} className="hover:bg-surface-muted/35 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/links/${encodeURIComponent(link.id)}`}
                            className="font-mono font-semibold text-ink hover:underline underline-offset-4"
                          >
                            {shortDisplay}
                          </Link>
                          <CopyButton value={fullShort} iconOnly variant="ghost" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="text-muted font-mono text-xs"
                          title={link.destinationUrl}
                        >
                          {truncateText(link.destinationUrl, 38)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {link.maxClicks ? (
                          <ProgressBar
                            value={link.clicks}
                            max={link.maxClicks}
                            showCounts
                          />
                        ) : (
                          <span className="font-mono text-xs text-ink tabular-nums">
                            {link.clicks} / ∞
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge status={link.status} />
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-muted whitespace-nowrap">
                        {formatDate(link.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu
                          label={`Actions for ${shortDisplay}`}
                          items={[
                            {
                              label: 'View analytics',
                              icon: BarChart3,
                              onClick: () => navigate(`/links/${encodeURIComponent(link.id)}`),
                            },
                            {
                              label: 'QR code',
                              icon: QrCode,
                              onClick: () => setQrLink(link),
                            },
                            {
                              label: 'Edit',
                              icon: Edit3,
                              onClick: () => openEditModal(link),
                            },
                            {
                              label: isDisabled ? 'Enable' : 'Disable',
                              icon: isDisabled ? PlayCircle : PauseCircle,
                              onClick: () => handleToggleStatus(link),
                            },
                            {
                              label: 'Delete',
                              icon: Trash2,
                              danger: true,
                              onClick: () => setDeleteTarget(link),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-border bg-canvas/40">
            <p className="font-mono text-xs text-muted">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-ink px-2 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* QR Code Modal */}
      <QrModal
        open={Boolean(qrLink)}
        onClose={() => setQrLink(null)}
        link={qrLink}
      />

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete link?"
        description={
          deleteTarget
            ? `Permanently delete ${formatShortUrl(deleteTarget.alias)}? Anyone visiting this short URL will no longer be redirected.`
            : ''
        }
        confirmLabel="Delete link"
      />

      {/* Edit Link Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit link"
        subtitle={editTarget ? formatShortUrl(editTarget.alias) : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4" noValidate>
          <Input
            id="edit-destination"
            label="Destination URL"
            type="url"
            value={editForm.destinationUrl}
            onChange={(e) => setEditForm((prev) => ({ ...prev, destinationUrl: e.target.value }))}
            error={editErrors.destinationUrl}
          />
          <Input
            id="edit-expiry"
            label="Expires on (optional)"
            type="date"
            value={editForm.expiresOn}
            onChange={(e) => setEditForm((prev) => ({ ...prev, expiresOn: e.target.value }))}
            error={editErrors.expiresOn}
          />
          <Input
            id="edit-max-clicks"
            label="Max clicks (optional)"
            type="number"
            min="1"
            step="1"
            value={editForm.maxClicks}
            onChange={(e) => setEditForm((prev) => ({ ...prev, maxClicks: e.target.value }))}
            error={editErrors.maxClicks}
          />
          <div className="pt-2 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="pulse" loading={savingEdit}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
