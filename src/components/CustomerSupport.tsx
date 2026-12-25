import { useState } from 'react';
import { decide } from '../engine/decide';
import type { CaseState } from '../engine/decide';
import { baseCase } from '../eval/run';

const foodImage = 'https://images.pexels.com/photos/9045147/pexels-photo-9045147.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
type CustomerScreen = 'issue' | 'evidence' | 'resolution' | 'review';
type IssueId = 'food_safety' | 'wrong_item' | 'missing_item' | 'damaged_packaging';

type IssueOption = { id: IssueId; label: string; tone?: 'warning' };
const issueOptions: IssueOption[] = [
  { id: 'food_safety', label: 'Food safety or health concern', tone: 'warning' },
  { id: 'wrong_item', label: 'Wrong item' },
  { id: 'missing_item', label: 'Missing item' },
  { id: 'damaged_packaging', label: 'Packaging issue' },
];

export function CustomerSupport() {
  const [screen, setScreen] = useState<CustomerScreen>('issue');
  const [selectedIssue, setSelectedIssue] = useState<IssueId>('wrong_item');
  const [evidenceAdded, setEvidenceAdded] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const chooseIssue = (issue: IssueId) => {
    setSelectedIssue(issue);
    if (issue === 'food_safety') {
      setScreen('review');
    }
  };

  const continueFromIssue = () => {
    if (selectedIssue === 'food_safety') {
      setScreen('review');
      return;
    }
    setScreen('evidence');
  };

  const addEvidence = () => {
    setEvidenceAdded(true);
    const state: CaseState = {
      ...baseCase,
      issue: selectedIssue,
      requiredEvidenceVerified: true,
      photoSignal: 'supports',
      aiStatus: 'valid',
    };
    decide(state, { safeguards: 'on' });
  };

  const continueFromEvidence = () => {
    addEvidence();
    setScreen('resolution');
  };

  const resetFlow = () => {
    setScreen('issue');
    setSelectedIssue('wrong_item');
    setEvidenceAdded(false);
    setConfirmed(false);
  };

  if (screen === 'review') {
    return <HumanReviewScreen selectedIssue={selectedIssue} onReset={resetFlow} />;
  }
  if (screen === 'evidence') {
    return (
      <EvidenceScreen
        evidenceAdded={evidenceAdded}
        onAddEvidence={addEvidence}
        onContinue={continueFromEvidence}
        onReview={() => setScreen('review')}
      />
    );
  }
  if (screen === 'resolution') {
    return (
      <ResolutionScreen
        confirmed={confirmed}
        onConfirm={() => setConfirmed(true)}
        onReview={() => setScreen('review')}
        onReset={resetFlow}
      />
    );
  }
  return (
    <IssueScreen
      selectedIssue={selectedIssue}
      onSelect={chooseIssue}
      onContinue={continueFromIssue}
      onReview={() => setScreen('review')}
    />
  );
}

type CustomerShellProps = { children: React.ReactNode; title: string; subtitle: string; onReview: () => void };
function CustomerShell({ children, title, subtitle, onReview }: CustomerShellProps) {
  return (
    <main className="customer-page">
      <div className="customer-progress" aria-label="Customer support progress">
        <span className="progress-dot progress-dot-active" />
        <span className="progress-line" />
        <span className="progress-dot" />
        <span className="progress-line" />
        <span className="progress-dot" />
      </div>
      <div className="customer-heading">
        <p className="eyebrow">Customer support</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {children}
      <button className="button button-secondary customer-person-button" type="button" onClick={onReview}>Talk to a person</button>
    </main>
  );
}

type IssueScreenProps = { selectedIssue: IssueId; onSelect: (issue: IssueId) => void; onContinue: () => void; onReview: () => void };
function IssueScreen({ selectedIssue, onSelect, onContinue, onReview }: IssueScreenProps) {
  return (
    <CustomerShell title="Report an issue" subtitle="Choose what went wrong with your order." onReview={onReview}>
      <article className="order-card">
        <img className="order-thumb" src={foodImage} alt="Veg Hakka Noodles" />
        <div>
          <h2>Veg Hakka Noodles <span className="order-price">· ₹250</span></h2>
          <p>Qty 1 · Order #ZP-839271</p>
          <p>Today, 8:14 PM IST</p>
        </div>
      </article>
      <section className="choice-section" aria-labelledby="problem-heading">
        <h2 id="problem-heading" className="section-heading">What happened?</h2>
        <div className="choice-list">
          {issueOptions.map((option) => (
            <button
              type="button"
              key={option.id}
              className={`choice-card ${option.tone === 'warning' ? 'choice-warning' : ''} ${selectedIssue === option.id ? 'choice-selected' : ''}`}
              onClick={() => onSelect(option.id)}
            >
              <span>{option.label}</span>
              {selectedIssue === option.id ? <span className="radio radio-selected" aria-label="Selected" /> : <span className="radio" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>
      <button className="button button-primary" type="button" onClick={onContinue}>Continue</button>
    </CustomerShell>
  );
}

type EvidenceScreenProps = { evidenceAdded: boolean; onAddEvidence: () => void; onContinue: () => void; onReview: () => void };
function EvidenceScreen({ evidenceAdded, onAddEvidence, onContinue, onReview }: EvidenceScreenProps) {
  return (
    <CustomerShell title="Share evidence" subtitle="Wrong item · Case ZP-1002" onReview={onReview}>
      <div className="instruction-card">Please share a clear photo of what you received instead of Veg Hakka Noodles.</div>
      <img className="evidence-photo" src={foodImage} alt="Photo of the received food" />
      <div className={`success-card ${evidenceAdded ? '' : 'success-card-muted'}`}>
        <h2>{evidenceAdded ? 'Evidence received' : 'Evidence ready to share'}</h2>
        <p>{evidenceAdded ? 'Your photo is saved to this case.' : 'Use the sample photo to continue this simulated case.'}</p>
      </div>
      <div className="clarification-card">
        <h2>Clarification 1 of 2</h2>
        <p>We may ask up to 2 questions. Can you include the label or bill in the photo?</p>
      </div>
      <button className="button button-primary" type="button" onClick={evidenceAdded ? onContinue : onAddEvidence}>{evidenceAdded ? 'Continue' : 'Add label or bill'}</button>
    </CustomerShell>
  );
}

type ResolutionScreenProps = { confirmed: boolean; onConfirm: () => void; onReview: () => void; onReset: () => void };
function ResolutionScreen({ confirmed, onConfirm, onReview, onReset }: ResolutionScreenProps) {
  return (
    <CustomerShell title={confirmed ? 'Your issue is resolved' : 'Your resolution'} subtitle="Case ZP-1002 · Case update" onReview={onReview}>
      <section className="resolution-card">
        <p className="card-kicker">Simulated refund</p>
        <p className="refund-amount">₹250</p>
        <p className="resolution-copy">The order record and available evidence support your wrong-item claim.</p>
        <p className="clause-copy">Policy clause 3.2 (demo)</p>
        <p className="muted-copy">Refund ETA: 2–3 days (simulated)</p>
      </section>
      {confirmed ? (
        <div className="confirmation-card"><strong>Thanks for confirming.</strong><span>This simulated case is marked customer-confirmed.</span><button className="text-button" type="button" onClick={onReset}>Start another demo case</button></div>
      ) : (
        <section className="resolution-question" aria-labelledby="resolved-heading">
          <h2 id="resolved-heading" className="section-heading">Was your problem solved?</h2>
          <button className="button button-primary" type="button" onClick={onConfirm}>Yes</button>
          <button className="button button-secondary" type="button" onClick={onReview}>No, talk to a person</button>
        </section>
      )}
    </CustomerShell>
  );
}

type HumanReviewScreenProps = { selectedIssue: IssueId; onReset: () => void };
function HumanReviewScreen({ selectedIssue, onReset }: HumanReviewScreenProps) {
  const isSafety = selectedIssue === 'food_safety';
  return (
    <CustomerShell title={isSafety ? 'Safety concern' : 'Human review'} subtitle={isSafety ? 'Priority request · Case ZP-1001' : 'Case ZP-1002'} onReview={() => undefined}>
      <section className="review-request-card">
        <h2>{isSafety ? 'Priority review requested' : 'Review requested'}</h2>
        <p>{isSafety ? 'Your concern will be sent to a specialist queue. Automated questions are skipped for safety concerns.' : "We couldn't confirm the item from the photo after 2 questions. The reviewer will see your photo and messages, so you won't need to repeat anything."}</p>
      </section>
      <section className="wait-card">
        <h2>{isSafety ? 'Specialist queue' : 'About 20 min (demo assumption)'}</h2>
        <p>{isSafety ? 'Queued · Availability is not guaranteed.' : 'Queued · Not connected yet.'}</p>
      </section>
      {isSafety && <div className="emergency-note">If you need urgent emergency help in India, call 112. This simulation cannot contact emergency services.</div>}
      <section className="timeline-card">
        <h2>Case timeline · Today (IST)</h2>
        <TimelineRow time="8:16 PM" label="Issue raised" />
        <TimelineRow time="8:19 PM" label="Evidence shared" />
        {!isSafety && <><TimelineRow time="8:21 PM" label="Clarification 1" /><TimelineRow time="8:26 PM" label="Clarification 2" /></>}
        <TimelineRow time={isSafety ? '8:16 PM' : '8:29 PM'} label="Escalated · Human review" danger />
      </section>
      <button className="button button-primary" type="button" onClick={() => undefined}>Notify me</button>
      <button className="button button-secondary" type="button" onClick={onReset}>Start another demo case</button>
    </CustomerShell>
  );
}

function TimelineRow({ time, label, danger = false }: { time: string; label: string; danger?: boolean }) {
  return <div className="timeline-row"><span className={`timeline-dot ${danger ? 'timeline-dot-danger' : ''}`} /><span className="timeline-time">{time}</span><span>{label}</span></div>;
}
