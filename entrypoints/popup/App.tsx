import { Download, type IconNode, Pencil, Plus, ShieldEllipsis, Trash2, Upload } from 'lucide';
import { createElement, useEffect, useRef, useState } from 'react';

import { enabledStorage, rulesStorage } from '../../utils/storage';
import type { MaskingRule } from '../../utils/types';
import './App.css';

// ─── Helpers ──────────────────────────────────────────────────────

function nanoid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

type RuleFormData = Pick<MaskingRule, 'label' | 'pattern' | 'type' | 'replacement'>;

function emptyForm(): RuleFormData {
  return { label: '', pattern: '', type: 'regex', replacement: '' };
}

function validateForm(form: RuleFormData): string {
  if (!form.pattern.trim()) return 'Pattern is required';
  if (!form.replacement.trim()) return 'Replacement text is required';
  if (form.type === 'regex') {
    try {
      new RegExp(form.pattern);
    } catch {
      return 'Invalid regular expression';
    }
  }
  return '';
}

// ─── Import/export helpers ────────────────────────────────────────

function isValidRuleSet(data: unknown): data is MaskingRule[] {
  if (!Array.isArray(data)) {
    return false;
  }

  return data.every(
    (item) =>
      item !== null &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.label === 'string' &&
      typeof item.pattern === 'string' &&
      typeof item.replacement === 'string' &&
      (item.type === 'regex' || item.type === 'literal') &&
      typeof item.enabled === 'boolean',
  );
}

// ─── Icon wrapper ─────────────────────────────────────────────────

function Icon({
  icon,
  size = 24,
  strokeWidth = 2,
  className,
}: {
  icon: IconNode;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <title>svg</title>
      {icon.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

// ─── TypeToggle ───────────────────────────────────────────────────

function TypeToggle({
  value,
  onChange,
}: {
  value: 'regex' | 'literal';
  onChange: (v: 'regex' | 'literal') => void;
}) {
  return (
    <div className="type-toggle">
      <button
        type="button"
        className={`type-btn ${value === 'regex' ? 'type-btn--active' : ''}`}
        onClick={() => onChange('regex')}
      >
        Regex
      </button>
      <button
        type="button"
        className={`type-btn ${value === 'literal' ? 'type-btn--active' : ''}`}
        onClick={() => onChange('literal')}
      >
        Literal
      </button>
    </div>
  );
}

// ─── RuleForm (shared by Add + Edit) ─────────────────────────────

function RuleForm({
  initial,
  onSave,
  onCancel,
  submitLabel,
}: {
  initial: RuleFormData;
  onSave: (data: RuleFormData) => void;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [form, setForm] = useState<RuleFormData>(initial);
  const [error, setError] = useState('');

  const patch = (p: Partial<RuleFormData>) => setForm((f) => ({ ...f, ...p }));

  const handleSave = () => {
    const err = validateForm(form);
    if (err) {
      setError(err);
      return;
    }
    onSave({ ...form, label: form.label.trim() || form.pattern.trim() });
  };

  return (
    <div className="rule-form">
      <div className="form-row">
        <label htmlFor="rule" className="form-label">
          Label <span className="optional">(optional)</span>
        </label>
        <input
          className="form-input"
          id="rule"
          value={form.label}
          onChange={(e) => patch({ label: e.target.value })}
          placeholder="e.g. Work Email"
        />
      </div>

      <div className="form-row">
        <label htmlFor="pattern-type" className="form-label">Pattern type</label>
        <TypeToggle value={form.type} onChange={(type) => patch({ type })} />
      </div>

      <div className="form-row">
        <label htmlFor="pattern" className="form-label">Pattern</label>
        <input
          className="form-input form-input--mono"
          value={form.pattern}
          onChange={(e) => patch({ pattern: e.target.value })}
          placeholder={
            form.type === 'regex' ? '[a-z]+@[a-z]+\\.com' : 'john@example.com'
          }
        />
      </div>

      <div className="form-row">
        <label htmlFor="replacement" className="form-label">Replace with</label>
        <input
          className="form-input"
          id="replacement"
          value={form.replacement}
          onChange={(e) => patch({ replacement: e.target.value })}
          placeholder="[EMAIL ADDRESS]"
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="reset" className="btn btn--secondary btn--sm" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary btn--sm" onClick={handleSave}>
          {submitLabel}
        </button>
      </div>
    </div>
  );
}

// ─── RuleCard ─────────────────────────────────────────────────────

function RuleCard({
  rule,
  isEditing,
  onToggle,
  onDelete,
  onEdit,
  onSave,
  onCancelEdit,
}: {
  rule: MaskingRule;
  isEditing: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onSave: (data: RuleFormData) => void;
  onCancelEdit: () => void;
}) {
  if (isEditing) {
    return (
      <li className="rule-card rule-card--editing">
        <p className="edit-title">Edit Rule</p>
        <RuleForm
          initial={{
            label: rule.label,
            pattern: rule.pattern,
            type: rule.type,
            replacement: rule.replacement,
          }}
          onSave={onSave}
          onCancel={onCancelEdit}
          submitLabel="Save Changes"
        />
      </li>
    );
  }

  return (
    <li className={`rule-card ${!rule.enabled ? 'rule-card--disabled' : ''}`}>
      <div className="rule-card-header">
        <button
          type="button"
          className={`toggle toggle--sm ${rule.enabled ? 'toggle--on' : 'toggle--off'}`}
          onClick={onToggle}
          title={rule.enabled ? 'Disable this rule' : 'Enable this rule'}
        >
          <span className="toggle-thumb" />
        </button>
        <div className="rule-meta">
          <span className="rule-label">{rule.label}</span>
          <span className={`badge badge--${rule.type}`}>{rule.type}</span>
        </div>
        <div className="rule-btns">
          <button type="button" className="icon-btn" onClick={onEdit} title="Edit rule">
            <Icon icon={Pencil} size={13} />
          </button>
          <button type="button" className="icon-btn icon-btn--danger" onClick={onDelete} title="Delete rule">
            <Icon icon={Trash2} size={13} />
          </button>
        </div>
      </div>

      <div className="rule-preview">
        <code className="rule-pattern" title={rule.pattern}>
          {rule.pattern}
        </code>
        <span className="rule-arrow">→</span>
        <code className="rule-replacement">{rule.replacement}</code>
      </div>
    </li>
  );
}

// ─── App ──────────────────────────────────────────────────────────

export default function App() {
  const [enabled, setEnabled] = useState(true);
  const [rules, setRules] = useState<MaskingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [ioStatus, setIoStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([enabledStorage.getValue(), rulesStorage.getValue()]).then(
      ([isEnabled, savedRules]) => {
        setEnabled(isEnabled);
        setRules(savedRules);
        setLoading(false);
      },
    );
    const u1 = enabledStorage.watch(setEnabled);
    const u2 = rulesStorage.watch(setRules);
    return () => {
      u1();
      u2();
    };
  }, []);

  async function persistRules(updated: MaskingRule[]) {
    setRules(updated);
    await rulesStorage.setValue(updated);
  }

  async function toggleEnabled() {
    const next = !enabled;
    setEnabled(next);
    await enabledStorage.setValue(next);
  }

  const handleToggleRule = (id: string) =>
    persistRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));

  const handleDeleteRule = (id: string) =>
    persistRules(rules.filter((r) => r.id !== id));

  const handleEditRule = (id: string, data: RuleFormData) => {
    persistRules(rules.map((r) => (r.id === id ? { ...r, ...data } : r)));
    setEditingId(null);
  };

  const handleAddRule = (data: RuleFormData) => {
    persistRules([...rules, { id: nanoid(), ...data, enabled: true }]);
    setShowAdd(false);
  };

  // Auto-dismiss io status after 2.5 s
  useEffect(() => {
    if (!ioStatus) {
      return;
    }

    const t = setTimeout(() => setIoStatus(null), 2500);

    return () => clearTimeout(t);
  }, [ioStatus]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(rules)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'privisibility-rules.json';
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = (ev) => {
      try {
        const data: unknown = JSON.parse(ev.target?.result as string);

        if (!isValidRuleSet(data)) {
          setIoStatus({ ok: false, msg: 'Invalid rule format' });

          return;
        }

        persistRules(data);
        setIoStatus({ ok: true, msg: `Imported ${data.length} rule${data.length !== 1 ? 's' : ''}` });
      } catch {
        setIoStatus({ ok: false, msg: 'Could not parse JSON' });
      }

      e.target.value = '';
    };

    reader.readAsText(file);
  };

  const activeCount = rules.filter((r) => r.enabled).length;

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading…</div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <span className="brand-icon">
            <Icon icon={ShieldEllipsis} size={18} strokeWidth={1.75} />
          </span>
          <span className="brand-name">Privisibility</span>
        </div>
        <button
          type="button"
          className={`toggle ${enabled ? 'toggle--on' : 'toggle--off'}`}
          onClick={toggleEnabled}
          title={enabled ? 'Click to disable extension' : 'Click to enable extension'}
        >
          <span className="toggle-thumb" />
        </button>
      </header>

      {/* Status bar */}
      <div className={`status-bar ${enabled ? 'status-bar--on' : 'status-bar--off'}`}>
        <span className="status-dot" />
        <span>
          {enabled
            ? `${activeCount} rule${activeCount !== 1 ? 's' : ''} active`
            : 'Extension disabled — no masking applied'}
        </span>
      </div>

      {/* Rules */}
      <div className="rules-section">
        <div className="section-head">
          <span className="section-title">Masking Rules</span>
          {!showAdd && !editingId && (
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => setShowAdd(true)}
            >
              <Icon icon={Plus} size={13} strokeWidth={2.5} /> Add Rule
            </button>
          )}
        </div>

        <div className="rules-content">
          {showAdd && (
            <div className="add-rule-wrap">
              <p className="add-rule-title">New Masking Rule</p>
              <RuleForm
                initial={emptyForm()}
                onSave={handleAddRule}
                onCancel={() => setShowAdd(false)}
                submitLabel="Add Rule"
              />
            </div>
          )}

          {rules.length === 0 && !showAdd ? (
            <div className="empty-state">
              <p>No masking rules yet.</p>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => setShowAdd(true)}
              >
                Add your first rule
              </button>
            </div>
          ) : (
            <ul className="rules-list">
              {rules.map((rule) => (
                <RuleCard
                  key={rule.id}
                  rule={rule}
                  isEditing={editingId === rule.id}
                  onToggle={() => handleToggleRule(rule.id)}
                  onDelete={() => handleDeleteRule(rule.id)}
                  onEdit={() => {
                    setEditingId(rule.id);
                    setShowAdd(false);
                  }}
                  onSave={(data) => handleEditRule(rule.id, data)}
                  onCancelEdit={() => setEditingId(null)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>

      <footer className="footer">
        <div className="footer-io">
          <button type="button" className="footer-btn" onClick={handleExport} title="Export rules as JSON">
            <Icon icon={Download} size={12} strokeWidth={2.25} /> Export
          </button>
          <button type="button" className="footer-btn" onClick={() => importRef.current?.click()} title="Import rules from JSON">
            <Icon icon={Upload} size={12} strokeWidth={2.25} /> Import
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
        </div>
        {ioStatus ? (
          <span className={`footer-status ${ioStatus.ok ? 'footer-status--ok' : 'footer-status--err'}`}>
            {ioStatus.msg}
          </span>
        ) : (
          <span className="footer-note">Changes apply to newly loaded pages</span>
        )}
      </footer>
    </div>
  );
}
