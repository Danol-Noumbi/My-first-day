import { ImageResponse } from "next/og";

/** Vignette affichée quand le lien est partagé (WhatsApp, réseaux sociaux). */
export const alt = "BirthWeather, le ciel du jour de votre naissance";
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
          background: "linear-gradient(160deg, #E6F8FF, #A9E4F7)",
          color: "#0B2A3D",
        }}
      >
        <div style={{ width: 140, height: 140, borderRadius: 70, background: "#E59A3D" }} />
        <div style={{ marginTop: 48, fontSize: 96 }}>BirthWeather</div>
        <div style={{ marginTop: 16, fontSize: 40 }}>Le ciel du jour de votre naissance.</div>
      </div>
    ),
    size,
  );
}