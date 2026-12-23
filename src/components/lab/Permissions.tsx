import { useState } from 'react';
const roles = ['Viewer', 'Editor', 'Admin'];
const actions = ['GET', 'POST', 'PUT', 'DELETE'];
const defaults = roles.map((_, i) => actions.map((_, j) => j < [1, 3, 4][i]));
export default function Permissions() {
  const [role, setRole] = useState(0);
  const [grants, setGrants] = useState(defaults);
  function toggle(action: number) {
    setGrants(
      grants.map((row, i) =>
        i === role ? row.map((grant, j) => (j === action ? !grant : grant)) : row,
      ),
    );
  }
  return (
    <>
      <div className="bench-top">
        <h3>Who can change a record?</h3>
        <button
          data-reset
          onClick={() => {
            setRole(0);
            setGrants(defaults);
          }}
        >
          Reset
        </button>
      </div>
      <p>Switch between example roles, then change a single grant to see how the API would respond.</p>
      <div className="tools" id="roles">
        {roles.map((name, i) => (
          <button key={name} aria-pressed={role === i} onClick={() => setRole(i)}>
            {name}
          </button>
        ))}
      </div>
      <div id="grants">
        {actions.map((method, i) => (
          <label key={method}>
            <input type="checkbox" checked={grants[role][i]} onChange={() => toggle(i)} />
            <svg
              viewBox="0 0 32 40"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M1 36H31M4 36V15a12 12 0 0 1 24 0V36M4 15H28M16 15V3M8 6l8 9 8-9" />
              {grants[role][i] ? (
                <path d="M5 16l14 4v19L5 36ZM15 27v3" fill="var(--wash)" />
              ) : (
                <path d="M12 25h8v7h-8zM13 25v-2a3 3 0 0 1 6 0v2" />
              )}
            </svg>
            {method} /api/Taxes<output>{grants[role][i] ? '200 OK' : '403 Forbidden'}</output>
          </label>
        ))}
      </div>
      <small>
        Illustrative permissions only. The real API checks each authenticated request on the server.
      </small>
    </>
  );
}
