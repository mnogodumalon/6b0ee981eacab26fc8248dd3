/**
 * Meldung bearbeiten — 4-Schritt-Wizard + Prüfen.
 * Steps: 1) Offene Meldung wählen → 2) Status setzen → 3) Bauhof-Team zuordnen → 4) Interne Notiz (optional) → Prüfen & speichern.
 * Reads: maengelmeldungen, bauhof_teams. Writes: maengelmeldungen (update über useMeldungBearbeitenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldDate } from '@/lib/journey';
import { useMeldungBearbeitenFlow } from '@/lib/journey/flows/MeldungBearbeiten';
import { tx } from '@/i18n';

export default function MeldungBearbeitenPage() {
  const [step, setStep] = useState(1);
  const flow = useMeldungBearbeitenFlow({
    steps: { maengelmeldungen: 1, status: 2, bauhof_team: 3, interne_notiz: 4 },
    items: {
      maengelmeldungen: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorgangsnummer')} ${fieldLookup(r, 'kategorie')?.label ?? ''}`.trim() || tx('Meldung'),
        subtitle: [fieldDate(r, 'meldedatum'), fieldText(r, 'beschreibung')].filter(Boolean).join(' — '),
        status: fieldLookup(r, 'status')?.label,
      }),
      bauhof_team: r => ({
        id: r.id,
        title: fieldText(r, 'teamname'),
        subtitle: fieldText(r, 'zustaendigkeit'),
      }),
    },
    where: {
      maengelmeldungen: r => {
        const key = fieldLookup(r, 'status')?.key;
        return key !== 'erledigt' && key !== 'abgelehnt';
      },
    },
  });

  return (
    <IntentWizardShell
      title={tx('Meldung bearbeiten')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine offene Meldung aufnehmen, Status setzen und ein Bauhof-Team zuordnen.'),
        needs: [tx('Die Meldung, die du bearbeiten willst'), tx('Das zuständige Bauhof-Team')],
      }}
    >
      <WizardStep label={tx('Meldung')} description={tx('Wähle die offene Meldung, die du bearbeiten willst.')}>
        <EntitySelectStep
          {...flow.picks.maengelmeldungen.select}
          {...flow.pick('maengelmeldungen')}
          searchPlaceholder={tx('Vorgangsnummer oder Beschreibung …')}
          emptyText={tx('Es gibt keine offene Meldung mehr.')}
        />
      </WizardStep>

      <WizardStep label={tx('Status')} description={tx('In welchem Stand ist die Meldung jetzt?')} needs={['maengelmeldungen']}>
        <div className="space-y-4">
          <Bound form={flow.forms.maengelmeldungen} name="status" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bauhof-Team')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bauhof-Team')} description={tx('Welches Team kümmert sich darum?')} needs={['maengelmeldungen']}>
        <EntitySelectStep
          {...flow.picks.bauhof_team.select}
          {...flow.pick('bauhof_team')}
          searchPlaceholder={tx('Teamname …')}
        />
        <StepNav
          onBack={() => setStep(2)}
          onNext={() => flow.validateStep(3)}
          nextStepLabel={tx('Notiz')}
        />
      </WizardStep>

      <WizardStep label={tx('Notiz')} description={tx('Schreibe bei Bedarf eine interne Notiz — sie bleibt nicht öffentlich.')} needs={['maengelmeldungen']}>
        <div className="space-y-4">
          <Bound form={flow.forms.maengelmeldungen} name="interne_notiz" rows={4} />
          <StepNav
            onBack={() => setStep(3)}
            onNext={() => flow.validateStep(4)}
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
            whatHappensNext={tx('Die Meldung wird mit Status, Team und Notiz aktualisiert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Meldung abschließen'), href: '#/intents/meldung-erledigen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Ist die Arbeit getan, schließt du die Meldung im Ablauf „Meldung abschließen“.')}
        />
      )}
    </IntentWizardShell>
  );
}
