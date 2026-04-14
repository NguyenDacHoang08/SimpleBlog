const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

const bodyParser = require("body-parser");
const jsonParser = bodyParser.json();

const PORT = 8080;

let BlogPosts = [
  {
    slug: "first-blog-post",
    title: "First Blog Post",
    content: "Lorem ipsum dolor sit amet",
    author: "admin"
  },
  {
    slug: "second-blog-post",
    title: "Second Blog Post",
    content: "Hello React Router v6",
    author: "admin"
  }
];

app.get("/", (req, res) => {
  res.json("Hello world");
});

app.get("/api/posts", (req, res) => {
  res.json(BlogPosts);
});

app.post("/api/login", jsonParser, (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "123") {
    res.status(200).json({ message: "Login successful", user: { username } });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// Add new post
app.post("/api/newpost", jsonParser, (req, res) => {
  const post = {
    slug: req.body.slug,
    title: req.body.title,
    content: req.body.content,
    author: req.body.author || "admin",
  };
  BlogPosts.push(post);
  res.status(200).send({ message: "Posted successful", post });
});

app.get("/api/post/:slug", (req, res) => {
  const slug = req.params.slug;
  const post = BlogPosts.find(p => p.slug === slug);

  if (!post) {
    return res.status(404).json({ message: "Not found" });
  }

  res.json(post);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

app.post("/comment", jsonParser, (req, res)=>{
  const a = req.body;
  res.status(200).json(a);
});