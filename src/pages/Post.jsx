import { useEffect, useState } from "react";

function Post() {
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [editingPostId, setEditingPostId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function getPosts() {
      try {
        const response = await fetch(
          "https://jsonplaceholder.typicode.com/users/1/posts",
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        const result = await response.json();
        console.log("hihihih");
        setPosts(result);
      } catch (error) {
        if (error.name === "AbortError") {
          console.log("Request cancelled");
        } else {
          console.error(error.message);
        }
      }
    }

    getPosts();

    return function cleanup() {
      controller.abort();
    };
  }, []);

  function createPost(event) {
    event.preventDefault();

    fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",

      body: JSON.stringify({
        title: title,
        body: description,
        userId: 1,
      }),

      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        return response.json();
      })
      .then((newPost) => {
        let newId;

        if (posts.length === 0) {
          newId = 101;
        } else {
          const postIds = posts.map((post) => {
            return post.id;
          });

          const largestId = Math.max(...postIds);

          newId = largestId + 1;
        }

        const postToAdd = {
          ...newPost,
          id: newId,
        };

        setPosts((previousPosts) => {
          return [postToAdd, ...previousPosts];
        });

        setTitle("");
        setDescription("");
      })
      .catch((error) => {
        console.error(error.message);
      });
  }

  function deletePost(postId) {
    fetch(`https://jsonplaceholder.typicode.com/users/1/posts/${postId}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        setPosts((previousPosts) => {
          return previousPosts.filter((post) => {
            return post.id !== postId;
          });
        });
      })
      .catch((error) => {
        console.error(error.message);
      });
  }

  function startUpdate(post) {
    setEditingPostId(post.id);
    setTitle(post.title);
    setDescription(post.body);
  }

  // Update the post inside React state
  function updatePostInState(postId) {
    setPosts((previousPosts) => {
      return previousPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            title: title,
            body: description,
          };
        }

        return post;
      });
    });

    setTitle("");
    setDescription("");
    setEditingPostId(null);
  }

  function updatePost(event) {
    event.preventDefault();
    console.log("editingPostId", editingPostId);
    fetch(`https://jsonplaceholder.typicode.com/posts/1`, {
      method: "PUT",

      body: JSON.stringify({
        id: editingPostId,
        title: title,
        body: description,
        userId: 1,
      }),

      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        return response.json();
      })
      .then((updatedPost) => {
        console.log("Updated post:", updatedPost);

        updatePostInState(editingPostId);
      })
      .catch((error) => {
        console.error(error.message);
      });
  }

  function cancelUpdate() {
    setEditingPostId(null);
    setTitle("");
    setDescription("");
  }

  const filteredPosts = posts.filter((post) => {
    return post.title.toLowerCase().includes(searchTerm.trim().toLowerCase());
  });

  return (
    <main className="min-h-screen bg-gray-100 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Create or update form */}
        <section className="mb-10 rounded-2xl bg-white p-7 shadow-md">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            {editingPostId === null ? "Create a New Post" : "Update Post"}
          </h1>

          <p className="mb-6 text-gray-500">
            {editingPostId === null
              ? "Enter your post title and description."
              : `You are updating post ${editingPostId}.`}
          </p>

          <form onSubmit={editingPostId === null ? createPost : updatePost}>
            <div className="mb-5">
              <label className="mb-2 block font-semibold text-gray-700">
                Post title
              </label>

              <input
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                }}
                placeholder="Please enter your post title"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block font-semibold text-gray-700">
                Post description
              </label>

              <textarea
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                }}
                placeholder="Please enter your post description"
                required
                rows="5"
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className={`w-full rounded-lg px-5 py-3 font-semibold text-white ${
                editingPostId === null
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-orange-500 hover:bg-orange-600"
              }`}
            >
              {editingPostId === null ? "Create Post" : "Save Changes"}
            </button>

            {editingPostId !== null && (
              <button
                type="button"
                onClick={cancelUpdate}
                className="mt-3 w-full rounded-lg bg-gray-300 px-5 py-3 font-semibold text-gray-800 hover:bg-gray-400"
              >
                Cancel Update
              </button>
            )}
          </form>
        </section>

        {/* Posts section */}
        <section className="rounded-2xl bg-white p-7 shadow-md">
          <h1 className="mb-5 text-3xl font-bold text-gray-900">All Posts</h1>

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
            }}
            placeholder="Search posts by title"
            className="mb-7 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <div className="grid grid-cols-1 gap-5">
            {posts.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-10 text-center">
                <h2 className="text-xl font-bold text-gray-700">
                  No posts available
                </h2>

                <p className="mt-2 text-gray-500">
                  Create a new post to see it here.
                </p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-10 text-center">
                <h2 className="text-xl font-bold text-gray-700">
                  No matching posts
                </h2>

                <p className="mt-2 text-gray-500">
                  Try searching for another title.
                </p>
              </div>
            ) : (
              filteredPosts.map((post) => {
                return (
                  <article
                    key={post.id}
                    className={`rounded-xl border p-6 shadow-sm ${
                      editingPostId === post.id
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <h2 className="text-xl font-bold text-gray-900">
                      {post.title}
                    </h2>

                    <p className="mt-2 text-sm font-medium text-gray-400">
                      Post ID: {post.id}
                    </p>

                    <p className="mt-4 leading-7 text-gray-700">{post.body}</p>

                    <div className="mt-5 flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          startUpdate(post);
                        }}
                        className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-600"
                      >
                        Update
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          deletePost(post.id);
                        }}
                        className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Post;
