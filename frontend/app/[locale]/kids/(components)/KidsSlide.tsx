"use client";

import type { ReactNode } from "react";
import Image from "next/image";

type Character = "shuddho" | "dipti" | "both";

type Props = {
  eyebrow?: string;
  title: string;
  stat?: string;
  description: string;
  character?: Character;
  /** Places Shuddho on the left and Dipti on the right with copy centered between them. */
  split?: boolean;
  artwork?: { src: string; alt: string };
  badges?: readonly { label: string; tone?: "green" | "amber" | "blue" }[];
  extra?: ReactNode;
};

export default function KidsSlide({
  eyebrow = "Kids’ Corner",
  title,
  stat,
  description,
  character,
  split = false,
  artwork,
  badges,
  extra,
}: Props) {
  const showShuddho = character === "shuddho" || character === "both";
  const showDipti = character === "dipti" || character === "both";

  const copyBlock = (
    <div className={`slide__copy kids-copy${split ? " kids-copy--center" : ""}`}>
      <span className="kids-eyebrow">{eyebrow}</span>

      <h2 className="slide__title kids-title">{title}</h2>

      {stat ? <div className="kids-stat">{stat}</div> : null}

      <p className="kids-desc">{description}</p>

      {badges?.length ? (
        <div className="kids-badges">
          {badges.map((badge) => (
            <span
              key={badge.label}
              className={`kids-badge kids-badge--${badge.tone ?? "amber"}`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      ) : null}

      {extra}
    </div>
  );

  if (split) {
    return (
      <section className="slide">
        <div className="slide__card kids-story-card kids-story-card--split">
          <div className="kids-stage kids-stage--side">
            <div className="kids-char kids-char--shuddho">
              <Image
                src="/images/kids/shuddho.png"
                alt="Shuddho, the Earth Hero"
                width={360}
                height={520}
                className="kids-char__img"
                priority
              />
            </div>
          </div>

          {copyBlock}

          <div className="kids-stage kids-stage--side">
            <div className="kids-char kids-char--dipti">
              <Image
                src="/images/kids/dipti.png"
                alt="Dipti, eco champion"
                width={340}
                height={520}
                className="kids-char__img"
                priority
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="slide">
      <div className="slide__card kids-story-card">
        <div
          className={`kids-stage${
            character === "both" ? " kids-stage--duo" : ""
          }`}
        >
          {artwork ? (
            <div className="kids-char kids-char--artwork">
              <Image
                src={artwork.src}
                alt={artwork.alt}
                width={400}
                height={360}
                className="kids-char__img"
                priority
              />
            </div>
          ) : null}

          {showShuddho ? (
            <div className="kids-char kids-char--shuddho">
              <Image
                src="/images/kids/shuddho.png"
                alt="Shuddho, the Earth Hero"
                width={360}
                height={520}
                className="kids-char__img"
                priority
              />
            </div>
          ) : null}

          {showDipti ? (
            <div className="kids-char kids-char--dipti">
              <Image
                src="/images/kids/dipti.png"
                alt="Dipti, eco champion"
                width={340}
                height={520}
                className="kids-char__img"
                priority
              />
            </div>
          ) : null}
        </div>

        {copyBlock}
      </div>
    </section>
  );
}
