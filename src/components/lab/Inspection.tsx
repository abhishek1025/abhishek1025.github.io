import { useState } from 'react';

const stages = ['Findings', 'Review', 'Repairs', 'Follow-up', 'Approval'];
const actions = ['Submit findings', 'Confirm evidence', 'Record repair', 'Verify repair', 'Approve'];
const results = [
  'Inspection 014 · A damaged light needs repair.',
  'Findings saved. Review the photo evidence.',
  'Evidence confirmed. Maintenance can now repair the light.',
  'Repair logged. A reviewer must verify the work.',
  'Repair verified. Ready for approval.',
  'Inspection 014 approved. One record, five completed stages.',
];

export default function Inspection() {
  const [stage, setStage] = useState(0);
  const [status, setStatus] = useState<'ready' | 'failed' | 'retried'>('ready');
  const complete = stage === stages.length;
  const failed = status === 'failed';
  return (
    <>
      <div className="bench-top">
        <h3>Follow an inspection</h3>
        <button
          data-reset
          onClick={() => {
            setStage(0);
            setStatus('ready');
          }}
        >
          Reset
        </button>
      </div>
      <p>
        Move a sample inspection through each stage. Interrupt a save to see how a retry protects the
        record.
      </p>
      <ol className="pipeline">
        {stages.map((name, i) => (
          <li
            key={name}
            className={i < stage ? 'done' : ''}
            aria-current={i === stage ? 'step' : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <div className="tools">
        <button
          className="primary"
          id="advance"
          disabled={complete}
          onClick={() => {
            setStage(stage + 1);
            setStatus(failed ? 'retried' : 'ready');
          }}
        >
          {failed ? 'Retry save' : (actions[stage] ?? 'Approved ✓')}
        </button>
        <button id="drop" disabled={complete || failed} onClick={() => setStatus('failed')}>
          Interrupt save
        </button>
      </div>
      <p role="status">
        {failed
          ? 'Save failed before commit. The record and stage are unchanged. Retry the same action.'
          : (status === 'retried' ? 'Retry saved once. ' : '') + results[stage]}
      </p>
    </>
  );
}
