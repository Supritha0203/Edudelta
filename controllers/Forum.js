const Post = require("../models/forumPost");
const Reply = require("../models/forumReply");
const Tag = require("../models/tag");

// Done
exports.GetAllPost = async (req, res, next) => {
  try {
    const user = req.params && req.params.user;
    if (!user) {
      return res.status(400).send({ err: "Missing User" });
    }
    const ans_posts = await Post.find()
      .populate("tags")
      .sort({ time: -1 })
      .exec();

    const all_posts = ans_posts.map(post => ({
      title: post.title,
      isLiked: post.upvotes.includes(user),
      tags: post.tags,
      upvotes: post.upvotes,
      views: post.views,
      replies: post.replies,
      _id: post._id,
      description: post.description,
      author: post.author,
      time: post.time,
    }));

    res.send({ all_posts });
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Unable To Fetch" });
  }
};


exports.GetPostById = async (req, res, next) => {
  const id = req.params && req.params.id;
  if (!id) {
    return res.status(400).send({ err: "Missing Id" });
  }
  try {
    const post = await Post.findById(id).exec();
    if (!post) {
      return res.status(404).send({ err: "Post not found" });
    }
    post.views += 1; // Increment views count
    await post.save(); // Save updated post with incremented views count
    res.send(post);
  } catch (error) {
    console.log("Error: ", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};


// done
exports.AddPost = async (req, res, next) => {
  const { title, tags, description, author } = req.body;
  try {
    // Check if tags exist in the database
    const tagsInDB = await Tag.find({ _id: { $in: tags } }).exec();
    if (tagsInDB.length !== tags.length) {
      return res.status(400).send("Invalid Tag");
    }

    // Create an array of tag objects
    const tagsArray = tagsInDB.map((tag) => tag._id);

    // Create a new post
    const post = new Post({
      title,
      tags: tagsArray,
      description,
      author,
      views: 1,
    });

    // Save the post
    await post.save();

    // Send response
    res.send({ message: "Post successfully created" });
  } catch (error) {
    console.log("Error: ", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};


exports.AddLike = async (req, res, next) => {
  const { id, user } = req.body;
  try {
    // Find the post by its id
    const post = await Post.findById(id).exec();
    if (!post) {
      return res.status(400).send("Post doesn't exist");
    }

    // Check if the user has already upvoted the post
    const upvoteIndex = post.upvotes.indexOf(user);
    if (upvoteIndex === -1) {
      // If the user hasn't upvoted, add the user to the upvotes array
      post.upvotes.push(user);
    } else {
      // If the user has upvoted, remove the user from the upvotes array
      post.upvotes.splice(upvoteIndex, 1);
    }

    // Save the updated post
    await post.save();

    // Fetch the updated post
    const updatedPost = await Post.findById(post._id).exec();
    res.send(updatedPost);
  } catch (error) {
    console.log("Error: ", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

exports.AddLikeForReply = async (req, res, next) => {
  let { id, user } = req.body;
  try {
    const reply = await Reply.findById(id);
    if (!reply) return res.status(400).send("Reply doesn't exist");
    const upvoteIndex = reply.upvotes.indexOf(user);
    if (upvoteIndex === -1) {
      // If the user hasn't upvoted, add the user to the upvotes array
      reply.upvotes.push(user);
    } else {
      // If the user has upvoted, remove the user from the upvotes array
      reply.upvotes.splice(upvoteIndex, 1);
    }
    // Save the updated reply
    await reply.save();
    // Fetch the updated post
    const updatedReply = await Reply.findById(id).exec();
    res.send(updatedReply);
  } catch (error) {
    console.log("🚀 ~ exports.AddLikeForReply= ~ error:", error)
    res.status(500).send({ error: "Internal Server Error" });
  }
}

// Done
exports.GetTrending = async (req, res, next) => {
  try {
    await Post.find()
      .populate("tags")
      .sort({ views: -1 })
      .then((all_posts) => {
        res.send({ all_posts });
      });
  } catch (error) {
    console.log(error);
    res.send({ error: "Unable To Fetch" });
  }
};

// done
exports.GetUnanswered = async (req, res, next) => {
  try {
    // Find all posts and populate tags
    const all_posts = await Post.find().populate("tags");

    // Filter out posts that have no replies
    const unanswered_posts = await Promise.all(
      all_posts.map(async (post) => {
        const hasReplies = await Reply.exists({ post: post._id });
        return hasReplies ? null : post;
      })
    );

    // Remove null values (posts with replies) from the array
    const filtered_unanswered_posts = unanswered_posts.filter((post) => post !== null);

    // Send the list of unanswered posts in the response
    res.send(filtered_unanswered_posts);
  } catch (error) {
    // Handle errors
    console.error("Error:", error);
    res.status(500).send({ error: "Unable To Fetch" });
  }
};


// done
exports.GetTags = async (req, res, next) => {
  try {
    // Retrieve all tags from the database
    const tags = await Tag.find().exec();

    // Send the tags in the response
    res.send(tags);
  } catch (error) {
    // Handle errors
    console.error("Error:", error);
    res.status(500).send({ error: "Unable to fetch tags" });
  }
};


exports.AddTags = async (req, res, next) => {
  const { name } = req.body;
  const tag = new Tag({
    name: name,
  });
  try {
    await tag.save();
    console.log("tag created");
    res.send({ message: "Tag Created Successfully" });
  } catch (error) {
    console.log("err", error);
  }
};

exports.getPostsAccordingToTags = async (req, res, next) => {
  const { tagIds } = req.body;
  try {
    const all_posts = [];
    const post_ids = [];
    for (let i = 0; i < tagIds.length; i++) {
      await Post.find({ tags: { $elemMatch: { $eq: tagIds[i] } } }).then(
        (postForTag) => {
          for (let j = 0; j < postForTag.length; j++) {
            if (post_ids.indexOf(String(postForTag[j]._id)) == -1) {
              all_posts.push(postForTag[j]);
              post_ids.push(String(postForTag[j]._id));
            }
          }
        }
      );
    }
    res.send({ all_posts });
  } catch (error) {
    console.log("err", error);
  }
};

// done
exports.AddReply = async (req, res, next) => {
  const { id, comment, author, previousReplies } = req.body;
  try {
    const post = await Post.findById(id).exec();
    if (!post) {
      return res.status(400).send({ error: "The Post with given ID doesn't exist!" });
    }
    const reply = new Reply({
      post: id,
      comment: comment,
      author: author,
    });

    // Save the reply to the database
    const savedReply = await reply.save();

    // Update the post with the new reply
    const updatedPost = await Post.updateOne(
      { _id: id },
      { $addToSet: { replies: savedReply._id } }
    );

    // Return a success message
    res.status(200).send({ message: "Reply Added" });
  } catch (error) {
    // Log any errors and send an error response
    console.error("Error adding reply:", error);
    res.status(500).send({ error: "Unable to add reply" });
  }
};

exports.GetReply = async (req, res, next) => {
  const id = req.params && req.params.id;
  if (!id) {
    return res.status(400).send({ error: "Missing Id" });
  }
  try {
    const replies = await Reply.find({ _id: id }).exec();
    res.send(replies);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).send({ error: "Internal Server Error" });
  }
};
