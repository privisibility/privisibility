import { Download, type IconNode, Pencil, Plus, Trash2, Upload } from 'lucide';
import { createElement, useEffect, useRef, useState } from 'react';

import logoUrl from '@/assets/logo.svg?url';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

import { enabledStorage, rulesStorage } from '../../utils/storage';
import type { MaskingRule } from '../../utils/types';

function nanoid() {
  // biome-ignore lint/style/noMagicNumbers: random id from number of milliseconds to base36 string + random fraction to base36 string
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

type RuleFormData = Pick<MaskingRule, 'label' | 'pattern' | 'type' | 'replacement'>;

function emptyForm(): RuleFormData {
  return { label: '', pattern: '', type: 'regex', replacement: '' };
}

function validateForm(form: RuleFormData): string {
  if (!form.pattern.trim()) {
    return 'Pattern is required';
  }

  if (!form.replacement.trim()) {
    return 'Replacement text is required';
  }

  if (form.type === 'regex') {
    try {
      new RegExp(form.pattern);
    } catch {
      return 'Invalid regular expression';
    }
  }

  return '';
}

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
      typeof item.enabled === 'boolean'
  );
}

function Icon({
  icon,
  size = 24,
  strokeWidth = 2,
  className
}: {
  icon: IconNode;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      viewBox="0 0 24 24"
      width={size}
    >
      <title>svg</title>
      {icon.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

function TypeToggle({ value, onChange }: { value: 'regex' | 'literal'; onChange: (v: 'regex' | 'literal') => void }) {
  return (
    <div className="inline-flex overflow-hidden rounded-[5px] border border-slate-200">
      <Button
        className={cn(
          'h-7 rounded-none border-0 border-slate-200 border-r px-3.5 py-1 font-[inherit] font-semibold text-[11.5px] transition-colors duration-150 focus-visible:ring-0',
          value === 'regex'
            ? 'bg-indigo-500 text-white hover:bg-indigo-500 hover:text-white'
            : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-500'
        )}
        onClick={() => onChange('regex')}
        type="button"
      >
        Regex
      </Button>
      <Button
        className={cn(
          'h-7 rounded-none border-0 px-3.5 py-1 font-[inherit] font-semibold text-[11.5px] transition-colors duration-150 focus-visible:ring-0',
          value === 'literal'
            ? 'bg-indigo-500 text-white hover:bg-indigo-500 hover:text-white'
            : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-500'
        )}
        onClick={() => onChange('literal')}
        type="button"
      >
        Literal
      </Button>
    </div>
  );
}

function RuleForm({
  initial,
  onSave,
  onCancel,
  submitLabel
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
    <div>
      <div className="mb-[9px] flex flex-col gap-1">
        <Label className="font-bold text-[10.5px] text-slate-500 uppercase tracking-[0.07em]" htmlFor="rule">
          Label <span className="font-normal text-[10px] normal-case tracking-normal">(optional)</span>
        </Label>
        <Input
          className="h-auto rounded-[5px] border-slate-200 bg-white px-2 py-1.5 font-[inherit] text-[12.5px] text-slate-900 outline-none transition-colors duration-150 focus:border-indigo-500 focus-visible:border-indigo-500 focus-visible:ring-0"
          id="rule"
          onChange={(e) => patch({ label: e.target.value })}
          placeholder="e.g. Work Email"
          value={form.label}
        />
      </div>

      <div className="mb-[9px] flex flex-col gap-1">
        <Label className="font-bold text-[10.5px] text-slate-500 uppercase tracking-[0.07em]" htmlFor="pattern-type">
          Pattern type
        </Label>
        <TypeToggle onChange={(type) => patch({ type })} value={form.type} />
      </div>

      <div className="mb-[9px] flex flex-col gap-1">
        <Label className="font-bold text-[10.5px] text-slate-500 uppercase tracking-[0.07em]" htmlFor="pattern">
          Pattern
        </Label>
        <Input
          className="h-auto rounded-[5px] border-slate-200 bg-white px-2 py-1.5 font-mono text-[11.5px] text-slate-900 outline-none transition-colors duration-150 focus:border-indigo-500 focus-visible:border-indigo-500 focus-visible:ring-0"
          id="pattern"
          onChange={(e) => patch({ pattern: e.target.value })}
          placeholder={form.type === 'regex' ? '[a-z]+@[a-z]+\\.com' : 'john@example.com'}
          value={form.pattern}
        />
      </div>

      <div className="mb-[9px] flex flex-col gap-1">
        <Label className="font-bold text-[10.5px] text-slate-500 uppercase tracking-[0.07em]" htmlFor="replacement">
          Replace with
        </Label>
        <Input
          className="h-auto rounded-[5px] border-slate-200 bg-white px-2 py-1.5 font-[inherit] text-[12.5px] text-slate-900 outline-none transition-colors duration-150 focus:border-indigo-500 focus-visible:border-indigo-500 focus-visible:ring-0"
          id="replacement"
          onChange={(e) => patch({ replacement: e.target.value })}
          placeholder="[EMAIL ADDRESS]"
          value={form.replacement}
        />
      </div>

      {error && (
        <p className="mt-0 mb-2 rounded-lg border-red-500 border-l-[3px] bg-red-50 px-2 py-[5px] text-[11.5px] text-red-500">
          {error}
        </p>
      )}

      <div className="mt-1 flex justify-end gap-[7px]">
        <Button
          className="h-[30px] rounded-[6px] border-0 bg-slate-100 px-3 font-[inherit] font-semibold text-[12.5px] text-slate-600 transition-colors duration-150 hover:bg-slate-200 hover:text-slate-600 focus-visible:ring-0"
          onClick={onCancel}
          type="reset"
        >
          Cancel
        </Button>
        <Button
          className="h-[30px] rounded-[6px] border-0 bg-indigo-500 px-3 font-[inherit] font-semibold text-[12.5px] text-white transition-colors duration-150 hover:bg-indigo-600 hover:text-white focus-visible:ring-0"
          onClick={handleSave}
          type="submit"
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

function RuleCard({
  rule,
  isEditing,
  onToggle,
  onDelete,
  onEdit,
  onSave,
  onCancelEdit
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
      <li className="rounded-[7px] border border-indigo-500 bg-white p-3">
        <p className="mt-0 mb-2.5 font-semibold text-[12px] text-slate-900">Edit Rule</p>
        <RuleForm
          initial={{
            label: rule.label,
            pattern: rule.pattern,
            type: rule.type,
            replacement: rule.replacement
          }}
          onCancel={onCancelEdit}
          onSave={onSave}
          submitLabel="Save Changes"
        />
      </li>
    );
  }

  return (
    <li
      className={cn(
        'rounded-[7px] border border-slate-200 bg-white px-2.5 py-[9px] transition-colors duration-150 hover:border-indigo-300',
        !rule.enabled && 'opacity-55'
      )}
    >
      <div className="flex items-center gap-[7px]">
        <Button
          className={cn(
            'relative h-[17px] w-[30px] shrink-0 rounded-full border-0 p-0 transition-colors duration-200 focus-visible:ring-0',
            rule.enabled ? 'bg-indigo-500 hover:bg-indigo-500' : 'bg-slate-300 hover:bg-slate-300'
          )}
          onClick={onToggle}
          title={rule.enabled ? 'Disable this rule' : 'Enable this rule'}
          type="button"
        >
          <span
            className={cn(
              'absolute top-0.5 left-0.5 h-[13px] w-[13px] rounded-full bg-white shadow-sm transition-transform duration-200',
              rule.enabled ? 'translate-x-[13px]' : ''
            )}
          />
        </Button>
        <div className="flex min-w-0 flex-1 items-center gap-[5px]">
          <span className="overflow-hidden text-ellipsis whitespace-nowrap font-semibold text-[12.5px] text-slate-900">
            {rule.label}
          </span>
          <span
            className={cn(
              'shrink-0 rounded-lg px-[5px] py-px font-bold text-[9.5px] uppercase tracking-[0.05em]',
              rule.type === 'regex' ? 'bg-violet-100 text-violet-800' : 'bg-slate-100 text-slate-600'
            )}
          >
            {rule.type}
          </span>
        </div>
        <div className="flex shrink-0 gap-0.5">
          <Button
            className="size-6 rounded-[5px] border-0 bg-transparent p-0 text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-0"
            onClick={onEdit}
            title="Edit rule"
            type="button"
          >
            <Icon icon={Pencil} size={13} />
          </Button>
          <Button
            className="size-6 rounded-[5px] border-0 bg-transparent p-0 text-slate-400 transition-colors duration-150 hover:bg-red-50 hover:text-red-500 focus-visible:ring-0"
            onClick={onDelete}
            title="Delete rule"
            type="button"
          >
            <Icon icon={Trash2} size={13} />
          </Button>
        </div>
      </div>

      <div className="mt-1.5 flex items-center gap-[5px] border-slate-100 border-t pt-1.5">
        <code
          className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap rounded-[3px] bg-slate-50 px-[5px] py-0.5 font-mono text-[10.5px] text-slate-700"
          title={rule.pattern}
        >
          {rule.pattern}
        </code>
        <span className="shrink-0 text-[11px] text-slate-400">→</span>
        <code className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap rounded-[3px] bg-slate-50 px-[5px] py-0.5 font-mono text-[10.5px] text-slate-700">
          {rule.replacement}
        </code>
      </div>
    </li>
  );
}

export function App() {
  const [enabled, setEnabled] = useState(true);
  const [rules, setRules] = useState<MaskingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [ioStatus, setIoStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([enabledStorage.getValue(), rulesStorage.getValue()]).then(([isEnabled, savedRules]) => {
      setEnabled(isEnabled);
      setRules(savedRules);
      setLoading(false);
    });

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
  const handleDeleteRule = (id: string) => persistRules(rules.filter((r) => r.id !== id));

  const handleEditRule = (id: string, data: RuleFormData) => {
    persistRules(rules.map((r) => (r.id === id ? { ...r, ...data } : r)));
    setEditingId(null);
  };

  const handleAddRule = (data: RuleFormData) => {
    persistRules([...rules, { id: nanoid(), ...data, enabled: true }]);
    setShowAdd(false);
  };

  // auto-dismiss io status after 2.5 s
  useEffect(() => {
    if (!ioStatus) {
      return;
    }

    // biome-ignore lint/style/noMagicNumbers: timeout duration for IO status messages
    const t = setTimeout(() => setIoStatus(null), 2500); // 2.5 seconds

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
      <div className="flex min-h-[200px] flex-col bg-slate-50">
        <div className="flex items-center justify-center px-5 py-12 text-[13px] text-slate-500">Loading…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[200px] flex-col bg-slate-50">
      {/* Header */}
      <header className="flex items-center justify-between border-slate-200 border-b bg-white px-3.5 py-[11px]">
        <div className="flex items-center gap-[7px]">
          <img alt="Privisibility" className="size-5 rounded-[3px]" src={logoUrl} />
          <span className="font-bold text-[15px] text-slate-900 tracking-tight">Privisibility</span>
          <span className="mt-px font-medium text-[11px] text-slate-400">v{browser.runtime.getManifest().version}</span>
        </div>
        <Button
          className={cn(
            'relative h-[22px] w-[38px] shrink-0 rounded-full border-0 p-0 transition-colors duration-200 focus-visible:ring-0',
            enabled ? 'bg-indigo-500 hover:bg-indigo-500' : 'bg-slate-300 hover:bg-slate-300'
          )}
          onClick={toggleEnabled}
          title={enabled ? 'Click to disable extension' : 'Click to enable extension'}
          type="button"
        >
          <span
            className={cn(
              'absolute top-0.5 left-0.5 h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200',
              enabled ? 'translate-x-4' : ''
            )}
          />
        </Button>
      </header>

      {/* Status bar */}
      <div
        className={cn(
          'flex items-center gap-1.5 px-3.5 py-[5px] font-medium text-[11.5px]',
          enabled ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-700'
        )}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
        <span>
          {enabled
            ? `${activeCount} rule${activeCount !== 1 ? 's' : ''} active`
            : 'Extension disabled — no masking applied'}
        </span>
      </div>

      {/* Rules */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1.5">
          <span className="font-bold text-[10.5px] text-slate-500 uppercase tracking-[0.09em]">Masking Rules</span>
          {!showAdd && !editingId && (
            <Button
              className="h-[26px] rounded-[6px] border-0 bg-transparent px-[9px] font-[inherit] font-semibold text-[11.5px] text-indigo-500 transition-colors duration-150 hover:bg-indigo-50 hover:text-indigo-500 focus-visible:ring-0"
              onClick={() => setShowAdd(true)}
              type="button"
            >
              <Icon icon={Plus} size={13} strokeWidth={2.5} /> Add Rule
            </Button>
          )}
        </div>

        <div className="flex max-h-[400px] flex-col gap-[7px] overflow-y-auto px-2.5 pb-2.5">
          {showAdd && (
            <div className="rounded-[7px] border border-indigo-500 bg-white p-3">
              <p className="mt-0 mb-2.5 font-semibold text-[12px] text-slate-900">New Masking Rule</p>
              <RuleForm
                initial={emptyForm()}
                onCancel={() => setShowAdd(false)}
                onSave={handleAddRule}
                submitLabel="Add Rule"
              />
            </div>
          )}

          {rules.length === 0 && !showAdd ? (
            <div className="px-5 py-7 text-center text-slate-400">
              <p className="mt-0 mb-3 text-[13px]">No masking rules yet.</p>
              <Button
                className="h-[30px] rounded-[6px] border-0 bg-indigo-500 px-3 font-[inherit] font-semibold text-[12.5px] text-white transition-colors duration-150 hover:bg-indigo-600 hover:text-white focus-visible:ring-0"
                onClick={() => setShowAdd(true)}
                type="button"
              >
                Add your first rule
              </Button>
            </div>
          ) : (
            <ul className="m-0 contents list-none p-0">
              {rules.map((rule) => (
                <RuleCard
                  isEditing={editingId === rule.id}
                  key={rule.id}
                  onCancelEdit={() => setEditingId(null)}
                  onDelete={() => handleDeleteRule(rule.id)}
                  onEdit={() => {
                    setEditingId(rule.id);
                    setShowAdd(false);
                  }}
                  onSave={(data) => handleEditRule(rule.id, data)}
                  onToggle={() => handleToggleRule(rule.id)}
                  rule={rule}
                />
              ))}
            </ul>
          )}
        </div>
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 border-slate-200 border-t bg-white px-2 py-[5px]">
        <div className="flex shrink-0 items-center gap-px">
          <Button
            className="h-auto rounded-[5px] border-0 bg-transparent px-[7px] py-1 font-[inherit] font-medium text-[11px] text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-0"
            onClick={handleExport}
            title="Export rules as JSON"
            type="button"
          >
            <Icon icon={Download} size={12} strokeWidth={2.25} /> Export
          </Button>
          <Button
            className="h-auto rounded-[5px] border-0 bg-transparent px-[7px] py-1 font-[inherit] font-medium text-[11px] text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-0"
            onClick={() => importRef.current?.click()}
            title="Import rules from JSON"
            type="button"
          >
            <Icon icon={Upload} size={12} strokeWidth={2.25} /> Import
          </Button>
          <input
            accept=".json,application/json"
            onChange={handleImport}
            ref={importRef}
            style={{ display: 'none' }}
            type="file"
          />
        </div>
        {ioStatus ? (
          <span
            className={cn(
              'min-w-0 text-right font-medium text-[11px]',
              ioStatus.ok ? 'text-green-600' : 'text-red-500'
            )}
          >
            {ioStatus.msg}
          </span>
        ) : (
          <span className="min-w-0 text-right text-[10.5px] text-slate-400">Changes apply to newly loaded pages</span>
        )}
      </footer>
    </div>
  );
}
