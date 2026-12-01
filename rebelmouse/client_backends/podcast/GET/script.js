const CONTENT_DELIVERY_DOMAIN = "bonybp.rebelmouse.dev/";
const CONTENT_DELIVERY_API_KEY = "IzS7akY1iQIwqgiDrUj4NP7fwO0VB9lSylLo4GT0wHwvKFVgAKPXvYVmzZfwPxPE";
const CACHE_MAX_AGE_SECONDS = 600;

const DEFAULT_POST_POSITIONS = 4;

/**
 * Parse filter_value:
 *
 * station1/podcasts/morning-show|newest,
 * station1/podcasts/sports-talk|featured
 *
 * Into:
 *
 * [
 *   {
 *     include_sections: "station1/podcasts/morning-show",
 *     order: "newest",
 *     include_tags: null
 *   },
 *   {
 *     include_sections: "station1/podcasts/sports-talk",
 *     order: "newest",
 *     include_tags: "featured"
 *   }
 * ]
 */
function parsePodcastConfigs(value) {
  if (!value || !value.trim()) return [];

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const pipeIndex = item.indexOf("|");

      const sectionPath =
        pipeIndex === -1 ? item.trim() : item.slice(0, pipeIndex).trim();

      const filterValue =
        pipeIndex === -1 ? "newest" : item.slice(pipeIndex + 1).trim();

      if (!sectionPath) return null;

      if (!filterValue || filterValue === "newest") {
        return {
          include_sections: sectionPath,
          order: "newest",
          include_tags: null,
        };
      }

      return {
        include_sections: sectionPath,
        order: "newest",
        include_tags: filterValue,
      };
    })
    .filter(Boolean);
}

async function fetchPodcastPosts(config, limit) {
  const params = new URLSearchParams({
    apiKey: CONTENT_DELIVERY_API_KEY,
    uniqueIdentifier: "posts_root",
    includeFields: "id",
    include_sections: config.include_sections,
    order: config.order || "newest",
    limit: limit.toString(),
    offset: "0",
  });

  if (config.include_tags) {
    params.set("include_tags", config.include_tags);
  }

  const url = `https://${CONTENT_DELIVERY_DOMAIN}/r/content-delivery-api/api/v2/posts?${params.toString()}`;

  console.log("[get_podcast_posts] config:", JSON.stringify(config));
  console.log("[get_podcast_posts] fetching URL:", url);

  const apiResponse = await fetch(url);
  const responseText = await apiResponse.text();

  if (!apiResponse.ok) {
    throw new Error(`CDAPI error: ${apiResponse.status} — ${responseText}`);
  }

  const apiData = JSON.parse(responseText);

  return Array.isArray(apiData) ? apiData : apiData.data || [];
}

async function main(input) {
  console.log("[get_podcast_posts] input:", JSON.stringify(input));

  const filterValue = input?.query?.filter_value;

  if (!filterValue) {
    return {
      status: 400,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        error: "Missing filter_value in query",
      }),
    };
  }

  const podcastConfigs = parsePodcastConfigs(filterValue);

  if (podcastConfigs.length === 0) {
    return {
      status: 400,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        error: "No valid podcast paths found in filter_value",
      }),
    };
  }

  try {
    let dataList = [];

    /**
     * If only one podcast path is provided:
     * fill all 4 post positions from that same podcast.
     */
    if (podcastConfigs.length === 1) {
      dataList = await fetchPodcastPosts(
        podcastConfigs[0],
        DEFAULT_POST_POSITIONS
      );
    } else {
      /**
       * If multiple podcast paths are provided:
       * return one post per configured path.
       */
      const configsToUse = podcastConfigs.slice(0, DEFAULT_POST_POSITIONS);

      const results = await Promise.all(
        configsToUse.map((config) => fetchPodcastPosts(config, 1))
      );

      dataList = results
        .map((posts) => posts[0])
        .filter(Boolean);
    }

    const hits = dataList.map((item) => ({
      _id: item.id.toString(),
    }));

    console.log(`[get_podcast_posts] returning ${hits.length} hits`);

    return {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": `public, max-age=${CACHE_MAX_AGE_SECONDS}`,
        "surrogate-control":
          "max-age=600, stale-while-revalidate=2592000, stale-if-error=87600",
      },
      body: JSON.stringify({
        hits: {
          hits,
        },
      }),
    };
  } catch (error) {
    console.log("[get_podcast_posts] ERROR:", error.message);

    return {
      status: 500,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        error: error.message || "Something went wrong.",
      }),
    };
  }
}