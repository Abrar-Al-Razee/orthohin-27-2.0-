import type { Batchmate, HoodieOrder } from '../types';

export function formatEditTimestamp(iso?: string): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    const datePart = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timePart = parsed.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart} · ${timePart}`;
  } catch {
    return parsed.toLocaleString();
  }
}

export function formatRelativeTime(iso?: string): string {
  if (!iso) return '';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatEditTimestamp(iso);
}

export function summarizeBatchmateChanges(before: Batchmate, after: Batchmate): string {
  const fields: Array<{ key: keyof Batchmate; label: string }> = [
    { key: 'name', label: 'name' },
    { key: 'nickname', label: 'nickname' },
    { key: 'roll', label: 'roll' },
    { key: 'group', label: 'group' },
    { key: 'photo', label: 'photo' },
    { key: 'social', label: 'social' },
    { key: 'quote', label: 'quote' },
    { key: 'hobbies', label: 'hobbies' },
    { key: 'bloodGroup', label: 'blood group' },
    { key: 'dreamGoal', label: 'dream goal' },
    { key: 'favoriteMemory', label: 'memory' },
    { key: 'hangoutSpot', label: 'hangout spot' },
    { key: 'birthday', label: 'birthday' },
    { key: 'superpower', label: 'known for' },
    { key: 'email', label: 'email' },
    { key: 'phone', label: 'phone' },
  ];
  const changed: string[] = [];
  for (const { key, label } of fields) {
    const a = String(before[key] ?? '').trim();
    const b = String(after[key] ?? '').trim();
    if (a !== b) changed.push(label);
  }
  if (changed.length === 0) return 'Details refreshed';
  if (changed.length <= 4) return `Changed ${changed.join(', ')}`;
  return `Changed ${changed.slice(0, 3).join(', ')} +${changed.length - 3} more`;
}

export function summarizeOrderChanges(before: HoodieOrder, after: HoodieOrder): string {
  const changed: string[] = [];
  if ((before.customerName || '').trim() !== (after.customerName || '').trim()) changed.push('name');
  if ((before.roll || '').trim() !== (after.roll || '').trim()) changed.push('roll');
  if (before.size !== after.size) changed.push(`size (${before.size}→${after.size})`);
  if (Number(before.quantity || 1) !== Number(after.quantity || 1)) {
    changed.push(`qty (${before.quantity}→${after.quantity})`);
  }
  if ((before.photo || '') !== (after.photo || '')) changed.push('photo');
  if ((before.contact || '').trim() !== (after.contact || '').trim()) changed.push('contact');
  if ((before.email || '').trim() !== (after.email || '').trim()) changed.push('email');
  if ((before.notes || '').trim() !== (after.notes || '').trim()) changed.push('note');
  if (changed.length === 0) return 'Order details refreshed';
  if (changed.length <= 4) return `Changed ${changed.join(', ')}`;
  return `Changed ${changed.slice(0, 3).join(', ')} +${changed.length - 3} more`;
}
