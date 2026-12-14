
import { load } from "./api.js";

const API_BASE_URL = "https://v2.api.noroff.dev/social";

const TOKEN = load("token");
const API_KEY = load("apiKey");

const postContainer = document.getElementById("post-container");
const searchInput = document.getElementById("search-input");
const filterSelect = document.getElementById("filter-select");
const feedProfileImage = document.getElementById("feed-profile-image");

let searchTimeout;
let activeController = null;

if (!TOKEN || !API_KEY) {
  window.location.href = "../index.html";
} else if (postContainer) {
  initializeFeed();
}

function initializeFeed() {
  postContainer.classList.add(
    "grid",
    "grid-cols-1",
    "sm:grid-cols-2",
    "lg:grid-cols-3",
    "gap-6",
    "items-stretch"
  );

  loadProfilePicture();
  fetchPosts();

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimeout);

      searchTimeout = setTimeout(() => {
        fetchPosts({
          query: searchInput.value.trim(),
          tag: filterSelect?.value || null,
        });
      }, 350);
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      fetchPosts({
        query: searchInput?.value.trim() || "",
        tag: filterSelect.value || null,
      });
    });
  }
}

async function loadProfilePicture() {
  if (!feedProfileImage) return;

  const profile = load("profile");
  const profileName = profile?.name;

  if (!profileName) {
    console.error("Could not find logged-in profile name.");
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/profiles/${encodeURIComponent(profileName)}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "X-Noroff-API-Key": API_KEY,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.errors?.[0]?.message || "Could not load profile."
      );
    }

    const avatar = result.data?.avatar;

    if (avatar?.url) {
      feedProfileImage.src = avatar.url;
      feedProfileImage.alt =
        avatar.alt || `${profileName}'s profile picture`;
    }
  } catch (error) {
    console.error("Profile picture error:", error);
  }
}

async function fetchPosts({ tag = null, query = null } = {}) {
  if (activeController) {
    activeController.abort();
  }

  activeController = new AbortController();
  const controller = activeController;

  showMessage("Loading posts...");

  let url = `${API_BASE_URL}/posts?_author=true&_comments=true&_reactions=true`;

  if (query) {
    url = `${API_BASE_URL}/posts/search?q=${encodeURIComponent(query)}`;
  } else if (tag) {
    url =
      `${API_BASE_URL}/posts?_tag=${encodeURIComponent(tag)}` +
      "&_author=true&_comments=true&_reactions=true";
  }

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "X-Noroff-API-Key": API_KEY,
      },
      signal: controller.signal,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.errors?.[0]?.message ||
        `Unable to load posts (${response.status}).`
      );
    }

    if (controller !== activeController) return;

    renderPosts(result.data);

  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("Error fetching posts:", error);

    showMessage(
      error.message || "Something went wrong while loading posts.",
      true
    );
  }
}

function renderPosts(posts) {
  postContainer.innerHTML = "";

  if (!Array.isArray(posts) || posts.length === 0) {
    showMessage("No posts found. Try another search or filter.");
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement("article");

    card.className =
      "bg-white border border-gray-100 rounded-2xl shadow-sm " +
      "hover:shadow-lg hover:-translate-y-1 transition-all duration-300 " +
      "overflow-hidden flex flex-col h-full";

    createPostImage(card, post);

    const content = document.createElement("div");
    content.className = "p-5 flex flex-col flex-1";

    const title = document.createElement("h2");
    title.className =
      "text-xl font-bold text-gray-800 mb-3 leading-snug";
    title.textContent = post.title || "Untitled post";

    const description = document.createElement("p");
    description.className =
      "text-gray-600 text-sm leading-relaxed mb-5";
    description.textContent =
      post.body || "No description available.";

    const authorInfo = document.createElement("div");
    authorInfo.className =
      "text-sm text-gray-400 border-t border-gray-100 pt-4 mt-auto";

    const author = post.author?.name || "Unknown author";

    const date = post.created
      ? new Date(post.created).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "";

    authorInfo.textContent = date
      ? `By ${author} · ${date}`
      : `By ${author}`;

    const stats = createPostStats(post);

    const link = document.createElement("a");
    link.href =
      `../html/single-post.html?id=${encodeURIComponent(post.id)}`;

    link.className =
      "inline-flex items-center gap-2 mt-4 text-teal-600 " +
      "font-semibold text-sm hover:text-cyan-700 transition-colors";

    link.textContent = "View post →";

    content.append(
      title,
      description,
      authorInfo,
      stats,
      link
    );

    card.appendChild(content);
    postContainer.appendChild(card);
  });
}

function createPostImage(card, post) {
  const imageUrl = post.media?.url;

  const imageWrapper = document.createElement("div");

  imageWrapper.className =
    "w-full aspect-[4/3] bg-gradient-to-br " +
    "from-teal-50 to-cyan-100 overflow-hidden";

  if (imageUrl) {
    const image = document.createElement("img");

    image.src = imageUrl;
    image.alt = post.media?.alt || post.title || "Post image";

    image.className =
      "w-full h-full object-cover transition-transform " +
      "duration-500 hover:scale-105";

    image.loading = "lazy";

    image.onerror = () => {
      image.remove();
      createImagePlaceholder(imageWrapper);
    };

    imageWrapper.appendChild(image);
  } else {
    createImagePlaceholder(imageWrapper);
  }

  card.appendChild(imageWrapper);
}

function createImagePlaceholder(wrapper) {
  const placeholder = document.createElement("div");

  placeholder.className =
    "w-full h-full flex flex-col items-center justify-center text-teal-600";

  const icon = document.createElement("i");
  icon.className = "fas fa-image text-4xl mb-3";

  const text = document.createElement("span");
  text.className = "text-sm font-medium";
  text.textContent = "No image available";

  placeholder.append(icon, text);
  wrapper.appendChild(placeholder);
}

function createPostStats(post) {
  const stats = document.createElement("div");

  stats.className =
    "flex items-center gap-5 text-sm text-gray-500 mt-4";

  const reactions = document.createElement("span");
  reactions.className = "inline-flex items-center gap-2";

  const heartIcon = document.createElement("i");
  heartIcon.className = "fas fa-heart text-rose-500";

  const reactionNumber = document.createElement("span");
  reactionNumber.textContent = post._count?.reactions ?? 0;

  reactions.append(heartIcon, reactionNumber);

  const comments = document.createElement("span");
  comments.className = "inline-flex items-center gap-2";

  const commentIcon = document.createElement("i");
  commentIcon.className = "fas fa-comment text-teal-500";

  const commentNumber = document.createElement("span");
  commentNumber.textContent = post._count?.comments ?? 0;

  comments.append(commentIcon, commentNumber);

  stats.append(reactions, comments);

  return stats;
}

function showMessage(message, isError = false) {
  postContainer.innerHTML = "";

  const wrapper = document.createElement("div");

  wrapper.className =
    "col-span-full flex flex-col items-center justify-center " +
    "py-16 px-6 text-center";

  const icon = document.createElement("i");

  icon.className = isError
    ? "fas fa-exclamation-circle text-3xl text-rose-400 mb-4"
    : "fas fa-spinner fa-spin text-3xl text-teal-500 mb-4";

  const text = document.createElement("p");

  text.className = isError
    ? "text-rose-600 font-medium"
    : "text-gray-500";

  text.textContent = message;

  wrapper.append(icon, text);
  postContainer.appendChild(wrapper);
}
