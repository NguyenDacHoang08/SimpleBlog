const path = require("node:path");

require("node:process").loadEnvFile(path.join(__dirname, ".env"));

const express = require("express");
const cors = require("cors");
const session = require("express-session");

const connectDB = require("./config/db");
const Post = require("./models/Post");
const User = require("./models/User");

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "nguyendachoang";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    name: "sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

const defaultPosts = [
  {
    slug: "first-blog-post",
    title: "First Blog Post",
    content: "Lorem ipsum dolor sit amet",
    author: "admin",
  },
  {
    slug: "second-blog-post",
    title: "Second Blog Post",
    content: "Hello React Router v6",
    author: "admin",
  },
];

async function seedDefaultData() {
  await User.updateOne(
    { username: "admin" },
    {
      $setOnInsert: {
        username: "admin",
        password: "123",
      },
    },
    { upsert: true }
  );

  const postCount = await Post.countDocuments();
  if (postCount === 0) {
    await Post.insertMany(defaultPosts);
  }
}

function normalizePost(post) {
  return {
    slug: post.slug,
    title: post.title,
    content: post.content,
    author: post.author,
    comments: post.comments || [],
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

function getSessionUser(req) {
  return req.session?.user || null;
}

function requireAuth(req, res, next) {
  const user = getSessionUser(req);

  if (!user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  req.user = user;
  next();
}

app.get("/", (req, res) => {
  res.json("Hello world");
});

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    res.json(posts.map(normalizePost));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    const user = await User.findOne({ username, password }).lean();

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    req.session.user = { username: user.username };

    res.status(200).json({
      message: "Login successful",
      user: req.session.user,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to login" });
  }
});

app.get("/api/me", (req, res) => {
  const user = getSessionUser(req);

  if (!user) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  res.json({ user });
});

app.post("/api/logout", (req, res) => {
  if (!req.session) {
    return res.status(200).json({ message: "Logout successful" });
  }

  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ message: "Failed to logout" });
    }

    res.clearCookie("sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.status(200).json({ message: "Logout successful" });
  });
});

app.post("/api/newpost", requireAuth, async (req, res) => {
  try {
    const { slug, title, content } = req.body;

    if (!slug || !title || !content) {
      return res
        .status(400)
        .json({ message: "Slug, title and content are required" });
    }

    const post = await Post.create({
      slug,
      title,
      content,
      author: req.user.username,
    });

    res.status(201).json({
      message: "Posted successful",
      post: normalizePost(post.toObject()),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Slug already exists" });
    }

    res.status(500).json({ message: "Failed to create post" });
  }
});

app.get("/api/post/:slug", async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug }).lean();

    if (!post) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(normalizePost(post));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch post" });
  }
});

app.post("/comment", async (req, res) => {
  try {
    const { content, postSlug } = req.body;

    if (!content || !postSlug) {
      return res
        .status(400)
        .json({ message: "Comment content and postSlug are required" });
    }

    const post = await Post.findOneAndUpdate(
      { slug: postSlug },
      {
        $push: {
          comments: {
            content,
          },
        },
      },
      { new: true }
    ).lean();

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.status(201).json({
      message: "Comment added successfully",
      post: normalizePost(post),
    });

  } catch (error) {
    res.status(500).json({ message: "Failed to add comment" });
  }
});

async function startServer() {
  try {
    await connectDB();
    await seedDefaultData();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
