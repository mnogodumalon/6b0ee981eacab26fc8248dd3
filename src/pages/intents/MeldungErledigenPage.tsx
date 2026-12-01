/**
 * Meldung abschließen — 3-Schritt-Wizard.
 * Steps: 1) Offene Meldung wählen → 2) Status & interne Notiz → 3) Prüfen & abschließen (Erledigungsdatum wird gesetzt).
 * Reads: maengelmeldungen. Writes: maengelmeldungen (status, erledigt_am, interne_notiz — update).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldDate } from '@/lib/journey';
import { useMeldungErledigenFlow } from '@/lib/journey/flows/MeldungErledigen';
import { tx } from '@/i18n';

export default function MeldungErledigenPage() {
  const [step, setStep] = useState(1);
  const flow = useMeldungErledigenFlow({
    steps: { maengelmeldungen: 1, status: 2, interne_notiz: 2 },
    items: {
      maengelmeldungen: r => ({
        id: r.id,
        title: fieldText(r, 'vorgangsnummer') || fieldText(r, 'beschreibung'),
        subtitle: [fieldLookup(r, 'kategorie')?.label, fieldLookup(r, 'status')?.label].filter(Boolean).join(' · '),
      }),
    },
    where: {
      maengelmeldungen: r => {
        const key = fieldLookup(r, 'status')?.key;
        return key !== 'erledigt' && key !== 'abgelehnt';
      },
    },
  });

  const result = flow.submit.result;
  const heute = format(new Date(), 'dd.MM.yyyy');

  return (
    <IntentWizardShell
      title={tx('Meldung abschließen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Meldung als erledigt oder abgelehnt abschließen.'),
        needs: [tx('Die offene Meldung'), tx('Optional eine interne Notiz')],
      }}
    >
      <WizardStep label={tx('Meldung')} description={tx('Welche offene Meldung möchtest du abschließen?')}>
        <EntitySelectStep
          {...flow.picks.maengelmeldungen.select}
          {...flow.pick('maengelmeldungen')}
          searchPlaceholder={tx('Vorgangsnummer oder Beschreibung …')}
          emptyText={tx('Es gibt keine offene Meldung mehr.')}
        />
      </WizardStep>
      <WizardStep
        label={tx('Ergebnis')}
        description={tx('Erledigt oder abgelehnt — das Erledigungsdatum setzt das System auf heute.')}
        needs={['maengelmeldungen']}
      >
        <div className="space-y-4">
          <Bound form={flow.forms.maengelmeldungen} name="status" />
          <Bound form={flow.forms.maengelmeldungen} name="interne_notiz" rows={3} hint={tx('Wird nie öffentlich angezeigt.')} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            items={[{ key: 'erledigt_am', label: tx('Erledigt am'), value: heute }]}
            whatHappensNext={tx('Die Meldung wird abgeschlossen und das heutige Datum als Erledigungsdatum gespeichert.')}
          />
        )}
      </WizardStep>
      {result && (
        <SuccessStep
          result={result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          facts={[
            { label: tx('Status'), value: fieldLookup(result.primary, 'status')?.label ?? '—' },
            { label: tx('Erledigt am'), value: fieldDate(result.primary, 'erledigt_am') ?? heute },
          ]}
          next={[
            { label: tx('Weitere Meldung abschließen'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Meldung bearbeiten'), href: '#/intents/meldung-bearbeiten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
