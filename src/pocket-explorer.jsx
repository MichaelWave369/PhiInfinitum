import React, { useMemo, useRef, useState } from 'react';
import { Rational } from './first-machine/contracts.js';
import { decomposePocketSquare, inspectPocketSquare } from './first-machine/pockets.js';

const depth = 3;
const cellCount = 9 ** depth;
const fixtures = {
  impulse: { label: 'Corner impulse', value: i => new Rational(i === cellCount - 1 ? cellCount : 0) },
  ramp: { label: 'Signed rational ramp', value: i => new Rational(i - 364, 7) }
};

export function ExactPocketExplorer() {
  const [fixture, setFixture] = useState('impulse');
  const [address, setAddress] = useState([]);
  const destination = useRef(null);
  const packet = useMemo(() => decomposePocketSquare(
    Array.from({ length: cellCount }, (_, i) => fixtures[fixture].value(i)), depth), [fixture]);
  const view = useMemo(() => inspectPocketSquare(packet, address, { expand: true }), [packet, address]);
  const open = path => {
    setAddress(path);
    destination.current?.focus();
  };

  return <section id="exact-pocket-explorer" className="panel exact-explorer" aria-labelledby="exact-pocket-title">
    <header className="exact-explorer-heading">
      <div>
        <div className="eyebrow accent">FIRST MACHINE · EXACT RATIONAL REFERENCE</div>
        <h2 id="exact-pocket-title">Exact Pocket Explorer</h2>
        <p>Open a 3×3 split and follow one pocket down to the original cell. This fixture is separate from the live formation above.</p>
      </div>
      <label>Exact grid fixture<select value={fixture} onChange={e => { setFixture(e.target.value); setAddress([]); }}>
        {Object.entries(fixtures).map(([key, data]) => <option key={key} value={key}>{data.label}</option>)}
      </select></label>
    </header>
    <nav className="exact-pocket-nav" aria-label="Exact pocket path">
      <button type="button" disabled={!address.length}
        onClick={() => open(address.slice(0, -1))}>Up one pocket</button>
      <button type="button" disabled={!address.length} onClick={() => open([])}>Back to exact root</button>
    </nav>
    <div aria-live="polite" aria-atomic="true">
      <h3 ref={destination} tabIndex={-1}>Exact pocket: {address.length ? address.join(' / ') : 'Root'}</h3>
      <p>Row {view.row}, column {view.column} (zero-based) · {view.size}×{view.size}</p>
      <p>{view.children ? 'Exact mean' : 'Exact cell'}: <strong>{String(view.common)}</strong></p>
      <p className="hint">Residual records read: {view.receipt.recordsRead} of {view.receipt.internalRecords}.
        {' '}Only visited records are checked.</p>
    </div>
    {view.children && <div className="exact-pocket-grid" aria-label="Nine child pockets">
      {view.children.map(child => <button type="button" key={child.digit}
        onClick={() => open([...address, child.digit])}>
        <span>Open child {child.digit}</span><strong>{String(child.common)}</strong>
      </button>)}
    </div>}
  </section>;
}
