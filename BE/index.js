const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 8080;

// Hardcoded data
let BlogPosts = [
  {
    slug: "first-blog-post",
    title: "First Blog Post",
    description: "Lorem ipsum dolor sit amet"
  },
  {
    slug: "second-blog-post",
    title: "Second Blog Post",
    description: "Hello React Router v6"
  }
];

app.get("/count", (req, res)=>{
    res.json({
     count : BlogPosts.length,  
    });
})

app.get("/", (req, res) => {
  res.json("Hello world");
});

// API 1: Get all posts
app.get("/api/posts", (req, res) => {
  res.json(BlogPosts);
});

// API 2: Get post by slug
app.get("/api/post/:slug", (req, res) => {
  const slug = req.params.slug;
  const post = BlogPosts.find(p => p.slug === slug);

  if (!post) {
    return res.status(404).json({ message: "Not found" });
  }

  res.json(post);
});


// chạy server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});