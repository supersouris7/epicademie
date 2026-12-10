/**
 * Fausse connexion socket.io pour les tests : enregistre les écouteurs et les messages émis,
 * et permet de simuler les messages du serveur (`fire`).
 *
 * Dans un fichier de test :
 *   vi.mock('socket.io-client', async () => (await import('../testing/fakeSocket.ts')).socketModule);
 */
/** Authentification d'un téléphone invité : fonction appelée à chaque (re)connexion (code de salle et jeton de place). */
export type GuestAuthFn = (give: (data: { guest: { code: string; token?: string } }) => void) => void;

/** Authentification d'une télé : fonction appelée à chaque (re)connexion (jeton d'affichage éventuel). */
export type DisplayAuthFn = (give: (data: { display: { token?: string } }) => void) => void;

export class FakeSocket {
  readonly handlers = new Map<string, (arg: unknown) => void>();
  readonly emitted: [string, unknown][] = [];
  active = true;
  disconnected = false;
  constructor(readonly auth: { readonly profileId: string } | { readonly tv: true } | GuestAuthFn | DisplayAuthFn) {}
  on(event: string, fn: (arg: unknown) => void) {
    this.handlers.set(event, fn);
    return this;
  }
  emit(event: string, arg?: unknown) {
    this.emitted.push([event, arg]);
  }
  disconnect() {
    this.disconnected = true;
  }
  /** Données d'authentification d'un invité, telles que le serveur les recevrait à la connexion. */
  guestAuth(): { code: string; token?: string } | null {
    let sent: { code: string; token?: string } | null = null;
    if (typeof this.auth === 'function') (this.auth as GuestAuthFn)((data) => (sent = data.guest));
    return sent;
  }
  /** Données d'authentification d'une télé, telles que le serveur les recevrait à la connexion. */
  displayAuth(): { token?: string } | null {
    let sent: { token?: string } | null = null;
    if (typeof this.auth === 'function') (this.auth as DisplayAuthFn)((data) => (sent = data.display));
    return sent;
  }
  /** Message reçu du serveur. */
  fire(event: string, arg?: unknown) {
    this.handlers.get(event)?.(arg);
  }
}

/** Connexions ouvertes pendant le test, de la plus ancienne à la plus récente. */
export const sockets: FakeSocket[] = [];

/** Module de remplacement de `socket.io-client`. */
export const socketModule = {
  io: (opts: { auth: { profileId: string } | { tv: true } | GuestAuthFn | DisplayAuthFn }) => {
    const s = new FakeSocket(opts.auth);
    sockets.push(s);
    return s;
  },
};
