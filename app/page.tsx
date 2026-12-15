export default function Accueil() {
  return (
    <main className="min-h-screen bg-white text-slate-900 p-6">
      <div className="max-w-2xl mx-auto py-16">
        <p className="font-semibold text-blue-700">Institut français du Togo</p>
        <h1 className="text-3xl font-bold mt-2">
          Portail des communautés tech de Lomé
        </h1>
        <p className="mt-4 text-slate-600">
          Centraliser les communautés, suivre les événements et les
          conventions, mesurer l’impact auprès de la jeunesse.
        </p>
        <a href="/connexion" className="inline-block mt-8 rounded-lg bg-blue-700 text-white px-5 py-3">
          Se connecter
        </a>
      </div>
    </main>
  );
}