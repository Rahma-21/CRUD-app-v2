// Showing the list of posts.

function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createButton(text, className, onClick) {
  const button = createElement("button", text);
  button.type = "button";
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}
//create fav icon
function getFavorites(){
 return JSON.parse(localStorage.getItem("favorites") || "[]");
}
function saveFavorites(favorites){
  localStorage.setItem("favorites", JSON.stringify(favorites))
}

function createPost(post) {
  const item = document.createElement("li");
  const date = new Date(post.createdAt).toLocaleString();
  const info = createElement("small", post.author + " · " + date);

//create fav icon
  const favorites  = getFavorites();
  const isFav = favorites.includes(post.id);
  
  const fav = createButton(isFav ? "★" : "☆","fav-button", ()=> {
        const curFavorites  = getFavorites();
       if(curFavorites.includes(post.id)){
     
          const updateFav = curFavorites.filter((fa) =>{
            return fa !== post.id;
       });
          saveFavorites(updateFav);
       }
      else{
         curFavorites.push(post.id);
         saveFavorites(curFavorites);
           } 
            showPosts()
});

 if(isFav){
      fav.classList.add("active");
       }

  item.append(fav);


  // TODO Step 4: if post.updatedAt is not the same as post.createdAt,
  // add a <span class="edited"> with the text " · edited" to info.
  if(post.updatedAt !== post.createdAt){
    const editedSpan = createElement("span", "edited");
    editedSpan.classList.add("edited");
    info.append(editedSpan);
  }

  item.append(createElement("h3", post.title), createElement("p", post.text), info);

  if (getKeys()[post.id]) {
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      createButton("Edit", "secondary", () => startEdit(post)),
      createButton("Rename", "secondary", () => renamePost(post)),
      createButton("Delete", "danger", () => deletePost(post.id)),
    );
    item.append(actions);
  }

  return item;
}

function renderPosts(posts) {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "";

  if (allPosts.length === 0) {
    statusBox.textContent = "No news yet. Write the first one!";
  } else if (posts.length === 0) {
    statusBox.textContent = "No posts match your filters.";
  }

  // TODO Step 3: set countBox.textContent to "Showing 3 of 12 posts".
  // 3 is posts.length, 12 is allPosts.length. If allPosts is empty, use "".
    countBox.textContent= allPosts.length ? `Showing ${posts.length} of ${allPosts.length}` : '';


  posts.forEach((post) => list.append(createPost(post)));
}

// Takes all posts and returns only the ones to show: search, mine only, sort.
function getVisiblePosts() {
  let posts = [...allPosts];

  // TODO Step 1: keep only the posts whose title includes the search text.
  // Use searchInput.value, trim() and toLowerCase() on both sides.

  // TODO Step 2: sort the posts by createdAt. The value of sortSelect is "newest" or "oldest".

  // TODO Step 3: if mineInput.checked, keep only the posts with a key in getKeys().

  posts = posts.filter(post => { //what we are doing here?--> we want to search the title even if the  user write in lower cass
    const trimmedTitle = post.title.trim().toLowerCase(); // the titles are available in the post trim it and make in lower case
    const trimmedValue = searchInput.value.trim().toLowerCase(); // what the user is wrting trim it and make in lower case
    return trimmedTitle.includes(trimmedValue);
    })
  
    // console.log(sortSelect.value);
   
   if(sortSelect.value === 'newest'){
      posts.sort((a,b)=> new Date (b.createdAt) - new Date (a.createdAt));
    }
    else if(sortSelect.value === 'oldest'){
       posts.sort((a,b)=> new Date (a.createdAt) - new Date(b.createdAt));
    }

  if(mineInput.checked){
   return posts.filter((p)=>getKeys()[p.id]);
  }

  return posts;
}

function showPosts() {
  renderPosts(getVisiblePosts());
}

function showLoading() {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "Loading...";
  countBox.textContent = "";
}

function showError(message) {
  statusBox.className = "error";
  statusBox.textContent = "Error: " + message + " ";
  statusBox.append(createButton("Retry", "secondary", loadPosts));
}

async function loadPosts() {
  showLoading();

  try {
    allPosts = await request("/posts");
    showPosts();
  } catch (error) {
    showError(error.message);
  }
}
