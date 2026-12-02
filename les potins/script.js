// Base de données simulée des articles
let potins = [
  {
    id: 1,
    title: "Le Bourges Foot 18 brille devant son public !",
    category: "sport",
    content: "Superbe performance de l'équipe locale ce week-end. Les supporters étaient survoltés au stade !",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=80",
    author: "BourgesSport_18",
    date: "Aujourd'hui à 15:30",
    likes: 34,
    dislikes: 1,
    userVote: null,
    comments: [
      {
        id: 101,
        author: "Lucas_BF",
        text: "Match incroyable ! On vise la montée cette année !",
        date: "Il y a 1h",
        replies: []
      }
    ]
  },
  {
    id: 2,
    title: "Coucher de soleil féerique sur la Cathédrale Saint-Étienne",
    category: "blog",
    content: "La lumière de fin de journée sur la façade gothique de notre cathédrale était juste sublime ce soir.",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1548625361-188b0244498a?auto=format&fit=crop&w=1000&q=80",
    author: "Sophie_Photographie",
    date: "Aujourd'hui à 18:45",
    likes: 52,
    dislikes: 0,
    userVote: null,
    comments: []
  }
];

// État de session
let currentUser = null; 
let currentCategory = "tous";
let currentMediaDataUrl = "";
let currentMediaType = "none";

// Éléments du DOM
const btnLogin = document.getElementById("btn-login");
const btnPublier = document.getElementById("btn-publier");
const authModal = document.getElementById("auth-modal");
const closeModal = document.getElementById("close-modal");
const googleLoginForm = document.getElementById("google-login-form");

const userProfileBadge = document.getElementById("user-profile-badge");
const userAvatar = document.getElementById("user-avatar");
const userName = document.getElementById("user-name");

const sectionForm = document.getElementById("section-form");
const closeForm = document.getElementById("close-form");
const potinForm = document.getElementById("potin-form");

const mediaTypeSelect = document.getElementById("potin-media-type");
const mediaImageGroup = document.getElementById("media-image-group");
const mediaVideoGroup = document.getElementById("media-video-group");
const potinImageFileInput = document.getElementById("potin-image-file");
const potinVideoFileInput = document.getElementById("potin-video-file");

const mediaPreviewContainer = document.getElementById("media-preview-container");
const imagePreview = document.getElementById("image-preview");
const videoPreview = document.getElementById("video-preview");
const removePreviewBtn = document.getElementById("remove-preview-btn");

const potinsList = document.getElementById("potins-list");
const categoryTitle = document.getElementById("category-title");
const tabLinks = document.querySelectorAll(".tab-link");
const rechercheInput = document.getElementById("recherche");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxClose = document.getElementById("lightbox-close");

// --- GESTION DE L'AUTHENTIFICATION ---

function updateAuthUI() {
  if (currentUser) {
    btnLogin.textContent = "Déconnexion";
    userProfileBadge.classList.remove("hidden");
    userAvatar.src = currentUser.avatar;
    userName.textContent = currentUser.name;
  } else {
    btnLogin.textContent = "Se connecter";
    userProfileBadge.classList.add("hidden");
  }
}

btnLogin.addEventListener("click", () => {
  if (currentUser) {
    currentUser = null;
    updateAuthUI();
  } else {
    authModal.classList.remove("hidden");
  }
});

closeModal.addEventListener("click", () => authModal.classList.add("hidden"));

// Connexion personnalisée avec nom/e-mail de votre vrai compte
googleLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("google-name").value;
  const email = document.getElementById("google-email").value;

  currentUser = {
    name: name,
    email: email,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0072ff&color=fff&font-size=0.4`
  };
  updateAuthUI();
  authModal.classList.add("hidden");
});

// --- GESTION DU CHOIX PHOTO OU VIDÉO ---

mediaTypeSelect.addEventListener("change", (e) => {
  const type = e.target.value;
  currentMediaType = type;

  mediaImageGroup.classList.toggle("hidden", type !== "image");
  mediaVideoGroup.classList.toggle("hidden", type !== "video");

  resetMediaPreview();
});

// Lecture du fichier Photo
potinImageFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(event) {
      currentMediaDataUrl = event.target.result;
      imagePreview.src = currentMediaDataUrl;
      imagePreview.classList.remove("hidden");
      videoPreview.classList.add("hidden");
      mediaPreviewContainer.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  }
});

// Lecture du fichier Vidéo (avec Blob URL pour éviter les blocages réseau)
potinVideoFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    currentMediaDataUrl = URL.createObjectURL(file);
    videoPreview.src = currentMediaDataUrl;
    videoPreview.classList.remove("hidden");
    imagePreview.classList.add("hidden");
    mediaPreviewContainer.classList.remove("hidden");
  }
});

function resetMediaPreview() {
  currentMediaDataUrl = "";
  potinImageFileInput.value = "";
  potinVideoFileInput.value = "";
  imagePreview.src = "";
  videoPreview.src = "";
  imagePreview.classList.add("hidden");
  videoPreview.classList.add("hidden");
  mediaPreviewContainer.classList.add("hidden");
}

removePreviewBtn.addEventListener("click", resetMediaPreview);

// --- GESTION DE LA PUBLICATION ---

btnPublier.addEventListener("click", () => {
  if (!currentUser) {
    authModal.classList.remove("hidden");
    return;
  }
  sectionForm.classList.remove("hidden");
});

closeForm.addEventListener("click", () => sectionForm.classList.add("hidden"));

potinForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("potin-title").value;
  const category = document.getElementById("potin-category").value;
  const content = document.getElementById("potin-content").value;

  const newArticle = {
    id: Date.now(),
    title: title,
    category: category,
    content: content,
    mediaType: currentMediaDataUrl ? currentMediaType : "none",
    mediaUrl: currentMediaDataUrl,
    author: currentUser.name,
    date: "À l'instant",
    likes: 0,
    dislikes: 0,
    userVote: null,
    comments: []
  };

  potins.unshift(newArticle);

  potinForm.reset();
  mediaTypeSelect.value = "none";
  mediaImageGroup.classList.add("hidden");
  mediaVideoGroup.classList.add("hidden");
  resetMediaPreview();
  sectionForm.classList.add("hidden");

  renderArticles();
});

// --- VOTES ET COMMENTAIRES ---

function handleVote(articleId, voteType) {
  const article = potins.find(p => p.id === articleId);
  if (!article) return;

  if (article.userVote === voteType) {
    if (voteType === 'like') article.likes--;
    if (voteType === 'dislike') article.dislikes--;
    article.userVote = null;
  } else {
    if (article.userVote === 'like') article.likes--;
    if (article.userVote === 'dislike') article.dislikes--;

    if (voteType === 'like') article.likes++;
    if (voteType === 'dislike') article.dislikes++;
    article.userVote = voteType;
  }

  renderArticles();
}

function addComment(event, articleId) {
  event.preventDefault();
  if (!currentUser) {
    authModal.classList.remove("hidden");
    return;
  }

  const input = document.getElementById(`comment-input-${articleId}`);
  const text = input.value.trim();
  if (!text) return;

  const article = potins.find(p => p.id === articleId);
  if (article) {
    article.comments.push({
      id: Date.now(),
      author: currentUser.name,
      text: text,
      date: "À l'instant",
      replies: []
    });
    renderArticles();
  }
}

function toggleReplyForm(commentId) {
  const form = document.getElementById(`reply-form-${commentId}`);
  if (form) form.classList.toggle("hidden");
}

function addReply(event, articleId, commentId) {
  event.preventDefault();
  if (!currentUser) {
    authModal.classList.remove("hidden");
    return;
  }

  const input = document.getElementById(`reply-input-${commentId}`);
  const text = input.value.trim();
  if (!text) return;

  const article = potins.find(p => p.id === articleId);
  const comment = article?.comments.find(c => c.id === commentId);

  if (comment) {
    comment.replies.push({
      id: Date.now(),
      author: currentUser.name,
      text: text,
      date: "À l'instant"
    });
    renderArticles();
  }
}

// --- FILTRES & RECHERCHE ---

tabLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    tabLinks.forEach(l => l.classList.remove("active"));
    link.classList.add("active");

    currentCategory = link.getAttribute("data-category");
    categoryTitle.innerText = currentCategory === "tous" ? "Tous les potins" : `Catégorie : ${link.innerText}`;
    renderArticles();
  });
});

rechercheInput.addEventListener("input", () => renderArticles());

// --- LIGHTBOX (ZOOM PHOTO) ---

function openLightbox(url) {
  lightboxImg.src = url;
  lightbox.classList.remove("hidden");
}

lightboxClose.addEventListener("click", () => lightbox.classList.add("hidden"));

// --- RENDU GLOBAL DES ARTICLES ---

function renderArticles() {
  potinsList.innerHTML = "";
  const query = rechercheInput.value.toLowerCase().trim();

  const filtered = potins.filter(p => {
    const matchCat = currentCategory === "tous" || p.category === currentCategory;
    const matchSearch = p.title.toLowerCase().includes(query) || p.content.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    potinsList.innerHTML = "<p style='padding:20px; text-align:center;'>Aucun potin trouvé.</p>";
    return;
  }

  filtered.forEach(p => {
    const card = document.createElement("article");
    card.className = "article-card";

    let mediaHtml = "";
    if (p.mediaType === "image" && p.mediaUrl) {
      mediaHtml = `
        <div class="article-media-container" onclick="openLightbox('${p.mediaUrl}')">
          <img src="${p.mediaUrl}" alt="Photo potin">
        </div>`;
    } else if (p.mediaType === "video" && p.mediaUrl) {
      // Intégration du lecteur vidéo avec lecture automatique fluide (autoplay + muted + loop)
      mediaHtml = `
        <div class="article-media-container">
          <video controls autoplay muted loop playsinline preload="auto">
            <source src="${p.mediaUrl}">
            Votre navigateur ne supporte pas la lecture de vidéos.
          </video>
        </div>`;
    }

    let commentsHtml = p.comments.map(c => `
      <div class="comment-item">
        <div class="comment-header">
          <span class="comment-author">${c.author}</span>
          <span>${c.date}</span>
        </div>
        <div>${c.text}</div>
        <button class="btn-reply" onclick="toggleReplyForm(${c.id})">💬 Répondre</button>

        <form id="reply-form-${c.id}" class="reply-form hidden" onsubmit="addReply(event, ${p.id}, ${c.id})">
          <input type="text" id="reply-input-${c.id}" placeholder="Répondre..." required>
          <button type="submit" class="btn btn-primary">Envoyer</button>
        </form>

        ${c.replies.map(r => `
          <div class="comment-reply">
            <div class="comment-header">
              <span class="comment-author">${r.author}</span>
              <span>${r.date}</span>
            </div>
            <div>${r.text}</div>
          </div>
        `).join('')}
      </div>
    `).join('');

    card.innerHTML = `
      <div class="article-header">
        <div>
          <h3>${p.title}</h3>
          <small>Par <strong>${p.author}</strong> • ${p.date}</small>
        </div>
        <span class="badge-category">${p.category}</span>
      </div>

      ${mediaHtml}

      <div class="article-body">
        <p>${p.content}</p>
      </div>

      <div class="article-actions">
        <button class="btn-vote ${p.userVote === 'like' ? 'liked' : ''}" onclick="handleVote(${p.id}, 'like')">
          👍 <span>${p.likes}</span>
        </button>
        <button class="btn-vote ${p.userVote === 'dislike' ? 'disliked' : ''}" onclick="handleVote(${p.id}, 'dislike')">
          👎 <span>${p.dislikes}</span>
        </button>
      </div>

      <div class="comments-section">
        <div class="comments-list">${commentsHtml}</div>
        <form class="comment-form" onsubmit="addComment(event, ${p.id})">
          <input type="text" id="comment-input-${p.id}" placeholder="Écrire un commentaire..." required>
          <button type="submit" class="btn btn-primary">Publier</button>
        </form>
      </div>
    `;

    potinsList.appendChild(card);
  });
}

// Initialisation
renderArticles();