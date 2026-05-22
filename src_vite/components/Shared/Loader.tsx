

interface LoaderProps {
  message?: string;
}

export function Loader({ message = 'Tuning into your frequencies...' }: LoaderProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '2rem',
      width: '100%'
    }}>
      {/* Animated Soundwave Visualizer Loader */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '6px',
        height: '60px'
      }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="skeleton"
            style={{
              width: '6px',
              borderRadius: '999px',
              animation: 'wave 1.2s ease-in-out infinite',
              animationDelay: `${i * 0.15}s`,
              background: 'var(--accent-purple)',
              boxShadow: 'var(--glow-purple)',
              height: '40px'
            }}
          />
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <h3 style={{
          fontFamily: 'var(--font-outfit)',
          fontSize: '1.25rem',
          fontWeight: 600,
          marginBottom: '0.5rem',
          background: 'linear-gradient(135deg, #ffffff 40%, var(--accent-purple) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          {message}
        </h3>
        <p style={{
          fontSize: '0.85rem',
          color: 'var(--text-muted)'
        }}>
          Calculating music metrics, features, & listener archetypes
        </p>
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', animation: 'fadeIn 0.5s ease' }}>
      <div className="glass-card skeleton" style={{ height: '180px', width: '100%' }} />
      <div className="grid-3">
        <div className="glass-card skeleton" style={{ height: '140px' }} />
        <div className="glass-card skeleton" style={{ height: '140px' }} />
        <div className="glass-card skeleton" style={{ height: '140px' }} />
      </div>
      <div className="grid-2">
        <div className="glass-card skeleton" style={{ height: '350px' }} />
        <div className="glass-card skeleton" style={{ height: '350px' }} />
      </div>
    </div>
  );
}
