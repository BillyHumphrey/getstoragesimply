function dateOnly(value) {
  if (!value) return undefined;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (value instanceof Date) {
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, "0");
    const d = String(value.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(value);
}

export default {
  layout: "layouts/guide.njk",
  tags: "guides",
  eleventyComputed: {
    schema: (data) => {
      const url = new URL(data.page.url, data.site.url).href;
      const facilities = data.facilities || [];
      const checked = dateOnly(data.updated);
      const itemList = facilities.map((f, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SelfStorage",
          name: f.name,
          url: f.url,
          address: {
            "@type": "PostalAddress",
            streetAddress: f.street,
            addressLocality: f.city || data.city,
            addressRegion: f.state || data.state || "GA",
            postalCode: f.postal,
            addressCountry: "US",
          },
        },
      }));
      const place = [data.city, data.state].filter(Boolean).join(", ");
      const graph = [
        {
          "@type": "Article",
          headline: data.title,
          description: data.description,
          datePublished: dateOnly(data.published) || checked,
          dateModified: checked,
          author: { "@type": "Organization", name: data.site.author },
          publisher: { "@type": "Organization", name: data.site.name },
          mainEntityOfPage: url,
          about: data.schemaAbout || (place ? `Self-storage in ${place}` : "Self-storage in Atlanta and Gwinnett County, Georgia"),
        },
      ];
      if (facilities.length) {
        graph.push({
          "@type": "ItemList",
          name: data.schemaListName || `Self-storage facilities in ${place}`,
          numberOfItems: facilities.length,
          itemListElement: itemList,
        });
      }
      return { "@context": "https://schema.org", "@graph": graph };
    },
  },
};
