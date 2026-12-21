import type { Metadata } from "next";
import "../../home.css";
import "./media.css";
import BackButton from "@/components/Back";
import MediaGrid from "./MediaGrid";
import { getMedia } from "@/lib/api";

export const metadata: Metadata = {
  title: "Media",
  description: "News coverage of plastic pollution in Bangladesh and worldwide.",
};

/**
 * `/media`.
 *
 * A server component now: the coverage list comes from `GET /api/v1/media`
 * rather than a literal in the bundle, so nothing on this page needs to ship
 * JavaScript to render. The old version was `"use client"` and carried eight
 * unused `useState` hooks, five unused icon imports, a `Description` constant
 * nothing rendered, and a `Props` type nothing used.
 */
export default async function MediaPage() {
  const [national, international] = await Promise.all([
    getMedia({ scope: "national" }),
    getMedia({ scope: "international" }),
  ]);

  return (
    <div className="HomeBody">
      <div className="box-container mt-[7vh] bg-[#fcfffc5f]">
        <div className="w-full h-full mb-8">
          <div className="body">
            <div className="back">
              <BackButton />
            </div>

            <div className="contains">
              <div className="media-section">
                <h1 className="media-heading">
                  News coverage of plastic pollution
                </h1>

                <section aria-labelledby="media-national">
                  <h2 id="media-national" className="media-subheading">
                    National
                  </h2>
                  <MediaGrid items={national} />
                </section>

                <section aria-labelledby="media-international">
                  <h2 id="media-international" className="media-subheading">
                    International
                  </h2>
                  <MediaGrid items={international} />
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
