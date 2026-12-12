import { useState } from 'react';
import {
  getMode,
  gradeInfo,
  GRADES,
  NO_DEVICE,
  NO_GRADE,
  OTHERS_KEY,
  SMALL_CELL,
  SMALL_PROFILES,
  SUBJECTS,
  USAGE_PERIODS,
  type AdminUsage,
  type Grade,
  type UsagePeriod,
  type UsageRow,
} from '@epicademie/shared';
import { useUsage } from './api.ts';
import { labelOf, nb } from './labels.ts';
import { DataTable, Loading, mutedClass, Panel, Segmented, type Column } from './ui.tsx';

/** Usages : sur quels appareils, dans quelles classes et quels modes on joue (agrégats seulement). */

const MASKED = '—';

const DEVICE_LABELS: Record<string, string> = {
  telephone: 'Téléphone',
  tablette: 'Tablette',
  ordinateur: 'Ordinateur',
  tv: 'Télévision',
  inconnu: 'Inconnu',
  [NO_DEVICE]: 'Non renseigné',
};
const SYSTEM_LABELS: Record<string, string> = {
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  chromeos: 'ChromeOS',
  linux: 'Linux',
  autre: 'Autre',
  [NO_DEVICE]: 'Non renseigné',
};
const INSTALL_LABELS: Record<string, string> = {
  installee: 'Application installée',
  navigateur: 'Navigateur',
  [NO_DEVICE]: 'Non renseigné',
};

type Label = (key: string) => string;
const deviceLabel: Label = (key) => labelOf(DEVICE_LABELS, key);
const modeLabel: Label = (key) => getMode(key)?.name ?? key;
const gradeLabel: Label = (key) => {
  if (key === NO_GRADE) return 'Sans classe';
  return (GRADES as readonly string[]).includes(key) ? gradeInfo(key as Grade).name : key;
};
const subjectLabel: Label = (key) => SUBJECTS.find((s) => s.id === key)?.name ?? key;

const count = (n: number | null) => (n === null ? MASKED : nb(n));
const percent = (r: number | null) => (r === null ? MASKED : `${Math.round(r * 100)} %`);
const duration = (s: number | null) => {
  if (s === null) return MASKED;
  if (s < 60) return `${s} s`;
  const minutes = Math.round(s / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

/** La ligne qui regroupe les valeurs masquées porte le même nom dans tous les tableaux. */
const orOthers =
  (label: Label): Label =>
  (key) =>
    key === OTHERS_KEY ? 'Autres' : label(key);

type Measure = 'games' | 'playSeconds' | 'medianSeconds' | 'abandonRate' | 'successRate';
const MEASURES: Record<Measure, { label: string; format: (v: number | null) => string }> = {
  games: { label: 'Parties', format: count },
  playSeconds: { label: 'Temps de jeu', format: duration },
  medianSeconds: { label: 'Durée médiane', format: duration },
  abandonRate: { label: 'Abandons', format: percent },
  successRate: { label: 'Réussite', format: percent },
};

function UsageTable({
  title,
  head,
  rows,
  label,
  measures,
}: {
  readonly title: string;
  readonly head: string;
  readonly rows: readonly UsageRow[];
  readonly label: Label;
  readonly measures: readonly Measure[];
}) {
  const columns: Column<UsageRow>[] = [
    { key: 'nom', label: head, render: (r) => orOthers(label)(r.key), sort: (r) => orOthers(label)(r.key) },
    ...measures.map((m): Column<UsageRow> => ({
      key: m,
      label: MEASURES[m].label,
      render: (r) => MEASURES[m].format(r[m]),
      sort: (r) => r[m] ?? -1,
      align: 'right',
    })),
  ];
  return (
    <Panel title={title}>
      <DataTable label={title} rows={rows} rowKey={(r) => r.key} empty="Aucune partie." columns={columns} />
    </Panel>
  );
}

function DeviceModeTable({ usage }: { readonly usage: AdminUsage }) {
  const games = (device: string, mode: string) =>
    usage.deviceMode.find((c) => c.device === device && c.mode === mode)?.games ?? null;
  return (
    <Panel title="Parties par appareil et par mode">
      <DataTable
        label="Parties par appareil et par mode"
        rows={usage.byDevice}
        rowKey={(r) => r.key}
        empty="Aucune partie."
        columns={[
          { key: 'appareil', label: 'Appareil', render: (r) => orOthers(deviceLabel)(r.key) },
          ...usage.byMode.map((m): Column<UsageRow> => ({
            key: m.key,
            label: orOthers(modeLabel)(m.key),
            render: (r) => count(games(r.key, m.key)),
            align: 'right',
          })),
        ]}
      />
    </Panel>
  );
}

const columnsClass = 'grid grid-cols-[minmax(0,1fr)] gap-[18px] lg:grid-cols-2';
const VOLUME = ['games', 'playSeconds'] as const;

export function Usages() {
  const [days, setDays] = useState<UsagePeriod>('30');
  const { data } = useUsage(days);
  return (
    <div className="flex flex-col gap-[18px]">
      <Segmented
        label="Période"
        choices={USAGE_PERIODS.map((p) => ({ value: p, label: `${p} jours` }))}
        value={days}
        onChange={setDays}
      />
      <p className={mutedClass}>
        Chiffres agrégés, hors familles opposées. « {MASKED} » : aucune partie ou chiffre masqué (moins de {SMALL_CELL}{' '}
        parties ou de {SMALL_PROFILES} profils, ou protection d’un autre chiffre masqué). « Autres » regroupe les
        petites valeurs. Durées des parties terminées, comptées une heure au plus.
      </p>
      {data ? <Report usage={data} /> : <Loading />}
    </div>
  );
}

function Report({ usage }: { readonly usage: AdminUsage }) {
  return (
    <>
      <UsageTable
        title="Par appareil"
        head="Appareil"
        rows={usage.byDevice}
        label={deviceLabel}
        measures={[...VOLUME, 'abandonRate', 'successRate']}
      />
      <DeviceModeTable usage={usage} />
      <div className={columnsClass}>
        <UsageTable
          title="Par système"
          head="Système"
          rows={usage.bySystem}
          label={(k) => labelOf(SYSTEM_LABELS, k)}
          measures={VOLUME}
        />
        <UsageTable
          title="Application installée ou navigateur"
          head="Accès"
          rows={usage.byInstall}
          label={(k) => labelOf(INSTALL_LABELS, k)}
          measures={VOLUME}
        />
      </div>
      <UsageTable
        title="Par classe"
        head="Classe"
        rows={usage.byGrade}
        label={gradeLabel}
        measures={[...VOLUME, 'medianSeconds']}
      />
      <UsageTable
        title="Par mode de jeu"
        head="Mode"
        rows={usage.byMode}
        label={modeLabel}
        measures={[...VOLUME, 'medianSeconds']}
      />
      <UsageTable title="Par matière" head="Matière" rows={usage.bySubject} label={subjectLabel} measures={VOLUME} />
    </>
  );
}
