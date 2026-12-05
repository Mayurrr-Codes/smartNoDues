export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const STATUS_CONFIG = {
  NOT_STARTED: {
    label: 'Not Started',
    badge:
      'bg-[#F5E9ED]/70 text-[#81747C] border-[#EADCE2] dark:bg-[#24121B] dark:text-[#C9B7BF] dark:border-[#3A222D]',
    dot: 'bg-[#81747C]',
  },
  PENDING: {
    label: 'Pending',
    badge:
      'bg-amber-50/90 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    badge:
      'bg-[#F5E9ED] text-[#7B294B] border-[#C9829B]/50 dark:bg-[#2D1420] dark:text-[#DFB9C7] dark:border-[#7B294B]/60',
    dot: 'bg-[#7B294B]',
  },
  READY_FOR_HOD: {
    label: 'Ready for HOD',
    badge:
      'bg-[#5B1835]/10 text-[#5B1835] border-[#5B1835]/25 dark:bg-[#5B1835]/40 dark:text-[#F5E9ED] dark:border-[#C9829B]/40',
    dot: 'bg-[#5B1835] dark:bg-[#C9829B]',
  },
  ON_HOLD: {
    label: 'On Hold',
    badge:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60',
    dot: 'bg-orange-500',
  },
  APPROVED: {
    label: 'Approved',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejected',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  // Fee statuses
  Paid: {
    label: 'Paid',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  Pending: {
    label: 'Pending',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  'Under Verification': {
    label: 'Under Verification',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  // Form & Coordinator statuses
  DRAFT: {
    label: 'Draft',
    badge:
      'bg-[#F5E9ED] text-[#81747C] border-[#EADCE2] dark:bg-[#24121B] dark:text-[#C9B7BF] dark:border-[#3A222D]',
    dot: 'bg-[#81747C]',
  },
  PUBLISHED: {
    label: 'Published',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  COMPLETED: {
    label: 'Verified & Closed (Success)',
    badge:
      'bg-[#5B1835] text-white border-[#5B1835] dark:bg-[#7B294B] dark:text-[#FFF9F7] dark:border-[#C9829B]/40',
    dot: 'bg-emerald-300',
  },
  ARCHIVED: {
    label: 'Archived',
    badge:
      'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
  SUPERSEDED: {
    label: 'Superseded',
    badge:
      'bg-[#F5E9ED] text-[#7B294B] border-[#C9829B]/40 dark:bg-[#2D1420] dark:text-[#DFB9C7] dark:border-[#7B294B]',
    dot: 'bg-[#7B294B]',
  },
  ACTIVE: {
    label: 'Active',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  REPLACED: {
    label: 'Replaced',
    badge:
      'bg-[#F5E9ED]/60 text-[#81747C] border-[#EADCE2] dark:bg-[#24121B] dark:text-[#C9B7BF] dark:border-[#3A222D]',
    dot: 'bg-[#81747C]',
  },
  REMOVED: {
    label: 'Removed',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  INACTIVE: {
    label: 'Inactive',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
  // Brevo Email Delivery Statuses
  ACCEPTED_BY_BREVO: {
    label: 'Accepted by Brevo',
    badge:
      'bg-[#F5E9ED] text-[#5B1835] border-[#C9829B]/50 dark:bg-[#2D1420] dark:text-[#DFB9C7] dark:border-[#7B294B]',
    dot: 'bg-[#7B294B]',
  },
  DELIVERED: {
    label: 'Delivered',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  FAILED: {
    label: 'Failed',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  BOUNCED: {
    label: 'Bounced',
    badge:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60',
    dot: 'bg-orange-500',
  },
};
