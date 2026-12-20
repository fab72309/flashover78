import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileUp, MailPlus, Shield, UserPlus, UserRoundCheck } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AdminPageHeader from '../components/AdminPageHeader';
import { useAuth } from '../contexts/AuthContext';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../utils/authRecovery';
import { useToast } from '../contexts/ToastContext';
import {
  createManagedUser,
  inviteManagedUser,
  listManagedUsers,
  updateManagedUserRole,
  updateManagedUserTrainerLevels,
} from '../services/supabaseService';
import type { AppRole, ManagedUser, TrainerLevel } from '../types';
import {
  APP_ROUTES,
  TRAINER_LEVEL_DESCRIPTIONS,
  TRAINER_LEVEL_LABELS,
  TRAINER_LEVELS,
} from '../utils/constants';
import { ROLE_LABELS } from '../utils/permissions';
import { getUserFacingError } from '../utils/userFacingError';

type CsvTrainerRow = {
  line: number;
  firstName: string;
  lastName: string;
  email: string;
  trainerLevels: TrainerLevel[];
  role: AppRole;
};

function normalizeCsvValue(value: string) {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function parseCsvLine(line: string, separator: string) {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === separator && !quoted) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }

  cells.push(cell.trim());
  return cells;
}

function parseCsv(text: string, defaultLevel: TrainerLevel): { rows: CsvTrainerRow[]; errors: string[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return { rows: [], errors: ['Le fichier doit contenir une ligne d’en-tête et au moins une ligne.'] };

  const separator = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  const headers = parseCsvLine(lines[0], separator).map(normalizeCsvValue);
  const findColumn = (...names: string[]) => headers.findIndex((header) => names.includes(header));
  const firstNameIndex = findColumn('prenom', 'first name', 'firstname', 'first_name');
  const lastNameIndex = findColumn('nom', 'last name', 'lastname', 'last_name');
  const emailIndex = findColumn('email', 'courriel', 'adresse email', 'email_address');
  const levelsIndex = findColumn('fonctions', 'fonction', 'trainer levels', 'trainer_levels', 'niveaux');
  const roleIndex = findColumn('role', 'rôle', 'app role', 'app_role');

  if (firstNameIndex < 0 || lastNameIndex < 0 || emailIndex < 0) {
    return { rows: [], errors: ['Colonnes obligatoires absentes : prenom, nom et email.'] };
  }

  const errors: string[] = [];
  const rows: CsvTrainerRow[] = [];
  const levelAliases: Record<string, TrainerLevel> = {
    rsfr: 'RSFR',
    'for inc': 'FOR INC',
    forinc: 'FOR INC',
    forbat: 'FOR BAT',
    'for bat': 'FOR BAT',
    'for tech eng': 'MTE',
    mte: 'MTE',
    'moniteur technique engagement': 'MTE',
    'moniteur technique d engagement': 'MTE',
    'technique engagement': 'MTE',
    'technique d engagement': 'MTE',
    'formateur en technique d engagement': 'MTE',
  };

  lines.slice(1).forEach((line, lineOffset) => {
    const lineNumber = lineOffset + 2;
    const cells = parseCsvLine(line, separator);
    const firstName = cells[firstNameIndex]?.trim() ?? '';
    const lastName = cells[lastNameIndex]?.trim() ?? '';
    const email = cells[emailIndex]?.trim().toLowerCase() ?? '';
    const rawLevels = levelsIndex >= 0 ? cells[levelsIndex] ?? '' : '';
    const trainerLevels = rawLevels
      ? rawLevels.split(/[|+]/).map(normalizeCsvValue).map((value) => levelAliases[value]).filter(Boolean)
      : [defaultLevel];
    const roleValue = roleIndex >= 0 ? normalizeCsvValue(cells[roleIndex] ?? '') : 'member';
    const role: AppRole = roleValue === 'admin' || roleValue === 'contributor' ? roleValue : 'member';

    if (!firstName || !lastName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(`Ligne ${lineNumber} : prénom, nom ou email invalide.`);
      return;
    }
    if (trainerLevels.length === 0) {
      errors.push(`Ligne ${lineNumber} : fonction formateur inconnue.`);
      return;
    }
    if (new Set(trainerLevels).size !== trainerLevels.length) {
      errors.push(`Ligne ${lineNumber} : une fonction est indiquée plusieurs fois.`);
      return;
    }
    rows.push({ line: lineNumber, firstName, lastName, email, trainerLevels, role });
  });

  return { rows, errors };
}

function downloadCsvTemplate() {
  const content = 'prenom;nom;email;fonctions;role\nÉlodie;Durand;elodie.durand@example.fr;MTE;member\n';
  const blobUrl = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = 'modele-formateurs.csv';
  link.click();
  URL.revokeObjectURL(blobUrl);
}

const roleOptions: Array<{ value: AppRole; description: string }> = [
  { value: 'member', description: 'Consultation et co-voiturage' },
  { value: 'contributor', description: 'Ajout et modification du planning et des documents' },
  { value: 'admin', description: 'Tous les droits, utilisateurs compris' },
];

function TrainerLevelPicker({
  value,
  onChange,
  disabled = false,
  compact = false,
}: {
  value: TrainerLevel[];
  onChange: (nextValue: TrainerLevel[]) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const toggleLevel = (level: TrainerLevel) => {
    if (value.includes(level)) {
      onChange(value.filter((candidate) => candidate !== level));
      return;
    }

    onChange(TRAINER_LEVELS.filter((candidate) => candidate === level || value.includes(candidate)));
  };

  return (
    <fieldset className={compact ? 'mt-4' : 'md:col-span-2'} disabled={disabled}>
      <legend className="mb-2 block text-label-lg text-on-surface">Fonctions formateur</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TRAINER_LEVELS.map((level) => {
          const checked = value.includes(level);
          return (
            <label
              key={level}
              className="flex min-h-12 min-w-0 items-start gap-3 rounded-lg bg-surface-container p-3 text-left"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleLevel(level)}
                disabled={disabled}
                className="mt-0.5 h-4 w-4"
              />
              <span className="min-w-0">
                <span className="block text-label-lg font-semibold text-on-surface">
                  {TRAINER_LEVEL_LABELS[level]}
                </span>
                <span className="block break-words text-label-sm text-on-surface-variant">
                  {TRAINER_LEVEL_DESCRIPTIONS[level]}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-label-sm text-on-surface-variant">
        Une même personne peut avoir plusieurs fonctions. Laisser toutes les cases décochées
        si aucune qualification n’est attribuée.
      </p>
    </fieldset>
  );
}

export default function AdminUsers() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'invite' | 'create'>('invite');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AppRole>('member');
  const [trainerLevels, setTrainerLevels] = useState<TrainerLevel[]>([]);
  const [roleBusy, setRoleBusy] = useState<string | null>(null);
  const [trainerBusy, setTrainerBusy] = useState<string | null>(null);
  const [csvRows, setCsvRows] = useState<CsvTrainerRow[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [csvBusy, setCsvBusy] = useState(false);
  const [csvDefaultLevel, setCsvDefaultLevel] = useState<TrainerLevel>('MTE');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await listManagedUsers());
    } catch (error) {
      showToast(
        getUserFacingError(error, 'Impossible de charger les utilisateurs.'),
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!user?.isAdmin) {
      setLoading(false);
      return;
    }

    void loadUsers();
  }, [loadUsers, user?.isAdmin]);

  if (!user?.isAdmin) {
    return (
      <section className="surface-card p-5" role="alert">
        <h1 className="text-headline-md text-on-surface">Accès restreint</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Cette section est réservée aux administrateurs.
        </p>
      </section>
    );
  }

  const resetForm = () => {
    setEmail('');
    setFirstName('');
    setLastName('');
    setPassword('');
    setRole('member');
    setTrainerLevels([]);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);

    try {
      if (mode === 'invite') {
        await inviteManagedUser({ email, firstName, lastName, role, trainerLevels });
        showToast('Invitation envoyée.', 'success');
      } else {
        await createManagedUser({ email, password, firstName, lastName, role, trainerLevels });
        showToast('Compte créé.', 'success');
      }

      resetForm();
      await loadUsers();
    } catch (error) {
      showToast(
        getUserFacingError(error, 'Impossible de gérer cet utilisateur.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (managedUser: ManagedUser, nextRole: AppRole) => {
    if (managedUser.role === nextRole) {
      return;
    }

    setRoleBusy(managedUser.id);
    try {
      await updateManagedUserRole(managedUser.id, nextRole);
      setUsers((current) => current.map((candidate) => (
        candidate.id === managedUser.id
          ? { ...candidate, role: nextRole, isAdmin: nextRole === 'admin' }
          : candidate
      )));
      if (managedUser.id === user.id) {
        await refreshUser();
      }
      showToast(`Rôle défini sur ${ROLE_LABELS[nextRole]}.`, 'success');
    } catch (error) {
      showToast(
        getUserFacingError(error, 'Impossible de modifier ce rôle.'),
        'error',
      );
    } finally {
      setRoleBusy(null);
    }
  };

  const handleTrainerLevelsChange = async (
    managedUser: ManagedUser,
    nextTrainerLevels: TrainerLevel[],
  ) => {
    if (managedUser.trainerLevels.join('|') === nextTrainerLevels.join('|')) {
      return;
    }

    setTrainerBusy(managedUser.id);
    try {
      await updateManagedUserTrainerLevels(managedUser.id, nextTrainerLevels);
      setUsers((current) => current.map((candidate) => (
        candidate.id === managedUser.id
          ? { ...candidate, trainerLevels: nextTrainerLevels }
          : candidate
      )));
      if (managedUser.id === user.id) {
        await refreshUser();
      }
      showToast('Fonctions formateur mises à jour.', 'success');
    } catch (error) {
      showToast(
        getUserFacingError(error, 'Impossible de modifier les fonctions formateur.'),
        'error',
      );
    } finally {
      setTrainerBusy(null);
    }
  };

  const handleCsvFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setCsvFileName(file.name);
    const parsed = parseCsv(await file.text(), csvDefaultLevel);
    setCsvRows(parsed.rows);
    setCsvErrors(parsed.errors);
  };

  const handleCsvImport = async () => {
    if (csvRows.length === 0) return;
    setCsvBusy(true);
    const failures: string[] = [];
    let imported = 0;
    try {
      for (const row of csvRows) {
        try {
          await inviteManagedUser({
            email: row.email,
            firstName: row.firstName,
            lastName: row.lastName,
            role: row.role,
            trainerLevels: row.trainerLevels,
          });
          imported += 1;
        } catch (error) {
          failures.push(`Ligne ${row.line} (${row.email}) : ${getUserFacingError(error, 'invitation impossible')}`);
        }
      }
      await loadUsers();
      setCsvRows([]);
      setCsvErrors(failures);
      setCsvFileName('');
      showToast(`${imported} invitation${imported > 1 ? 's' : ''} envoyée${imported > 1 ? 's' : ''}.`, failures.length ? 'error' : 'success');
    } finally {
      setCsvBusy(false);
    }
  };

  return (
    <div className="f78-admin-page f78-admin-users space-y-6 fade-in">
      <AdminPageHeader
        title="Utilisateurs"
      />

      <section className="surface-card p-5 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-label-sm font-semibold uppercase tracking-[0.12em] text-primary">
              Accès et invitations
            </p>
            <h2 className="mt-1 text-headline-md text-on-surface">Ajouter un utilisateur</h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Type d’ajout">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'invite'}
              onClick={() => setMode('invite')}
              className={[
                'rounded-full px-4 py-2 text-label-lg transition-colors',
                mode === 'invite' ? 'bg-primary text-white' : 'bg-surface-container text-on-surface',
              ].join(' ')}
            >
              Inviter
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'create'}
              onClick={() => setMode('create')}
              className={[
                'rounded-full px-4 py-2 text-label-lg transition-colors',
                mode === 'create' ? 'bg-primary text-white' : 'bg-surface-container text-on-surface',
              ].join(' ')}
            >
              Créer un compte
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-label-lg text-on-surface">Prénom</span>
            <input
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className="w-full rounded-lg bg-surface-container-highest px-4 py-3 text-on-surface"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-label-lg text-on-surface">Nom</span>
            <input
              type="text"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className="w-full rounded-lg bg-surface-container-highest px-4 py-3 text-on-surface"
              required
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-label-lg text-on-surface">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg bg-surface-container-highest px-4 py-3 text-on-surface"
              required
            />
          </label>

          <TrainerLevelPicker value={trainerLevels} onChange={setTrainerLevels} />

          {mode === 'create' ? (
            <label className="block md:col-span-2">
              <span className="mb-1.5 block text-label-lg text-on-surface">Mot de passe initial</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg bg-surface-container-highest px-4 py-3 text-on-surface"
                minLength={PASSWORD_MIN_LENGTH}
                maxLength={PASSWORD_MAX_LENGTH}
                required
              />
            </label>
          ) : null}

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-label-lg text-on-surface">Niveau d’accès</span>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as AppRole)}
              className="min-h-14 w-full rounded-lg bg-surface-container-highest px-5 py-4 text-body-lg text-on-surface"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {ROLE_LABELS[option.value]} · {option.description}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50 md:col-span-2"
          >
            {mode === 'invite' ? <MailPlus size={18} aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
            {busy
              ? 'Traitement...'
              : mode === 'invite'
                ? 'Envoyer l’invitation'
                : 'Créer le compte'}
          </button>
        </form>
      </section>

      <section className="surface-card p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-label-sm font-semibold uppercase tracking-[0.12em] text-primary">Import en masse</p>
            <h2 className="mt-1 text-headline-md text-on-surface">Ajouter des formateurs par CSV</h2>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Une invitation est envoyée à chaque ligne valide. Sans colonne « fonctions », la fonction choisie ci-dessous est appliquée.
            </p>
          </div>
          <button type="button" onClick={downloadCsvTemplate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-surface-container px-4 text-label-lg font-semibold text-on-surface">
            <Download size={17} aria-hidden="true" /> Modèle CSV
          </button>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-end">
          <label className="block min-w-0">
            <span className="mb-1.5 block text-label-lg text-on-surface">Fichier CSV</span>
            <input type="file" accept=".csv,text/csv" onChange={(event) => void handleCsvFile(event)} className="block min-h-14 w-full rounded-lg bg-surface-container-highest px-4 py-3 text-body-lg text-on-surface file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-white" />
            {csvFileName ? <span className="mt-1 block text-label-sm text-on-surface-variant">{csvFileName}</span> : null}
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-label-lg text-on-surface">Fonction par défaut</span>
            <select value={csvDefaultLevel} onChange={(event) => setCsvDefaultLevel(event.target.value as TrainerLevel)} className="min-h-14 w-full rounded-lg bg-surface-container-highest px-5 py-4 text-body-lg text-on-surface">
              {TRAINER_LEVELS.map((level) => <option key={level} value={level}>{TRAINER_LEVEL_LABELS[level]}</option>)}
            </select>
          </label>
        </div>
        {csvRows.length > 0 ? <p className="mt-4 text-body-md text-on-surface">{csvRows.length} ligne{csvRows.length > 1 ? 's' : ''} prête{csvRows.length > 1 ? 's' : ''} à importer.</p> : null}
        {csvErrors.length > 0 ? <div className="mt-4 rounded-lg bg-error/10 p-3 text-label-md text-error"><p className="font-semibold">{csvErrors.length} ligne{csvErrors.length > 1 ? 's' : ''} à corriger ou non importée{csvErrors.length > 1 ? 's' : ''}.</p><ul className="mt-1 list-disc pl-5">{csvErrors.slice(0, 8).map((error) => <li key={error}>{error}</li>)}</ul></div> : null}
        <button type="button" onClick={() => void handleCsvImport()} disabled={csvBusy || csvRows.length === 0} className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50">
          <FileUp size={18} aria-hidden="true" /> {csvBusy ? 'Import en cours...' : 'Envoyer les invitations'}
        </button>
      </section>

      <section className="surface-card p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-label-sm font-semibold uppercase tracking-[0.12em] text-primary">
              Comptes existants
            </p>
            <h2 className="mt-1 text-headline-md text-on-surface">Rôles et fonctions</h2>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Modifiez les droits fonctionnels sans quitter cette page.
            </p>
          </div>
          <Link
            to={APP_ROUTES.ADMIN_REGISTERED_ACCOUNTS}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-surface-container px-4 text-label-lg font-semibold text-on-surface transition hover:bg-surface-container-high"
          >
            Voir les comptes
            <UserRoundCheck size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">Chargement...</p>
          ) : users.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">Aucun utilisateur disponible.</p>
          ) : (
            users.map((managedUser) => (
              <article key={managedUser.id} className="f78-admin-record rounded-lg bg-surface-container-low p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-body-lg font-semibold text-on-surface">
                      {managedUser.displayName}
                    </h3>
                    <p className="break-all text-body-md text-on-surface-variant">{managedUser.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-label-sm text-primary">
                      <Shield size={14} aria-hidden="true" />
                      Accès : {ROLE_LABELS[managedUser.role]}
                    </span>
                    {managedUser.id === user.id ? (
                      <span className="text-label-sm text-on-surface-variant">Compte actuel</span>
                    ) : null}
                  </div>
                </div>

                <TrainerLevelPicker
                  value={managedUser.trainerLevels}
                  disabled={trainerBusy === managedUser.id}
                  compact
                  onChange={(nextValue) => void handleTrainerLevelsChange(managedUser, nextValue)}
                />

                <label className="mt-4 block max-w-xl">
                  <span className="mb-1.5 block text-label-sm text-on-surface-variant">
                    Niveau d’accès
                  </span>
                  <select
                    value={managedUser.role}
                    disabled={roleBusy === managedUser.id}
                    onChange={(event) => void handleRoleChange(
                      managedUser,
                      event.target.value as AppRole,
                    )}
                    className="min-h-14 w-full rounded-lg bg-surface-container-highest px-5 py-4 text-body-lg text-on-surface disabled:opacity-60"
                  >
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {ROLE_LABELS[option.value]} · {option.description}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="mt-3 grid gap-2 text-label-sm text-on-surface-variant md:grid-cols-3">
                  <span>
                    Créé le {managedUser.createdAt ? format(managedUser.createdAt, 'd MMM yyyy', { locale: fr }) : 'n/a'}
                  </span>
                  <span>
                    Dernière connexion {managedUser.lastSignInAt ? format(managedUser.lastSignInAt, 'd MMM yyyy HH:mm', { locale: fr }) : 'jamais'}
                  </span>
                  <span>
                    Email {managedUser.emailConfirmedAt ? 'confirmé' : 'en attente'}
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <Link
        to={APP_ROUTES.ADMIN_EMAIL_DESTINATIONS}
        className="inline-flex items-center gap-2 text-label-lg font-semibold text-primary"
      >
        Gérer les destinataires des formulaires
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}
