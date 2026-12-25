import { useMemo, useState } from 'react';
import { decide } from '../engine/decide';
import type { CaseState } from '../engine/decide';
import { baseCase } from '../eval/run';

const foodImage = 'https://images.pexels.com/photos/9045147/pexels-photo-9045147.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

type QueueCase = {
  id: string;
  issue: string;
  tag: string;
  wait: number;
  tier: 'urgent' | 'human' | 'reopened' | 'limit';
  tone: 'amber' | 'neutral' | 'red';
  order?: string;
};

const queueCases: QueueCase[] = [
  { id: 'ZP-1001', issue: 'Safety concern', tag: 'Safety · Urgent', wait: 42, tier: 'urgent', tone: 'amber', order: 'ZP-839270' },
  { id: 'ZP-1003', issue: 'Missing item', tag: 'Human request', wait: 27, tier: 'human', tone: 'neutral', order: 'ZP-839272' },
  { id: 'ZP-1005', issue: 'Packaging issue', tag: 'Reopened', wait: 12, tier: 'reopened', tone: 'neutral', order: 'ZP-839274' },
  { id: 'ZP-1004', issue: 'Packaging issue', tag: 'Limit reached', wait: 55, tier: 'limit', tone: 'neutral', order: 'ZP-839273' },
  { id: 'ZP-1002', issue: 'Wrong item', tag: 'Limit reached', wait: 18, tier: 'limit', tone: 'red', order: 'ZP-839271' },
];

type ReviewerDecision = 'approve' | 'evidence' | 'deny' | null;

export function ReviewerConsole() {
  const [selectedId, setSelectedId] = useState('ZP-1002');
  const [decision, setDecision] = useState<ReviewerDecision>(null);
  const [rationale, setRationale] = useState('');
  const [recorded, setRecorded] = useState(false);
  const selectedCase = useMemo(() => queueCases.find((item) => item.id === selectedId) ?? queueCases[4], [selectedId]);

  const selectCase = (id: string) => {
    setSelectedId(id);
    setDecision(null);
    setRationale('');
    setRecorded(false);
  };

  const canRecord = decision !== null && rationale.trim().length > 0 && rationale.trim().length <= 300;
  const recordDecision = () => {
    if (canRecord) setRecorded(true);
  };

  return (
    <main className="reviewer-page">
      <div className="reviewer-intro">
        <div>
          <p className="eyebrow">Human operations</p>
          <h1>Reviewer console</h1>
        </div>
        <div className="demo-clock"><span className="live-dot" /> Demo clock · 8:47 PM IST</div>
      </div>
      <div className="console-layout">
        <aside className="queue-panel">
          <div className="queue-heading"><div><h2>Review queue</h2><p>Priority, then waiting time</p></div><span className="queue-count">5</span></div>
          <div className="queue-list">
            {queueCases.map((item) => (
              <button className={`queue-item ${selectedId === item.id ? 'queue-item-selected' : ''}`} type="button" key={item.id} onClick={() => selectCase(item.id)}>
                <div className="queue-item-title"><strong>{item.id} · {item.issue}</strong><span>Waiting {item.wait} min</span></div>
                <span className={`queue-tag queue-tag-${item.tone}`}>{item.tag}</span>
              </button>
            ))}
          </div>
        </aside>
        <section className="case-panel">
          <div className="case-panel-heading">
            <div><p className="eyebrow">Case detail</p><h2>{selectedCase.id} · {selectedCase.issue}</h2><p>Order #{selectedCase.order} · Queue entry 8:29 PM IST</p></div>
            <span className="waiting-badge">Waiting {selectedCase.wait} min · 8:47 PM</span>
          </div>
          <div className="detail-grid">
            <OrderSummary selectedCase={selectedCase} />
            <AdvisorySummary selectedCase={selectedCase} />
          </div>
          <DecisionCard decision={decision} rationale={rationale} onDecision={setDecision} onRationale={setRationale} canRecord={canRecord} recorded={recorded} onRecord={recordDecision} />
        </section>
      </div>
    </main>
  );
}

function OrderSummary({ selectedCase }: { selectedCase: QueueCase }) {
  const state: CaseState = { ...baseCase, issue: selectedCase.id === 'ZP-1003' ? 'missing_item' : selectedCase.id === 'ZP-1005' || selectedCase.id === 'ZP-1004' ? 'damaged_packaging' : selectedCase.id === 'ZP-1001' ? 'food_safety' : 'wrong_item' };
  const decision = decide(state, { safeguards: 'on' });
  return (
    <article className="detail-card order-summary-card">
      <h3>Order summary</h3>
      <div className="order-summary-row"><img src={foodImage} alt="Veg Hakka Noodles" /><div><strong>{selectedCase.id === 'ZP-1002' ? 'Veg Hakka Noodles' : selectedCase.issue} · ₹250 · Qty 1</strong><span>Placed today, 8:14 PM IST</span></div></div>
      <div className="received-evidence"><img src={foodImage} alt="Received food evidence" /><div><strong>Received photo</strong><span className="advisory-chip">Unclear (advisory)</span><strong>Clarifications 2/2</strong><span>Label or bill not visible.</span></div></div>
      <p className="rule-note">Routing outcome: {decision.action === 'auto_resolve' ? 'Eligible resolution' : 'Human review'} · demo rule set v1.1</p>
    </article>
  );
}

function AdvisorySummary({ selectedCase }: { selectedCase: QueueCase }) {
  return (
    <article className="detail-card advisory-card">
      <h3>AI case summary <span>(advisory)</span></h3>
      <p>Verify against the evidence. Customer reports receiving a different dish instead of Veg Hakka Noodles; two questions did not confirm the item.</p>
      <h3>Suggested action <span>(advisory)</span></h3>
      <p>Review available evidence and request additional context only if needed.</p>
      <h3>Event history · Today (IST)</h3>
      <div className="event-history"><span>8:16 PM</span><span>Issue raised</span><span>8:19 PM</span><span>Evidence shared</span><span>8:21 PM</span><span>Clarification 1</span><span>8:26 PM</span><span>Clarification 2</span><span>8:29 PM</span><span>{selectedCase.id === 'ZP-1002' ? 'Escalated · 2 unsuccessful clarifications' : 'Queued for review'}</span></div>
    </article>
  );
}

type DecisionCardProps = { decision: ReviewerDecision; rationale: string; onDecision: (decision: ReviewerDecision) => void; onRationale: (value: string) => void; canRecord: boolean; recorded: boolean; onRecord: () => void };
function DecisionCard({ decision, rationale, onDecision, onRationale, canRecord, recorded, onRecord }: DecisionCardProps) {
  return (
    <article className="decision-card">
      <div className="decision-heading"><div><h3>Reviewer decision</h3><p>Select one action and explain the evidence behind it.</p></div>{recorded && <span className="recorded-chip">Decision recorded</span>}</div>
      <div className="decision-options">
        <DecisionOption active={decision === 'approve'} label="Approve simulated refund" onClick={() => onDecision('approve')} />
        <DecisionOption active={decision === 'evidence'} label="Request more evidence" onClick={() => onDecision('evidence')} />
        <DecisionOption active={decision === 'deny'} label="Deny with reason" onClick={() => onDecision('deny')} />
      </div>
      <div className="rationale-label"><label htmlFor="rationale">Rationale (required)</label><span>{rationale.length}/300</span></div>
      <textarea id="rationale" value={rationale} maxLength={300} onChange={(event) => onRationale(event.target.value)} placeholder="Explain your decision using the available evidence." />
      <button className="button button-primary decision-submit" type="button" disabled={!canRecord || recorded} onClick={onRecord}>{recorded ? 'Recorded' : 'Record decision'}</button>
    </article>
  );
}

function DecisionOption({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return <button className={`decision-option ${active ? 'decision-option-active' : ''}`} type="button" onClick={onClick}><span className={`radio ${active ? 'radio-selected' : ''}`} />{label}</button>;
}
