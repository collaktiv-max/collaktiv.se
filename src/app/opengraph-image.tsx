import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Bilden som visas när någon delar en länk till collaktiv.se.
export const alt = "Collaktiv – bli belönad för ditt hållbara val";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PRIMARY = "#166849";
const INK = "#0f2a1f";
const MUTED = "#5b7168";
const ACCENT = "#8fd34f";

export default async function Image() {
  const [semibold, extrabold] = await Promise.all(
    ["600", "800"].map((w) =>
      readFile(join(process.cwd(), `assets/fonts/montserrat-latin-${w}-normal.woff`)),
    ),
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(160deg, #f2faf7 0%, #ffffff 70%)",
        fontFamily: "Montserrat",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -120,
          right: -80,
          width: 420,
          height: 420,
          borderRadius: 9999,
          background: ACCENT,
          opacity: 0.25,
        }}
      />
      <div style={{ display: "flex", fontSize: 34, fontWeight: 800, color: PRIMARY }}>
        COLLAKTIV
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: 84,
            fontWeight: 800,
            color: INK,
            lineHeight: 1.05,
            letterSpacing: -2,
            maxWidth: 900,
          }}
        >
          Bli belönad för ditt&nbsp;<span style={{ color: PRIMARY }}>hållbara val</span>
        </div>
        <div
          style={{ display: "flex", marginTop: 28, fontSize: 34, fontWeight: 600, color: MUTED }}
        >
          Åk kollektivt och få rabatter hos lokala företag.
        </div>
      </div>

      {/* Linjen med hållplatser, som på startsidan */}
      <div style={{ display: "flex", alignItems: "center" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 9999,
                border: `7px solid ${PRIMARY}`,
                background: i === 3 ? ACCENT : "white",
              }}
            />
            {i < 3 && <div style={{ width: 150, height: 7, background: PRIMARY }} />}
          </div>
        ))}
        <div
          style={{
            display: "flex",
            marginLeft: "auto",
            fontSize: 30,
            fontWeight: 800,
            color: PRIMARY,
          }}
        >
          collaktiv.se
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Montserrat", data: semibold, weight: 600, style: "normal" },
        { name: "Montserrat", data: extrabold, weight: 800, style: "normal" },
      ],
    },
  );
}
