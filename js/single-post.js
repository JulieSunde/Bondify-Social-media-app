import { load } from "./api.js";

const postContainer = document.getElementById("post-details");

const params = new URLSearchParams(window.location.search);
const postId = params.get("id");

const token = load("token");
const apiKey = load("apiKey");

if (!token || !apiKey) {
  alert("You must be logged in to view posts.");
  window.location.href = "../index.html";
} else if (!postId) {
  postContainer.innerHTML = `
    <p class="text-red-500">No post ID was provided.</p>
  `;
} else {
  fetchPost(postId);
}

async function fetchPost(id) {
  const url = `https://v2.api.noroff.dev/social/posts/${encodeURIComponent(id)}?_author=true&_comments=true&_reactions=true`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Noroff-API-Key": apiKey,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error("API error:", response.status, errorData);
      throw new Error(`Could not load post. Status: ${response.status}`);
    }

    const { data } = await response.json();

    if (!data) {
      throw new Error("No post data was returned.");
    }

    displayPost(data);
  } catch (error) {
    console.error("Error fetching post:", error);

    postContainer.innerHTML = `
      <p class="text-center text-red-500">
        Could not fetch the post. Please try again.
      </p>
    `;
  }
}

function displayPost(post) {
  const {
    title,
    body,
    media,
    created,
    author,
    comments = [],
    reactions = [],
    _count = {},
  } = post;

  const reactionCount = _count.reactions ?? reactions.length;
  const commentCount = _count.comments ?? comments.length;

  postContainer.innerHTML = `
    <article class="bg-white rounded-xl shadow-md p-6">
      <h2 class="text-2xl font-bold mb-3">
        ${title || "Untitled post"}
      </h2>

      <p class="text-sm text-gray-500">
        Written by ${author?.name || "Unknown author"}
        – ${created ? new Date(created).toLocaleString() : ""}
      </p>

      ${
        media?.url
          ? `
            <img
              src="${media.url}"
              alt="${media.alt || "Post image"}"
              class="w-full max-w-md max-h-80 mx-auto rounded-lg mt-5 object-cover"
            />
          `
          : ""
      }

      <p class="mt-5 whitespace-pre-line">${body || ""}</p>

      <div class="mt-6">
        <h3 class="font-semibold">
          Reactions (${reactionCount}):
        </h3>

        <div class="flex flex-wrap gap-3 mt-2">
          ${
            reactions.length
              ? reactions
                  .map(
                    (reaction) =>
                      `<span>${reaction.symbol} (${reaction.count})</span>`
                  )
                  .join("")
              : "<span>No reactions yet.</span>"
          }
        </div>
      </div>

      <div class="mt-6">
        <h3 class="font-semibold">
          Comments (${commentCount}):
        </h3>

        <ul class="space-y-3 mt-3">
          ${
            comments.length
              ? comments
                  .map(
                    (comment) => `
                      <li class="border border-gray-200 p-3 rounded-lg">
                        <p>
                          <strong>${comment.author?.name || "Unknown user"}</strong>:
                          ${comment.body || ""}
                        </p>
                        <p class="text-sm text-gray-500 mt-1">
                          ${
                            comment.created
                              ? new Date(comment.created).toLocaleString()
                              : ""
                          }
                        </p>
                      </li>
                    `
                  )
                  .join("")
              : "<li>No comments yet.</li>"
          }
        </ul>
      </div>

      <a
        href="../feed/index.html"
        class="inline-block mt-8 text-teal-600 hover:text-teal-800 font-medium"
      >
        ← Back to feed
      </a>
    </article>
  `;
}
