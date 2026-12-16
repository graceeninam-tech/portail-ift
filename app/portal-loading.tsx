import Cadre from "./cadre";

export default function PortalLoading({
  titre,
  currentPath,
}: {
  titre: string;
  currentPath: string;
}) {
  return (
    <Cadre titre={titre} currentPath={currentPath}>
      <section className="glass-panel portal-loading-panel" role="status" aria-busy="true">
        <p>Chargement des informations…</p>
        <span className="portal-loading-line" aria-hidden="true" />
        <span className="portal-loading-line portal-loading-line--short" aria-hidden="true" />
        <span className="portal-loading-line portal-loading-line--medium" aria-hidden="true" />
      </section>
    </Cadre>
  );
}
