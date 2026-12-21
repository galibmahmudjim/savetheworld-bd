import type { MediaItem } from "./media.types.js";

/**
 * Press coverage of plastic pollution.
 *
 * Carried over from the hardcoded array in the old `/media` page. Four data
 * problems came with it, and none of them are fixed by inventing content:
 *
 *  - Four entries all declared `id: 13`, so React rendered them under
 *    duplicate keys. Ids are now slugs.
 *  - Eleven entries were titled "Example Title 5". Where the URL carries the
 *    publisher's own slug, the title is recovered from it. Where the URL is an
 *    opaque id (a BBC topic code, a YouTube video id) the title is `null` and
 *    the client falls back to the publisher's name -- the real title is not
 *    recorded anywhere in this project and is not ours to guess.
 *  - Entry 2's `url` pointed at a JPEG on the publisher's CDN rather than at
 *    the article. The value is preserved as recorded and flagged with `note`;
 *    replacing it needs someone who knows which article was meant.
 *  - Every placeholder thumbnail pointed at `via.placeholder.com`, which no
 *    longer resolves. Those are `null`. YouTube thumbnails are derived from the
 *    video id, which is in the URL.
 */
export const mediaItems: readonly MediaItem[] = [
  {
    id: "dhaka-tribune-where-is-the-solution",
    title: "Plastic pollution: Where is the solution?",
    url: "https://www.dhakatribune.com/bangladesh/312844/plastic-pollution-where-is-the-solution",
    publisher: "Dhaka Tribune",
    kind: "article",
    scope: "national",
    thumbnailUrl:
      "https://ecdn.dhakatribune.net/contents/cache/images/1100x618x1/uploads/dten/2023/06/04/plastic-mehedi.jpeg",
  },
  {
    id: "daily-star-now-or-never",
    title: "The time to beat plastic pollution is now or never",
    url: "https://tds-images.thedailystar.net/sites/default/files/styles/big_202/public/images/2023/06/04/whatsapp_image_2023-06-04_at_2.50.48_pm_4.jpeg",
    publisher: "The Daily Star",
    kind: "article",
    scope: "national",
    thumbnailUrl:
      "https://tds-images.thedailystar.net/sites/default/files/styles/big_202/public/images/2023/06/04/whatsapp_image_2023-06-04_at_2.50.48_pm_4.jpeg",
    note: "Recorded URL points at the article's lead image, not the article. Needs the real link.",
  },
  {
    id: "daily-star-recycles-only-36-percent",
    title: "Bangladesh recycles only 36% plastic waste: experts",
    url: "https://www.thedailystar.net/business/news/bangladesh-recycles-only-36-plastic-waste-experts-3212711",
    publisher: "The Daily Star",
    kind: "article",
    scope: "national",
    thumbnailUrl:
      "https://tds-images.thedailystar.net/sites/default/files/styles/very_big_201/public/images/2023/01/04/plastic_waste_2.jpg",
  },
  {
    id: "new-age-pollution-goes-unabated",
    title: "Plastic pollution goes unabated in Bangladesh",
    url: "https://www.newagebd.net/article/203079/plastic-pollution-goes-unabated-in-bangladesh",
    publisher: "New Age",
    kind: "article",
    scope: "national",
    thumbnailUrl:
      "https://www.newagebd.com/files/records/news/202306/203079_131.jpg",
  },
  {
    id: "dhaka-tribune-sustainable-management",
    title: "Plastic waste needs sustainable management",
    url: "https://www.dhakatribune.com/bangladesh/305930/plastic-waste-needs-sustainable-management",
    publisher: "Dhaka Tribune",
    kind: "article",
    scope: "national",
    thumbnailUrl: null,
  },
  {
    id: "daily-star-private-sector-plastic",
    title: "Private sector plastic is killing our environment",
    url: "https://www.thedailystar.net/opinion/views/closer-look/news/private-sector-plastic-killing-our-environment-3118081",
    publisher: "The Daily Star",
    kind: "article",
    scope: "national",
    thumbnailUrl: null,
  },
  {
    id: "world-bank-multisectoral-approach",
    title:
      "Meeting Bangladesh’s plastic challenge through a multisectoral approach",
    url: "https://www.worldbank.org/en/news/feature/2021/12/23/meeting-bangladesh-s-plastic-challenge-through-a-multisectoral-approach",
    publisher: "World Bank",
    kind: "report",
    scope: "national",
    thumbnailUrl: null,
  },
  {
    id: "undp-beginning-end-plastics-pollution",
    title: "The beginning of the end of plastics pollution",
    url: "https://www.undp.org/blog/beginning-end-plastics-pollution",
    publisher: "UNDP",
    kind: "report",
    scope: "international",
    thumbnailUrl: null,
  },
  {
    id: "unep-beat-plastic-pollution",
    title: "Beat Plastic Pollution",
    url: "https://www.unep.org/interactives/beat-plastic-pollution/",
    publisher: "UN Environment Programme",
    kind: "report",
    scope: "international",
    thumbnailUrl: null,
  },
  {
    id: "cnn-ocean-plastic-pollution-climate",
    title: "Ocean plastic pollution and the climate crisis",
    url: "https://edition.cnn.com/2023/03/08/world/ocean-plastic-pollution-climate-intl/index.html",
    publisher: "CNN",
    kind: "article",
    scope: "international",
    thumbnailUrl: null,
  },
  {
    id: "guardian-plastic-topic",
    title: "Plastics",
    url: "https://www.theguardian.com/environment/plastic",
    publisher: "The Guardian",
    kind: "article",
    scope: "international",
    thumbnailUrl: null,
  },
  {
    id: "bbc-plastic-topic",
    title: null,
    url: "https://www.bbc.com/news/topics/c6lpgw300llt",
    publisher: "BBC News",
    kind: "article",
    scope: "international",
    thumbnailUrl: null,
  },
  {
    id: "youtube-ggh0ptk3vge",
    title: null,
    url: "https://www.youtube.com/watch?v=ggh0Ptk3VGE",
    publisher: "YouTube",
    kind: "video",
    scope: "international",
    thumbnailUrl: "https://i.ytimg.com/vi/ggh0Ptk3VGE/hqdefault.jpg",
  },
  {
    id: "youtube-hqtuwk7cm-y",
    title: null,
    url: "https://www.youtube.com/watch?v=HQTUWK7CM-Y",
    publisher: "YouTube",
    kind: "video",
    scope: "international",
    thumbnailUrl: "https://i.ytimg.com/vi/HQTUWK7CM-Y/hqdefault.jpg",
  },
  {
    id: "youtube-jyljueoclgg",
    title: null,
    url: "https://www.youtube.com/watch?v=jyLjUEOcLgg",
    publisher: "YouTube",
    kind: "video",
    scope: "international",
    thumbnailUrl: "https://i.ytimg.com/vi/jyLjUEOcLgg/hqdefault.jpg",
  },
  {
    id: "youtube-yomf5pbn8dy",
    title: null,
    url: "https://www.youtube.com/watch?v=Yomf5pBN8dY",
    publisher: "YouTube",
    kind: "video",
    scope: "international",
    thumbnailUrl: "https://i.ytimg.com/vi/Yomf5pBN8dY/hqdefault.jpg",
  },
];
