import { describe, expect, it } from "vitest";
import { withSocial } from "./page-metadata";

describe("withSocial", () => {
  const meta = withSocial("fr", {
    title: "Pékin - Sinora",
    description: "Capitale impériale",
    alternates: { canonical: "/fr/destinations/pekin" },
  });

  it("reprend titre, description et URL de la page", () => {
    expect(meta.openGraph).toMatchObject({
      title: "Pékin - Sinora",
      description: "Capitale impériale",
      url: "/fr/destinations/pekin",
      siteName: "Sinora",
      locale: "fr",
    });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Pékin - Sinora",
    });
  });

  it("garde une image même quand la page définit son bloc Open Graph", () => {
    const withType = withSocial("zh", {
      title: "北京",
      openGraph: { type: "article" },
    });
    expect(withType.openGraph).toMatchObject({
      type: "article",
      title: "北京",
      images: [{ url: "/zh/opengraph-image", width: 1200, height: 630 }],
    });
  });

  it("partage la photo de la page quand elle existe", () => {
    const withPhoto = withSocial(
      "fr",
      { title: "Cerisiers de Yuyuantan - Sinora" },
      { url: "https://upload.wikimedia.org/a.jpg", alt: "Cerisiers" },
    );
    expect(withPhoto.openGraph).toMatchObject({
      images: [{ url: "https://upload.wikimedia.org/a.jpg", alt: "Cerisiers" }],
    });
    expect(withPhoto.twitter).toMatchObject({
      images: ["https://upload.wikimedia.org/a.jpg"],
    });
  });
});
