import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Introduction from './pages/Introduction.jsx';
import Categories from './pages/Categories.jsx';
import Category from './pages/Category.jsx';
import Chapters from './pages/Chapters.jsx';
import Chapter from './pages/Chapter.jsx';
import Search from './pages/Search.jsx';
import Favorites from './pages/Favorites.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="introduction" element={<Introduction />} />
        <Route path="categories" element={<Categories />} />
        <Route path="categories/:id" element={<Category />} />
        <Route path="chapters" element={<Chapters />} />
        <Route path="chapters/:n" element={<Chapter />} />
        <Route path="search" element={<Search />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="login" element={<Login />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
