const STEPS = ['Profile', 'Subjects', 'Schedule'];

export default function StepsIndicator({ current }) {
  return (
    <div className="steps-wrap">
      {STEPS.map((label, i) => {
        const num = i + 1;
        const state = num < current ? 'done' : num === current ? 'active' : '';
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
            <div className={`step-item ${state}`}>
              <div className="step-circle">{state === 'done' ? '✓' : num}</div>
              <div className="step-label">{label}</div>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`step-connector ${num < current ? 'done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
