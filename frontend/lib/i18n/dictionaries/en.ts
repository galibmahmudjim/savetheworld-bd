/**
 * English copy, and the shape of every dictionary.
 *
 * `bn.ts` is typed against this, so a missing or misspelled key is a build
 * error rather than a blank space on the page. Add a string here first.
 */
export const en = {
  meta: {
    title: "Save The World, Bangladesh",
    description:
      "A plastic pollution awareness portal developed as a research collaboration between the University of Dhaka and East West University, Bangladesh.",
  },

  common: {
    readMore: "Read more",
    back: "Back",
    loading: "Loading",
    skipToContent: "Skip to content",
    selectLanguage: "Select language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    previousSlide: "Previous slide",
    nextSlide: "Next slide",
    goToSlide: "Go to slide",
  },

  header: {
    eyebrow: "Research & Awareness Initiative",
    tagline: "A Plastic Pollution Awareness Portal",
    logoAlt: "Save The World",
    partnersAlt: "University of Dhaka and East West University",
  },

  footer: {
    explore: "Explore",
    contact: "Contact",
    follow: "Follow",
    department: "Dept. of Genetic Engg., & Biotechnology",
    institution: "University of Dhaka, Bangladesh",
    rights: "Save The World, Bangladesh",
  },

  /** The twelve slides of the landing deck, in order. */
  slides: {
    deckLabel: "Plastic pollution overview",
    intro: {
      title: "Save The World, Bangladesh",
      body: "This portal is dedicated to raising awareness among people from all walks of life about the detrimental effects of plastic pollution on the environment, and it promotes sustainable solutions to reduce plastic waste",
    },
    threat: {
      body: "Plastic pollution poses a serious threat to the environment, wildlife, and human health. It is estimated that by 2050, there will be more plastic in the oceans than fish.",
    },
    waste: {
      inland: "More than 80% of plastic waste ends up inland",
      recycled: "Only around 10% of total world plastic is recycled",
    },
    biodegradable: {
      title: "Plastic is not biodegradable",
      bags: "Plastic bags last for 20 years",
      bottles: "Plastic bottles last for 450 years",
      fishingLine: "Fishing line lasts for 600 years",
    },
    producers: {
      title: "Global Top Plastic Producers",
      china: "China: ~30% of the world’s plastic demand",
      europe: "Europe: ~19% of the world’s plastic demand",
      northAmerica: "North America: 18% of the world’s plastic demand",
      chartTitle: "Plastic production by country",
      chartNote: "Share of global plastic production.",
    },
    covid: {
      title: "COVID-19 & Plastic",
      body: "Around 36 tons of CO₂ gas were emitted from facemask production. In the USA, approximately 89 million medical masks were used per year. The UK used nearly 24 billion masks per year. Dhaka city alone disposed of 3039 tons of hand gloves, 1592 tons of medical masks, and 900 tons of hand sanitiser bottles.",
    },
    rivers: {
      title: "River Pollution Soars from Plastics",
      body: "Rivers in Bangladesh receive 24 times more plastic waste from neighboring countries than what the country itself contributes. This influx poses a serious threat to river ecosystems, waterways, human health, and maritime biodiversity",
    },
    microplastics: {
      title: "Microplastics Facts",
      size: "Plastics below 5 millimetres in size are classified as “microplastics.”",
      body: "Microplastics can enter the human body via ingestion or inhalation, leading to various health issues.",
      oceans: "Over 8 million tons of plastic waste enter the oceans annually",
    },
    warming: {
      body: "Plastic contributes up to 5,000 times more to global warming than carbon dioxide",
    },
    action: {
      title: "Global Action Against Plastic Pollution",
      body: "People throughout the world and our country are not aware of the consequences of plastic pollution. We have to become more aware and create more awareness around us as much as we can so that we can save our environment from plastic pollution and for a better future for the next generation",
      chartTitle: "Plastic industry locations in Bangladesh",
      chartNote: "Share of the country’s plastic industries by location.",
    },
    burden: {
      body: "Primarily, middle-income and low-income countries suffer from the world’s plastic burden",
      chartTitle: "Top plastic polluters in Bangladesh",
      chartNote: "Share of branded plastic waste attributed to each company.",
    },
    recycling: {
      title: "Recycling",
      body: "Includes Waste to Energy (WtE) and waste to products.",
      wte: "WtE: Almost 50% of total plastic waste will be curated by incineration by 2050",
      plan: "Bangladesh government has a National Action Plan: for Reduce, Reuse and Recycle of plastic",
    },
  },

  kids: {
    deckLabel: "Kids’ Corner",
    videoTitle: "শুদ্ধ বাতাস — গল্প ও অ্যানিমেশন",
    videoLead:
      "Watch how Shuddho and Dipti defeat the plastic monster Jangjal and save their river and village!",
    videoFallback: "Your browser does not support HTML5 video.",
  },
};

/** Every dictionary has exactly this shape. */
export type Dictionary = typeof en;
