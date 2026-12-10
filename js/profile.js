import { load, save } from "./api.js";

const API_BASE = "https://v2.api.noroff.dev/social";

const token = load("token");
const apiKey = load("apiKey");
const savedProfile = load("profile");

const form = document.getElementById("post-form");
const titleInput = document.getElementById("post-title");
const bodyInput = document.getElementById("post-body");
const mediaInput = document.getElementById("post-media");

const userPostsContainer = document.getElementById("user-posts");
const formTitle = document.getElementById("form-title");
const cancelBtn = document.getElementById("cancel-edit");
const showPostFormBtn = document.getElementById("show-post-form-btn");

const usernameElement = document.getElementById("username");
const emailElement = document.getElementById("email");
const profileImg = document.getElementById("profileImg");
const profileBio = document.getElementById("profileBio");

const noResults = document.getElementById("noResults");
const logoutBtn = document.getElementById("logout-btn");

const followersCount = document.getElementById("followersCount");
const followingCount = document.getElementById("followingCount");
const followButton = document.getElementById("followButton");
const userPostCount = document.getElementById("user-post-count");

const popup = document.getElementById("popup");
const editPostTitle = document.getElementById("editPostTitle");
const editPostBody = document.getElementById("editPostBody");
const editPostMedia = document.getElementById("editPostMedia");
const closePopupBtn = document.getElementById("closePopupBtn");
const savePostBtn = document.getElementById("savePostBtn");
const deletePostBtn = document.getElementById("deletePostBtn");

const editProfileBtn = document.getElementById("edit-profile-btn");
const editProfileModal = document.getElementById("editProfileModal");
const editProfileForm = document.getElementById("editProfileForm");
const editBio = document.getElementById("editBio");
const editAvatarUrl = document.getElementById("editAvatarUrl");
const editAvatarAlt = document.getElementById("editAvatarAlt");
const closeProfileModal = document.getElementById("closeProfileModal");
const cancelProfileEdit = document.getElementById("cancelProfileEdit");
const profileEditError = document.getElementById("profileEditError");
const saveProfileBtn = document.getElementById("saveProfileBtn");

let loggedInUserName = savedProfile?.name || null;
let editingPostId = null;
let currentPosts = [];
let currentAvatarUrl = "";
let currentAvatarAlt = "";
let currentBio = "";

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            "X-Noroff-API-Key": apiKey,
            ...options.headers,
        },
    });

    if (response.status === 204) {
        return null;
    }

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            result?.errors?.[0]?.message ||
            result?.message ||
            `Request failed: ${response.status}`;

        throw new Error(message);
    }

    return result?.data;
}

async function fetchProfile() {
    if (!loggedInUserName) {
        throw new Error("Profile information is missing. Please log in again.");
    }

    const profile = await apiRequest(
        `${API_BASE}/profiles/${encodeURIComponent(loggedInUserName)}`
    );

    if (!profile) {
        throw new Error("Could not load profile information.");
    }

    loggedInUserName = profile.name;

    usernameElement.textContent = profile.name || "User";
    emailElement.textContent = profile.email || "";

    currentAvatarUrl = profile.avatar?.url || "";
    currentAvatarAlt = profile.avatar?.alt || "Profile picture";
    currentBio = profile.bio || "";

    profileImg.src = currentAvatarUrl || "../images/profile.png";
    profileImg.alt = currentAvatarAlt;

    if (profileBio) {
        profileBio.textContent = currentBio;
        profileBio.classList.toggle("hidden", !currentBio);
    }

    followersCount.textContent = profile._count?.followers ?? 0;
    followingCount.textContent = profile._count?.following ?? 0;

    if (followButton) {
        followButton.classList.add("hidden");
    }

    save("profile", {
        ...savedProfile,
        ...profile,
    });

    await fetchUserPosts();
}

async function fetchUserPosts() {
    const posts = await apiRequest(
        `${API_BASE}/profiles/${encodeURIComponent(loggedInUserName)}/posts`
    );

    currentPosts = Array.isArray(posts) ? posts : [];

    if (userPostCount) {
        userPostCount.textContent = currentPosts.length;
    }

    renderUserPosts(currentPosts);
}

function renderUserPosts(posts) {
    userPostsContainer.innerHTML = "";

    if (!posts.length) {
        noResults.classList.remove("hidden");
        return;
    }

    noResults.classList.add("hidden");

    posts.forEach(post => {
        const card = document.createElement("article");

        card.className =
            "bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition";

        if (post.media?.url) {
            const image = document.createElement("img");
            image.src = post.media.url;
            image.alt = post.media.alt || "Post image";
            image.loading = "lazy";
            image.className = "w-full h-56 object-cover";
            card.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className =
                "w-full h-40 bg-gradient-to-br from-teal-50 to-cyan-100 flex items-center justify-center";

            const placeholderIcon = document.createElement("i");
            placeholderIcon.className =
                "fa-regular fa-image text-4xl text-teal-400";

            placeholder.appendChild(placeholderIcon);
            card.appendChild(placeholder);
        }

        const content = document.createElement("div");
        content.className = "p-5 flex flex-col flex-1";

        const title = document.createElement("h3");
        title.className =
            "text-lg font-bold text-slate-900 mb-2";
        title.textContent = post.title || "Untitled post";

        const body = document.createElement("p");
        body.className =
            "text-slate-600 text-sm whitespace-pre-wrap flex-1";
        body.textContent = post.body || "";

        const date = document.createElement("p");
        date.className = "text-xs text-slate-400 mt-4";

        if (post.created) {
            date.textContent = new Date(post.created).toLocaleDateString();
        }

        const actions = document.createElement("div");
        actions.className = "flex gap-2 mt-4 pt-4 border-t border-slate-100";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.innerHTML = '<i class="fa-solid fa-pen mr-2"></i>Edit';
        editButton.className =
            "px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition";

        editButton.addEventListener("click", () => {
            startEdit(post.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash mr-2"></i>Delete';
        deleteButton.className =
            "px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition";

        deleteButton.addEventListener("click", () => {
            deletePost(post.id);
        });

        actions.append(editButton, deleteButton);
        content.append(title, body, date, actions);
        card.appendChild(content);

        userPostsContainer.appendChild(card);
    });
}

showPostFormBtn.addEventListener("click", () => {
    form.classList.toggle("hidden");

    const isHidden = form.classList.contains("hidden");

    showPostFormBtn.innerHTML = isHidden
        ? '<i class="fa-solid fa-plus"></i> Create post'
        : '<i class="fa-solid fa-xmark"></i> Close form';

    if (isHidden) {
        resetPostForm();
    }
});

function resetPostForm() {
    form.reset();
    form.classList.add("hidden");
    cancelBtn.classList.add("hidden");

    formTitle.textContent = "Create a new post";

    showPostFormBtn.innerHTML =
        '<i class="fa-solid fa-plus"></i> Create post';
}

cancelBtn.addEventListener("click", resetPostForm);

form.addEventListener("submit", async event => {
    event.preventDefault();

    const newPost = {
        title: titleInput.value.trim(),
        body: bodyInput.value.trim(),
    };

    if (mediaInput.value.trim()) {
        newPost.media = {
            url: mediaInput.value.trim(),
            alt: "Post image",
        };
    }

    try {
        await apiRequest(`${API_BASE}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(newPost),
        });

        resetPostForm();
        await fetchUserPosts();

    } catch (error) {
        alert(`Could not create post: ${error.message}`);
    }
});

async function startEdit(postId) {
    try {
        const post = await apiRequest(`${API_BASE}/posts/${postId}`);

        if (!post) {
            throw new Error("Post could not be found.");
        }

        editingPostId = postId;

        editPostTitle.value = post.title || "";
        editPostBody.value = post.body || "";
        editPostMedia.value = post.media?.url || "";

        popup.classList.remove("hidden");

    } catch (error) {
        alert(`Could not open post: ${error.message}`);
    }
}

function closePopup() {
    popup.classList.add("hidden");
    editingPostId = null;
}

closePopupBtn.addEventListener("click", closePopup);

savePostBtn.addEventListener("click", async () => {
    if (!editingPostId) return;

    const updatedPost = {
        title: editPostTitle.value.trim(),
        body: editPostBody.value.trim(),
        media: editPostMedia.value.trim()
            ? {
                url: editPostMedia.value.trim(),
                alt: "Post image",
            }
            : null,
    };

    try {
        await apiRequest(`${API_BASE}/posts/${editingPostId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedPost),
        });

        closePopup();
        await fetchUserPosts();

    } catch (error) {
        alert(`Could not update post: ${error.message}`);
    }
});

async function deletePost(postId) {
    const confirmed = confirm("Are you sure you want to delete this post?");

    if (!confirmed) return;

    try {
        await apiRequest(`${API_BASE}/posts/${postId}`, {
            method: "DELETE",
        });

        closePopup();
        await fetchUserPosts();

    } catch (error) {
        alert(`Could not delete post: ${error.message}`);
    }
}

deletePostBtn.addEventListener("click", async () => {
    if (!editingPostId) return;

    await deletePost(editingPostId);
});

function openProfileEditor() {
    editBio.value = currentBio;
    editAvatarUrl.value = currentAvatarUrl;
    editAvatarAlt.value = currentAvatarAlt;

    profileEditError.textContent = "";
    profileEditError.classList.add("hidden");

    editProfileModal.classList.remove("hidden");
}

function closeProfileEditor() {
    editProfileModal.classList.add("hidden");
    editProfileForm.reset();

    profileEditError.textContent = "";
    profileEditError.classList.add("hidden");
}

editProfileBtn.addEventListener("click", openProfileEditor);
closeProfileModal.addEventListener("click", closeProfileEditor);
cancelProfileEdit.addEventListener("click", closeProfileEditor);

editProfileForm.addEventListener("submit", async event => {
    event.preventDefault();

    const newBio = editBio.value.trim();
    const newAvatarUrl = editAvatarUrl.value.trim();
    const newAvatarAlt = editAvatarAlt.value.trim();

    if (newBio.length > 160) {
        profileEditError.textContent =
            "Your bio must be shorter than 160 characters.";
        profileEditError.classList.remove("hidden");
        return;
    }

    if (!newAvatarUrl) {
        profileEditError.textContent =
            "Please enter a profile picture URL.";
        profileEditError.classList.remove("hidden");
        return;
    }

    saveProfileBtn.disabled = true;
    saveProfileBtn.textContent = "Saving...";

    try {
        const updatedProfile = await apiRequest(
            `${API_BASE}/profiles/${encodeURIComponent(loggedInUserName)}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    bio: newBio,
                    avatar: {
                        url: newAvatarUrl,
                        alt: newAvatarAlt || "Profile picture",
                    },
                }),
            }
        );

        if (updatedProfile) {
            currentBio = updatedProfile.bio || "";
            currentAvatarUrl = updatedProfile.avatar?.url || newAvatarUrl;
            currentAvatarAlt =
                updatedProfile.avatar?.alt || newAvatarAlt || "Profile picture";

            save("profile", {
                ...savedProfile,
                ...updatedProfile,
            });
        }

        await fetchProfile();
        closeProfileEditor();

    } catch (error) {
        profileEditError.textContent = error.message;
        profileEditError.classList.remove("hidden");

    } finally {
        saveProfileBtn.disabled = false;
        saveProfileBtn.textContent = "Save changes";
    }
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("apiKey");
    localStorage.removeItem("profile");

    window.location.href = "../index.html";
});

async function init() {
    if (!token || !apiKey) {
        alert("You must be logged in.");
        window.location.href = "../index.html";
        return;
    }

    try {
        await fetchProfile();

    } catch (error) {
        console.error("Profile error:", error);
        alert(error.message);
    }
}

init();
