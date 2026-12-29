import React, { useState } from 'react';

export default function DriftExample() {
  const [fixed, setFixed] = useState(false);
  return (
    <section className="trace" aria-label="Illustrative drift check">
      <div className="trace-head">
        Example decision
        <div role="group" aria-label="Code revision">
          <button aria-pressed={!fixed} onClick={() => setFixed(false)}>
            Before
          </button>
          <button aria-pressed={fixed} onClick={() => setFixed(true)}>
            After
          </button>
        </div>
      </div>
      <div className="trace-flow" aria-live="polite">
        <div>
          <small>Decision</small>
          <strong>Route writes through the repository</strong>
        </div>
        <div>
          <small>src/orders.ts · line 42</small>
          <samp>{fixed ? 'orders.save(order)' : 'db.insert(order)'}</samp>
        </div>
        <div className={fixed ? 'aligned' : 'conflict'}>
          <small>{fixed ? 'Aligned' : 'Drift detected'}</small>
          {fixed
            ? 'The handler delegates the write to the orders repository.'
            : 'The handler writes directly to the database.'}
        </div>
      </div>
    </section>
  );
}
