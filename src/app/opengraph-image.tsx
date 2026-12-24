import { ImageResponse } from "next/og";

/** Vignette affichée quand le lien est partagé (WhatsApp, X, LinkedIn, etc.). */
export const alt = "My First Day — La météo et le ciel du jour de votre naissance";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: "linear-gradient(155deg, #F2FBFF 0%, #D9F2FB 48%, #A4DFF5 100%)",
          color: "#0B2A3D",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Halo solaire ambre très subtil en haut à droite */}
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 560,
            height: 560,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(229,154,61,0.22) 0%, rgba(229,154,61,0) 70%)",
          }}
        />

        {/* Halo glace central */}
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -140,
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 70%)",
          }}
        />

        {/* Cadre éditorial ultra-fin */}
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: "1px solid rgba(11, 42, 61, 0.12)",
            borderRadius: 24,
            display: "flex",
          }}
        />

        {/* Emblème Astrolabe / Totem céleste central */}
        <div
          style={{
            position: "relative",
            width: 170,
            height: 170,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Anneau orbital externe */}
          <div
            style={{
              position: "absolute",
              width: 170,
              height: 170,
              borderRadius: "50%",
              border: "1.5px solid rgba(11, 42, 61, 0.22)",
            }}
          />
          {/* Anneau orbital interne ambre */}
          <div
            style={{
              position: "absolute",
              width: 132,
              height: 132,
              borderRadius: "50%",
              border: "1.5px dashed rgba(229, 154, 61, 0.65)",
            }}
          />
          {/* Point orbital */}
          <div
            style={{
              position: "absolute",
              top: 12,
              right: 26,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#E59A3D",
              boxShadow: "0 0 18px rgba(229, 154, 61, 0.7)",
            }}
          />
          {/* Disque central solaire/lunaire */}
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: "50%",
              background: "linear-gradient(145deg, #F7C873 0%, #E59A3D 65%, #C86D1F 100%)",
              boxShadow: "0 12px 32px rgba(229, 154, 61, 0.35)",
            }}
          />
        </div>

        {/* Titre principal */}
        <div
          style={{
            marginTop: 34,
            fontSize: 84,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            color: "#0B2A3D",
          }}
        >
          My First Day
        </div>

        {/* Sous-titre */}
        <div
          style={{
            marginTop: 14,
            fontSize: 32,
            fontWeight: 400,
            color: "rgba(11, 42, 61, 0.78)",
          }}
        >
          Le ciel du jour et de l&apos;heure de votre naissance.
        </div>

        {/* Ligne de détails / piliers du produit */}
        <div
          style={{
            marginTop: 36,
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "10px 26px",
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.55)",
            border: "1px solid rgba(11, 42, 61, 0.1)",
            fontSize: 20,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#1E7EA0",
          }}
        >
          <span>Météo</span>
          <span style={{ color: "#E59A3D" }}>•</span>
          <span>Lune</span>
          <span style={{ color: "#E59A3D" }}>•</span>
          <span>Totem Céleste</span>
        </div>
      </div>
    ),
    size,
  );
}
