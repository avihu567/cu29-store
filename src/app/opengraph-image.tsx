// Share preview (og:image) for every page: the CU29 bottle family on white,
// with the brand line. Generated at build time; the source photo is used as is.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "CU29 – בקבוקי נחושת טהורה 99.9%";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), "public/images/products/lifestyle-family-5.jpg"), "base64");
  const mark = await readFile(join(process.cwd(), "public/brand/cu29-mark.png"), "base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FFFFFF",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            width: 520,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 64px",
            background: "#FBF9F7",
            color: "#4A3226",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
          <img src={`data:image/png;base64,${mark}`} height={64} alt="" style={{ objectFit: "contain", alignSelf: "flex-start" }} />
          <div style={{ marginTop: 40, fontSize: 60, lineHeight: 1.05, display: "flex", flexDirection: "column" }}>
            <span>Pure Flow.</span>
            <span style={{ color: "#B5785C" }}>Pure Metal.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 24, letterSpacing: 4, color: "#2F5233" }}>99.9% PURE COPPER</div>
          <div style={{ marginTop: 10, fontSize: 22, color: "#6E5B51" }}>cu29ritual.com</div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
          <img
            src={`data:image/jpeg;base64,${photo}`}
            width={640}
            height={480}
            alt=""
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
    ),
    size,
  );
}
