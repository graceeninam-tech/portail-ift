"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import UiIcon from "./ui-icon";

type ChoixInstallation = { outcome: "accepted" | "dismissed"; platform: string };

type EvenementInstallation = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<ChoixInstallation>;
};

function estEvenementInstallation(event: Event): event is EvenementInstallation {
  return "prompt" in event && "userChoice" in event;
}

function suivreModeInstalle(callback: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function lireModeInstalle() {
  const navigatorAvecEtat = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches ||
    navigatorAvecEtat.standalone === true;
}

function lireModeInstalleServeur() {
  return false;
}

export default function InstallAppButton() {
  const [evenement, setEvenement] = useState<EvenementInstallation | null>(null);
  const [installationConfirmee, setInstallationConfirmee] = useState(false);
  const [afficherAide, setAfficherAide] = useState(false);
  const [consigne, setConsigne] = useState("");
  const modeInstalle = useSyncExternalStore(
    suivreModeInstalle,
    lireModeInstalle,
    lireModeInstalleServeur,
  );
  const dejaInstallee = modeInstalle || installationConfirmee;

  useEffect(() => {
    function recevoirEvenement(event: Event) {
      if (!estEvenementInstallation(event)) return;
      event.preventDefault();
      setEvenement(event);
    }

    function installationTerminee() {
      setInstallationConfirmee(true);
      setAfficherAide(false);
    }

    window.addEventListener("beforeinstallprompt", recevoirEvenement);
    window.addEventListener("appinstalled", installationTerminee);
    return () => {
      window.removeEventListener("beforeinstallprompt", recevoirEvenement);
      window.removeEventListener("appinstalled", installationTerminee);
    };
  }, []);

  async function installer() {
    if (dejaInstallee) return;
    if (!evenement) {
      const agent = navigator.userAgent;
      const appareilApple = /iPad|iPhone|iPod/.test(agent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (appareilApple) {
        setConsigne("Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».");
      } else if (/Android/i.test(agent)) {
        setConsigne("Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
      } else {
        setConsigne("Dans le menu de votre navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
      }
      setAfficherAide(true);
      return;
    }

    try {
      await evenement.prompt();
      const choix = await evenement.userChoice;
      setEvenement(null);
      if (choix.outcome === "accepted") {
        setInstallationConfirmee(true);
        setAfficherAide(false);
      } else {
        setConsigne("Vous pourrez l’installer plus tard depuis le menu de votre navigateur.");
        setAfficherAide(true);
      }
    } catch {
      setEvenement(null);
      setConsigne("L’installation directe n’a pas pu s’ouvrir. Utilisez le menu de votre navigateur pour l’installer.");
      setAfficherAide(true);
    }
  }

  return (
    <div className="install-app">
      <button
        className="install-app-button"
        type="button"
        onClick={installer}
        disabled={dejaInstallee}
        aria-expanded={afficherAide}
      >
        {dejaInstallee ? "Application déjà installée" : "Installer l’app"}
        <UiIcon name="arrow-down" size={15} />
      </button>
      {afficherAide && <p className="install-app-help" role="status">{consigne}</p>}
    </div>
  );
}
