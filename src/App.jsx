import { Routes, Route } from "react-router";
import Post from "./pages/Post.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Post />} />
    </Routes>
  );
}

export default App;
