import { connection } from "next/server";
import { Suspense } from "react";
import { Banner } from "@/components/Bits";
import Gallery from "@/components/Gallery";
import { listUploadedPhotos } from "@/lib/data";
import { GALLERY_CATEGORIES, galleryPhotos } from "@/lib/site";

export const metadata = { title: "Photo Gallery" };

async function AllPhotos() {
  await connection();
  const uploaded = await listUploadedPhotos();
  const photos = [
    ...uploaded.map((p) => ({ src: `/api/files/${p.key}`, caption: p.caption || "School moment", category: p.category })),
    ...galleryPhotos,
  ];
  return <Gallery photos={photos} categories={GALLERY_CATEGORIES} />;
}

export default function GalleryPage() {
  return (
    <>
      <Banner title="Photo Gallery" image="/images/teachers-day-3.jpg" />
      <section className="section">
        <div className="wrap">
          <Suspense fallback={<Gallery photos={galleryPhotos} categories={GALLERY_CATEGORIES} />}>
            <AllPhotos />
          </Suspense>
        </div>
      </section>
    </>
  );
}
