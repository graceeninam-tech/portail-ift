import Image from "next/image";

const assets = [
  { pattern: /\bgdg\b|devfest/i, src: "/gdg.jpg", style: "banner" },
  { pattern: /notion/i, src: "/notion.jpg", style: "poster" },
  { pattern: /pros?.*tech|prostech/i, src: "/prostech.jpg", style: "banner" },
  { pattern: /pycon|python/i, src: "/pycon.jpg", style: "poster" },
  { pattern: /t[\s-]?dev/i, src: "/tdev.jpg", style: "poster" },
];

export default function CommunityImage({ name, context = "" }: { name: string; context?: string }) {
  const search = `${name} ${context}`;
  const asset = assets.find(({ pattern }) => pattern.test(search)) ?? {
    src: "/ift.webp",
    style: "photo",
  };

  return (
    <div className={`community-image community-image--${asset.style}`}>
      <Image
        src={asset.src}
        alt={name}
        fill
        sizes="(max-width: 640px) 90vw, 360px"
        className="community-image-photo"
      />
    </div>
  );
}
