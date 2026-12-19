// The form and the buttons of a post: publish, edit, rename, delete.

async function submitForm(event) {
  event.preventDefault();

  submitButton.disabled = true;
  formMessage.textContent = "";

  const author = authorInput.value;
  const title = titleInput.value;
  const text = textInput.value;

  try {
    if (editingId === null) {
      const post = await sendJson("/posts", "POST", { author, title, text });
      saveKey(post.id, post.key);
      localStorage.setItem("newsAuthor", author);
      //Toast
      showToast("Post published successfully!");
    } else {
      await sendJson("/posts/" + editingId, "PUT", { title, text }, getKeys()[editingId]);
      //Toast
     showToast("Post updated successfully!");
    }

    resetForm();
    await loadPosts();
  } catch (error) {
    formMessage.textContent = error.message;
    showToast("Failed to publish post!", "error");
  } finally {
    submitButton.disabled = false;
  }
}

function startEdit(post) {
  editingId = post.id;
  formTitle.textContent = "Edit post";
  submitButton.textContent = "Save";
  cancelButton.hidden = false;
  authorInput.disabled = true;

  authorInput.value = post.author;
  titleInput.value = post.title;
  textInput.value = post.text;
  // TODO Step 6: call updateTextCount()
   updateTextCount();
  titleInput.focus();
}

function resetForm() {
  editingId = null;
  formTitle.textContent = "New post";
  submitButton.textContent = "Publish";
  cancelButton.hidden = true;
  authorInput.disabled = false;

  authorInput.value = localStorage.getItem("newsAuthor") || "";
  titleInput.value = "";
  textInput.value = "";
  formMessage.textContent = "";
  // TODO Step 6: call updateTextCount()
   updateTextCount();
}

function updateTextCount() {
  // TODO: textCount.textContent = "120 / 500" (the length of the text and textInput.maxLength)
   textCount.textContent = `${textInput.value.length} / ${textInput.maxLength}`;

}

async function renamePost(post) {
  const title = prompt("New title:", post.title);

  if (title === null) {
    return;
  }

  try {
    await sendJson("/posts/" + post.id, "PATCH", { title }, getKeys()[post.id]);
    await loadPosts();
    showToast("Post title updated successfully! ✨");
  } catch (error) {
    showError(error.message);
    showToast("Failed to updat title", "error");
  }
}

async function deletePost(id) {
  if (!confirm("Delete this post?")) {
    return;
  }

  try {
    await request("/posts/" + id, { method: "DELETE", headers: { "X-Post-Key": getKeys()[id] } });

    if (editingId === id) {
      resetForm();
      showToast("Post deleted successfully!");
    }

    await loadPosts();
  } catch (error) {
    showError(error.message);
  }
}

/// create toast
function showToast(message, type="success"){
  const toast = document.createElement("div");

  toast.classList.add("toast",type);
  toast.textContent = message;

  document.body.append(toast);

  setTimeout(()=> toast.remove(), 3000);
}