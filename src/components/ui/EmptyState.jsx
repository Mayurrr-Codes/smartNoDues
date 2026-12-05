import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'Records will appear once available.',
  action = null,
}) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EADCE2] bg-[#F5E9ED] text-[#5B1835] shadow-2xs dark:border-[#4E2336] dark:bg-[#2D1420] dark:text-[#DFB9C7]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[#29232A] dark:text-[#FFF9F7]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-[#81747C] dark:text-[#C9B7BF]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
