import { useState } from 'react';
import type { AdminBusiness, OperatingCost } from '@epicademie/shared';
import { useAddCost, useBusiness, useCosts } from './api.ts';
import { useCan } from './can.ts';
import { money, nb } from './labels.ts';
import { AdminButton, DataTable, Kpi, Loading, errorClass, inputClass, mutedClass, Panel } from './ui.tsx';

/**
 * Tableau de bord commercial (alimente KPI.md) : inscriptions, activation (1re partie dans les
 * 48 h), rétention à 7 jours, conversion gratuit → payant, revenus et coûts d'exploitation.
 * Agrégats uniquement ; les montants ne sont chargés que pour un rôle avec `finances:lire`.
 */

const gridClass = 'grid grid-cols-2 gap-2.5 lg:grid-cols-4';
const pct = (r: number | null) => (r === null ? '—' : `${Math.round(r * 100)} %`);

export function Business() {
  const { data: b } = useBusiness();
  const can = useCan();
  const finances = can('finances:lire');
  const { data: costs } = useCosts(finances);
  if (!b) return <Loading />;
  return (
    <div className="flex flex-col gap-[18px]">
      <section aria-label="Indicateurs commerciaux">
        <dl className={gridClass}>
          <Kpi
            label="Inscriptions"
            value={nb(b.accountsTotal)}
            hint={`${nb(b.accounts7d)} sur 7 j · ${nb(b.accounts30d)} sur 30 j`}
          />
          <Kpi
            label="Activation (1re partie en 48 h)"
            value={pct(b.activation.rate)}
            hint={`${nb(b.activation.activated)}/${nb(b.activation.measured)} comptes`}
          />
          <Kpi
            label="Rétention à 7 jours"
            value={pct(b.retention.rate)}
            hint={`${nb(b.retention.retained)}/${nb(b.retention.measured)} comptes`}
          />
          <Kpi
            label="Conversion gratuit → payant"
            value={pct(b.conversion.rate)}
            hint={
              b.conversion.paying === null
                ? undefined
                : `${nb(b.conversion.paying)}/${nb(b.conversion.families)} familles`
            }
          />
        </dl>
      </section>
      {finances && <Finances b={b} costs={costs} />}
    </div>
  );
}

/** Revenus encaissés et coûts saisis : montants réservés au propriétaire (`finances:lire`). */
function Finances({ b, costs }: { readonly b: AdminBusiness; readonly costs: OperatingCost[] | undefined }) {
  const can = useCan();
  return (
    <section aria-label="Revenus et coûts" className="flex flex-col gap-[18px]">
      <dl className={gridClass}>
        <Kpi
          label="Encaissements depuis le début"
          value={money(b.revenueCents ?? 0)}
          hint={`${money(b.revenueMonthCents ?? 0)} ce mois-ci`}
        />
        <Kpi label="Remboursements" value={money(b.refundedCents ?? 0)} />
        <Kpi
          label="Coûts du mois"
          value={money(b.costsMonthCents ?? 0)}
          hint={`${money(b.costsTotalCents ?? 0)} depuis le début`}
        />
        <Kpi label="Marge depuis le début" value={money(b.marginCents ?? 0)} hint="encaissements − coûts saisis" />
      </dl>
      <Panel title="Coûts d’exploitation saisis">
        <div className="flex flex-col gap-3">
          <DataTable
            label="Coûts d’exploitation"
            rows={costs ?? []}
            rowKey={(c) => c.id}
            empty="Aucun coût saisi."
            columns={[
              { key: 'mois', label: 'Mois', render: (c) => c.month, sort: (c) => c.month },
              { key: 'poste', label: 'Poste', render: (c) => c.label, sort: (c) => c.label },
              {
                key: 'montant',
                label: 'Montant',
                render: (c) => money(c.amountCents, c.currency),
                sort: (c) => c.amountCents,
                align: 'right',
              },
            ]}
          />
          {can('finances:modifier') && <CostForm />}
        </div>
      </Panel>
    </section>
  );
}

/** Saisie d'un coût : même mois et même poste = montant mis à jour (idempotent côté serveur). */
function CostForm() {
  const add = useAddCost();
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [label, setLabel] = useState('');
  const [euros, setEuros] = useState('');
  const submit = () => {
    const amountCents = Math.round(Number(euros.replace(',', '.')) * 100);
    const poste = label.trim();
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !poste || !Number.isFinite(amountCents) || amountCents <= 0) return;
    add.mutate(
      { month, label: poste, amountCents, currency: 'EUR' },
      {
        onSuccess: () => {
          setLabel('');
          setEuros('');
        },
      },
    );
  };
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className={`flex flex-col gap-1 ${mutedClass}`}>
        Mois
        <input type="month" className={inputClass} value={month} onChange={(e) => setMonth(e.target.value)} />
      </label>
      <label className={`flex flex-col gap-1 ${mutedClass}`}>
        Poste
        <input
          type="text"
          className={`${inputClass} w-56`}
          placeholder="ex. hébergement"
          maxLength={80}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </label>
      <label className={`flex flex-col gap-1 ${mutedClass}`}>
        Montant (€)
        <input
          type="number"
          min="0.01"
          step="0.01"
          className={`${inputClass} w-32`}
          value={euros}
          onChange={(e) => setEuros(e.target.value)}
        />
      </label>
      <AdminButton type="submit" tone="primary" disabled={add.isPending}>
        Enregistrer le coût
      </AdminButton>
      {add.isError && <p className={errorClass}>{add.error.message}</p>}
    </form>
  );
}
