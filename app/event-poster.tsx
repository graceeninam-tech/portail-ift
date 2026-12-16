import Image from "next/image";
import UiIcon from "./ui-icon";

type Props = {
  src: string | null;
  titre: string;
  communaute: string;
  lienTexte?: string;
};

function urlPublique(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function EventPoster({
  src,
  titre,
  communaute,
  lienTexte = "Ouvrir l’affiche",
}: Props) {
  const affiche = urlPublique(src);

  if (!affiche) {
    return (
      <div
        className="event-poster-fallback"
        role="img"
        aria-label={`Visuel non renseigné pour ${titre}`}
      >
        <span className="event-poster-brand">INSTITUT FRANÇAIS DU TOGO</span>
        <strong>{titre}</strong>
        {communaute && <span className="event-poster-community">{communaute}</span>}
        <span className="event-poster-label">RENDEZ-VOUS</span>
      </div>
    );
  }

  return (
    <a
      className="event-poster-link"
      href={affiche}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${lienTexte} de ${titre} dans un nouvel onglet`}
    >
      <Image
        className="event-banner"
        src={affiche}
        alt={`Affiche : ${titre}`}
        width={960}
        height={540}
        unoptimized
      />
      <span>{lienTexte} <UiIcon name="arrow-up-right" /></span>
    </a>
  );
}
