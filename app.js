const API = "http://127.0.0.1:5000";

/* 🚀 INITIALIZE ON LOAD */
window.onload = function () {
    // Auto-fill username if saved
    const savedUser = localStorage.getItem("username");
    if (savedUser && document.getElementById("user")) {
        document.getElementById("user").value = savedUser;
    }

    // Restore Dark Mode preference
    const savedTheme = localStorage.getItem("darkMode");
    if (savedTheme === "true") {
        document.body.classList.add("dark");
    }

    loadPosts();
};

/* 🌙 DARK MODE TOGGLE */
window.toggleDarkMode = function () {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("darkMode", isDark);
};

/* 🔐 AUTHENTICATION */
window.register = async function () {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    
    const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username: user, password: pass })
    });
    const data = await res.json();
    alert(data.message);
};

window.login = async function () {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username: user, password: pass })
    });

    if (res.ok) {
        const data = await res.json();
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", user);
        window.location.href = "dashboard.html"; // Redirect to dashboard
    } else {
        alert("Login failed!");
    }
};

window.logout = function () {
    localStorage.removeItem("token");
    window.location.href = "login.html";
};

/* 📝 ADD POST */
window.addPost = async function () {
    const user = document.getElementById("user").value;
    const content = document.getElementById("content").value;
    const imageInput = document.getElementById("image");

    if (!user || !content) {
        alert("Enter all fields");
        return;
    }

    localStorage.setItem("username", user);
    let imageBase64 = "";

    if (imageInput && imageInput.files[0]) {
        const reader = new FileReader();
        reader.readAsDataURL(imageInput.files[0]);

        reader.onload = async () => {
            imageBase64 = reader.result;
            await sendPostRequest(user, content, imageBase64);
        };
    } else {
        await sendPostRequest(user, content, "");
    }

    document.getElementById("content").value = "";
    if (imageInput) imageInput.value = "";
};

async function sendPostRequest(user, content, image) {
    await fetch(`${API}/post`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ user, content, image })
    });
    loadPosts();
}

/* 📥 LOAD & DISPLAY POSTS */
async function loadPosts() {
    const postsDiv = document.getElementById("posts");
    if (!postsDiv) return;

    const res = await fetch(`${API}/posts`);
    const data = await res.json();
    
    postsDiv.innerHTML = "";
    data.reverse().forEach(block => {
        const div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <b>${block.data.user || "User"}</b>
            <p>${block.data.content}</p>
            ${block.data.image ? `<img src="${block.data.image}" style="max-width:100%; border-radius:8px;">` : ""}
            <br>
            <button class="like-btn" onclick="likePost(${block.index})">❤️ ${block.likes || 0}</button>
            <button class="delete-btn" onclick="deletePost(${block.index})">🗑️</button>
        `;
        postsDiv.appendChild(div);
    });
}

/* ❤️ LIKE & 🗑️ DELETE */
window.likePost = function (index) {
    fetch(`${API}/like`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ index })
    }).then(loadPosts);
};

window.deletePost = function (index) {
    if (!confirm("Delete this post?")) return;
    fetch(`${API}/delete`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ index })
    }).then(loadPosts);
};

/* 🔍 SEARCH */
window.searchPosts = function() {
    const term = document.getElementById("search").value.toLowerCase();
    const posts = document.getElementsByClassName("post");
    
    Array.from(posts).forEach(post => {
        const text = post.innerText.toLowerCase();
        post.style.display = text.includes(term) ? "block" : "none";
    });
};