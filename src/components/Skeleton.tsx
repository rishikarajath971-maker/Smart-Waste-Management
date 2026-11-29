export function SkeletonBox({ height = '120px', width = '100%' }: { height?: string; width?: string }) {
  return <div className="skeleton" style={{ height, width }} />;
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="skeleton" style={{ height: '18px', width: '45%' }} />
          <div className="skeleton" style={{ height: '14px', width: '80%' }} />
        </div>
      ))}
    </div>
  );
}