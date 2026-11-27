import { COPY, t } from './lib/i18n';
import { DEFAULT_LANG } from './lib/constants';

export function App() {
  const copy = t(DEFAULT_LANG);
  return (
    <main className="mx-auto max-w-[720px] p-6">
      <h1 className="text-2xl font-bold">{copy.appName}</h1>
      <p className="mt-2">{COPY.hi.tagline}</p>
    </main>
  );
}
