import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Wrench, HeartPulse, Flame } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { APP_ROUTES } from '../utils/constants';
import PageIntro from '../components/PageIntro';
import { getMedicalFollowUpFunctionOptions, getMedicalFollowUpRoute } from '../utils/medicalFollowUp';

function Brulage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMedicalPopupOpen, setIsMedicalPopupOpen] = useState(false);
  const medicalFunctionOptions = getMedicalFollowUpFunctionOptions(user);
  const singleImplementedFunction = medicalFunctionOptions.length === 1
    && medicalFunctionOptions[0].implemented;

  const openMedicalFollowUp = () => {
    if (singleImplementedFunction) {
      navigate(getMedicalFollowUpRoute(medicalFunctionOptions[0].level));
      return;
    }

    setIsMedicalPopupOpen(true);
  };

  const tools = [
    { title: 'Main courante', description: 'Consigner les conditions, les formateurs et le déroulement de la session.', icon: FileText, open: () => navigate(APP_ROUTES.MAIN_COURANTE) },
    { title: 'Demande de réparation', description: 'Signaler un besoin concernant le matériel ou l’habillement.', icon: Wrench, open: () => navigate(APP_ROUTES.EQUIPMENT_REPAIR_REQUEST) },
    { title: 'Suivi médical', description: 'Accéder au suivi associé à votre fonction de formateur.', icon: HeartPulse, open: openMedicalFollowUp },
    { title: 'Brûlage TDL / FO', description: 'Rôles, contrôles et documents de référence des séquences TDL / FO.', icon: Flame, open: () => navigate(APP_ROUTES.BRULAGE_MLB) },
    { title: 'Brûlage MaF', description: 'Rôles, contrôles et documents de référence des séquences MaF.', icon: Flame, open: () => navigate(APP_ROUTES.BRULAGE_MAF) },
  ];

  return (
    <>
      <div className="f78-brulage space-y-5 fade-in">
        <PageIntro
          title="Brûlage"
        />
        <section className="f78-brulage-tools" aria-label="Outils et documents de brûlage">
          {tools.map(({ title, description, icon: Icon, open }, index) => (
            <button type="button" key={title} onClick={open} className={`f78-brulage-tool${index === 0 ? ' f78-brulage-tool-featured' : ''}`}>
              <span className="f78-brulage-tool-top"><Icon size={24} strokeWidth={1.5} /><span>0{index + 1}</span></span>
              <span className="f78-brulage-tool-title">{title}</span>
              <span className="f78-brulage-tool-description">{description}</span>
              <span className="f78-brulage-tool-link">{index > 2 ? 'Consulter les documents' : 'Ouvrir le formulaire'}<ArrowRight size={17} /></span>
            </button>
          ))}
        </section>
      </div>

      {isMedicalPopupOpen ? (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-on-surface/50 p-4 modal-enter"
          role="dialog"
          aria-modal="true"
          aria-labelledby="medical-followup-title"
          onClick={() => setIsMedicalPopupOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-squircle bg-surface-container-lowest p-5 shadow-ambient-lg space-y-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="space-y-1">
              <h2 id="medical-followup-title" className="text-xl font-bold text-on-surface">
                Suivi médical
              </h2>
              <p className="text-sm text-on-surface-variant">
                Sélectionnez une fonction associée à votre compte.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {medicalFunctionOptions.length === 0 ? (
                <p className="rounded-squircle-sm bg-surface-container px-4 py-3 text-sm text-on-surface-variant">
                  Aucune fonction n’est associée à ce compte.
                </p>
              ) : medicalFunctionOptions.map((option) => (
                <button
                  key={option.level}
                  type="button"
                  disabled={!option.implemented}
                  onClick={() => {
                    if (!option.implemented) return;
                    setIsMedicalPopupOpen(false);
                    navigate(getMedicalFollowUpRoute(option.level));
                  }}
                  className={`w-full rounded-squircle-sm px-4 py-4 flex items-center justify-between gap-3 font-bold text-lg text-white transition-opacity ${
                    option.implemented
                      ? 'bg-orange-500 hover:opacity-90'
                      : 'bg-surface-container-high text-on-surface-variant opacity-80'
                  }`}
                >
                  <span>{option.label}</span>
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    {option.implemented ? 'Ouvrir' : 'À venir'}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsMedicalPopupOpen(false)}
              className="w-full rounded-squircle-sm bg-surface-container-high px-4 py-3 text-on-surface font-semibold"
            >
              Fermer
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default Brulage;
