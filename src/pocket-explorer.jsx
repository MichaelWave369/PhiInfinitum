import React, { useMemo, useRef, useState } from 'react';
import { Rational } from './first-machine/contracts.js';
import { decomposePocketSquare, inspectPocketSquare, transferPocketSibling, transferPocketLeaves } from './first-machine/pockets.js';

const depth = 3;
const cellCount = 9 ** depth;
const fixtures = {
  impulse: { label: 'Corner impulse', value: i => new Rational(i === cellCount - 1 ? cellCount : 0) },
  ramp: { label: 'Signed rational ramp', value: i => new Rational(i - 364, 7) }
};

function PocketClutch({ address, packet, onTransfer }) {
  const from = address.at(-1);
  const [to, setTo] = useState(from === 0 ? 1 : from - 1);
  const [mode, setMode] = useState('sibling');
  const [target, setTarget] = useState(address.every(digit => digit === 0) ? '8/8/8' : '0/0/0');
  const [amount, setAmount] = useState('1/3');
  const [error, setError] = useState('');
  const submit = event => {
    event.preventDefault();
    setError('');
    const match = /^([0-9]{1,9})(?:\/([0-9]{1,9}))?$/.exec(amount.trim());
    if (!match) {
      setError('Enter a positive integer or fraction, such as 1/3 (up to nine digits per part).');
      return;
    }
    try {
      const quantity = new Rational(match[1], match[2] ?? '1');
      if (mode === 'address') {
        const digits = target.trim().split('/').map(digit => digit.trim());
        if (digits.length !== depth || !digits.every(digit => /^[0-8]$/.test(digit))) {
          setError('Enter three pocket digits from 0 to 8, separated by slashes.');
          return;
        }
        onTransfer(transferPocketLeaves(packet, address, digits.map(Number), quantity));
      } else {
        onTransfer(transferPocketSibling(packet, address.slice(0, -1), from, to, quantity));
      }
    } catch (error) {
      setError(error.message);
    }
  };
  return <form className="exact-clutch" onSubmit={submit} aria-label="Exact pocket clutch">
    <h3>Exact pocket clutch</h3>
    <p>Subtract an amount from this cell and add it to another leaf. Signed values may go below zero.</p>
    <div className="exact-clutch-controls">
      <label>Transfer mode<select value={mode} onChange={e => { setMode(e.target.value); setError(''); }}>
        <option value="sibling">Sibling cell</option>
        <option value="address">Any leaf by address</option>
      </select></label>
      {mode === 'address' ? <label>Target leaf address<input type="text" value={target}
        maxLength={13} onChange={e => setTarget(e.target.value)} /></label> : <label>Target sibling<select value={to} onChange={e => setTo(Number(e.target.value))}>
        {Array.from({ length: 9 }, (_, digit) => digit).filter(digit => digit !== from)
          .map(digit => <option key={digit} value={digit}>Child {digit}</option>)}
      </select></label>}
      <label>Exact transfer amount<input type="text" maxLength={19} value={amount}
        onChange={e => setAmount(e.target.value)} /></label>
      <button type="submit">Apply exact transfer</button>
    </div>
    {error && <p role="alert">{error}</p>}
  </form>;
}

function TransferReceipt({ receipt, open }) {
  const change = (label, cell) =>
    <p>{label} {cell.address.join(' / ')}: {cell.before} → {cell.after}</p>;
  return <div className="exact-clutch-receipt" role="status">
    <h3>Last exact transfer</h3>
    {change('Source', receipt.source)}
    {change('Target', receipt.target)}
    {receipt.changedRecords ? <>
      <p>Shared pocket ({receipt.sharedAddress.join(' / ') || 'Root'}) mean unchanged: {receipt.sharedMeanAfter}</p>
      <p>Root mean unchanged: {receipt.rootMeanAfter} · {receipt.changedRecords.length} of {receipt.internalRecords} residual records changed</p>
      <p>Changed record indices: {receipt.changedRecords.join(', ')}</p>
    </> : <>
      <p>Parent mean unchanged: {receipt.parentMeanAfter} · Root mean unchanged: {receipt.rootMeanAfter}</p>
      <p>One residual record changed · {receipt.storedResidualsChanged} stored coefficients updated</p>
    </>}
    <div><button type="button" onClick={() => open(receipt.target.address)}>Open transfer target</button></div>
  </div>;
}

export function ExactPocketExplorer() {
  const [fixture, setFixture] = useState('impulse');
  const [address, setAddress] = useState([]);
  const [edit, setEdit] = useState(null);
  const destination = useRef(null);
  const original = useMemo(() => decomposePocketSquare(
    Array.from({ length: cellCount }, (_, i) => fixtures[fixture].value(i)), depth), [fixture]);
  const packet = edit?.packet ?? original;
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
      <label>Exact grid fixture<select value={fixture} onChange={e => { setFixture(e.target.value); setAddress([]); setEdit(null); }}>
        {Object.entries(fixtures).map(([key, data]) => <option key={key} value={key}>{data.label}</option>)}
      </select></label>
    </header>
    <nav className="exact-pocket-nav" aria-label="Exact pocket path">
      <button type="button" disabled={!address.length}
        onClick={() => open(address.slice(0, -1))}>Up one pocket</button>
      <button type="button" disabled={!address.length} onClick={() => open([])}>Back to exact root</button>
      {edit && <button type="button" onClick={() => { setEdit(null); destination.current?.focus(); }}>
        Reset exact fixture edits
      </button>}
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
    {!view.children && <PocketClutch key={fixture + ':' + address.join('.')} address={address}
      packet={packet} onTransfer={setEdit} />}
    {edit && <TransferReceipt receipt={edit.receipt} open={open} />}
  </section>;
}
