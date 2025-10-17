
const STORAGE_KEY = "posts-lists";


const postsEl = document.getElementById("posts");        
const form = document.getElementById("postForm");        
const nameInput = document.getElementById("nameInput");  
const titleInput = document.getElementById("titleInput"); 
const contentInput = document.getElementById("contentInput"); 


document.getElementById("year").textContent = new Date().getFullYear("sv-SE");

// ladda in alla posts
function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;          
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : []; 
  } catch(error) {
    // Om JSON är trasig eller något annat fel inträffar returnera inget
    console.error(error.message);
    return null;
  }
}

// sparar inlägget loc
function savePosts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); 
  } catch (error) {
    console.error("Kunde inte spara inlägg:", error.message);
  }
}


let posts = loadPosts() ?? [];

// 
function renderPosts() {
  // Rensa hela containern 
  postsEl.innerHTML = "";

  // Loopa igenom alla. skapa element och lägger till antalet items i posts
  posts.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card post";

    // Titel
    const titleEl = document.createElement("h2");
    titleEl.textContent = p.title;

    // författare + datum
    const metaEl = document.createElement("p");
    metaEl.className = "meta";
    metaEl.textContent = `${p.author} • ${p.date}`;
    

    // Själva contenten i inlägget
    const contentEl = document.createElement("p");
    contentEl.textContent = p.content;

    // Ta bort-knapp för inlägg
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn danger";
    removeBtn.textContent = "Ta bort inlägg";
    removeBtn.addEventListener("click", () => {
      if (!confirm("Vill du ta bort detta inlägg?")) return;

      // Filtrera bort aktuella inlägget
      posts = posts.filter((x) => x.id !== p.id);

      // Spara förändringen
      savePosts();
      renderPosts();
    });

    // Kommentar-del för inlägget
    const commentsWrap = document.createElement("section");
    commentsWrap.className = "comments";

    // Rubrik med antal kommentarer
    const commentsTitle = document.createElement("h3");
    commentsTitle.textContent = `Kommentarer (${p.comments.length})`;

    // Lista med alla kommentarer
    const list = document.createElement("ul");
    list.className = "comment-list";

    // hämtar all kommentarer och skapar element
    p.comments.forEach((c) => {
      const li = document.createElement("li");
      li.className = "comment";

      // namn
      const head = document.createElement("div");
      head.className = "comment-head";
      head.textContent = `${c.author || "Anonym"} • ${c.date}`;

      // kommentarer
      const body = document.createElement("p");
      body.textContent = c.text;

      // Ta bort enskild kommentar
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn link small";
      del.textContent = "Ta bort";
      del.addEventListener("click", () => {

        // Hitta inlägget och filtrera bort kommentaren
        const post = posts.find((x) => x.id === p.id);
        post.comments = post.comments.filter((y) => y.id !== c.id);

        // Spara och gör om 
        savePosts();
        renderPosts();
      });

      // Lägg ihop elementen och lägg till i listan
      li.append(head, body, del);
      list.appendChild(li);
    });

    // lägga till en ny kommentar
    const commentForm = document.createElement("form");
    commentForm.className = "comment-form";

    // Namnfält för kommentaren
    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Namn";
    const nameField = document.createElement("input");
    nameField.placeholder = "Ditt namn";
    nameField.name = "commentName";

    // Textfält för kommentaren
    const textLabel = document.createElement("label");
    textLabel.textContent = "Kommentar";
    const textField = document.createElement("textarea");
    textField.placeholder = "Skriv en kommentar...";
    textField.name = "commentText";
    textField.required = true; // Måste fyllas i

    // Skicka-knapp
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn";
    submit.textContent = "Lägg till kommentar";

    // Lägg fälten i formuläret
    commentForm.append(nameLabel, nameField, textLabel, textField, submit);

    // Hantering när någon skickar en kommentar
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const author = nameField.value.trim() || "Anonym";
      const text = textField.value.trim();
      if (!text) return; 

      // Hitta inlägget och lägg till kommentaren överst
      const post = posts.find((x) => x.id === p.id);
      post.comments.unshift({
        id: crypto.randomUUID(),
        author,
        text,
        date: new Date().toLocaleString("sv-SE"),
      });

      
      savePosts();
      renderPosts();
    });

    // Lägg ihop kommentarsektionen
    commentsWrap.append(commentsTitle, list, commentForm);

  
    card.append(titleEl, metaEl, contentEl, commentsWrap, removeBtn); 
    postsEl.appendChild(card); 
  });
}

// Skapa nytt inlägg hantera submit från huvudformuläret
form.addEventListener("submit", (e) => {
  e.preventDefault();

  
  const title = titleInput.value.trim();
  const author = nameInput.value.trim() || "Anonym";
  const content = contentInput.value.trim();

  // om innehåll saknas
  if (!title || !content) return;

  // Lägg till nytt inlägg överst
  posts.unshift({
    id: crypto.randomUUID(),
    title,
    author,
    date: new Date().toLocaleString("sv-SE"),
    content,
    comments: [],
  });

  // Spara, nollställ formuläret 
  savePosts();
  form.reset();
  renderPosts();
});

//Första rendering när sidan laddas 
renderPosts();
